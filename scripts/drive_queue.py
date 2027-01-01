#!/usr/bin/env python3
"""
Google Drive queue bridge for WhatIf_Studio Cloud Render Pipeline.

Auto-selects the best available transport:
  1. GOOGLE_SERVICE_ACCOUNT_JSON  (Full Drive API read/write/upload/move)
  2. WHATIF_BRIDGE_URL            (Apps Script Web App read/write/upload/move)
  3. Public Drive read-only       (embeddedfolderview + usercontent confirm=t;
                                   lets test renders run before secrets are set)

Subcommands:
  find-next              Find oldest unprocessed episode folder in queue/
  download               Download all episode files into engine/
  upload-ready           Upload FINAL.mp4 + meta.json into ready/
  upload-error           Upload error log into episode folder (keeps it in queue/)
  move-done              Move episode folder from queue/ to done/
  upload-youtube-private Optional: upload FINAL.mp4 as PRIVATE draft only
  notify-telegram        Optional: send Telegram notification
"""

import argparse
import base64
import io
import json
import math
import os
import re
import urllib.parse
import urllib.request
import wave
from pathlib import Path

SCOPES = ["https://www.googleapis.com/auth/drive"]
FOLDER_MIME = "application/vnd.google-apps.folder"
GDOC_MIME = "application/vnd.google-apps.document"

QUEUE_FOLDER_ID = os.environ.get("QUEUE_FOLDER_ID", "1do9wQ78Roqf0e7J7rB_Ef2mI8QnwrLrj")
READY_FOLDER_ID = os.environ.get("READY_FOLDER_ID", "1vZKa2m0UQTgvt8w4ZtezSWCA9A6UO4Yu")
DONE_FOLDER_ID = os.environ.get("DONE_FOLDER_ID", "19uhxWwbteGVLexzTbSchtVl550zsQYd0")
UA = "Mozilla/5.0 (WhatIf-Studio-Cloud-Renderer)"


def mode():
    if os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip():
        return "sa"
    if os.environ.get("WHATIF_BRIDGE_URL", "").strip():
        return "bridge"
    return "public"


def write_gh_output(pairs: dict):
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            for k, v in pairs.items():
                f.write(f"{k}={v}\n")
    for k, v in pairs.items():
        print(f"{k}={v}")


def get_drive():
    from google.oauth2 import service_account
    from googleapiclient.discovery import build
    raw = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip()
    info = json.loads(raw)
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    return build("drive", "v3", credentials=creds, cache_discovery=False)


def bridge_get(params: dict) -> dict:
    base = os.environ["WHATIF_BRIDGE_URL"].strip()
    sec = os.environ.get("WHATIF_BRIDGE_SECRET", "").strip()
    q = dict(params)
    if sec:
        q["secret"] = sec
    url = base + ("&" if "?" in base else "?") + urllib.parse.urlencode(q)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return json.loads(urllib.request.urlopen(req, timeout=120).read().decode("utf-8"))


def bridge_post(payload: dict) -> dict:
    base = os.environ["WHATIF_BRIDGE_URL"].strip()
    sec = os.environ.get("WHATIF_BRIDGE_SECRET", "").strip()
    body = dict(payload)
    if sec:
        body["secret"] = sec
    req = urllib.request.Request(
        base,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": UA},
        method="POST",
    )
    return json.loads(urllib.request.urlopen(req, timeout=180).read().decode("utf-8"))


def sa_list_children(drive, folder_id: str, extra_q: str = ""):
    items = []
    page_token = None
    q = f"'{folder_id}' in parents and trashed = false"
    if extra_q:
        q += f" and {extra_q}"
    while True:
        resp = drive.files().list(
            q=q,
            fields="nextPageToken, files(id, name, mimeType, createdTime, size)",
            orderBy="createdTime asc",
            pageSize=100,
            pageToken=page_token,
            supportsAllDrives=True,
            includeItemsFromAllDrives=True,
        ).execute()
        items.extend(resp.get("files", []))
        page_token = resp.get("nextPageToken")
        if not page_token:
            break
    return items


def public_list_folder(folder_id: str):
    """Scrape public embeddedfolderview (handles >50 items cleanly)."""
    url = f"https://drive.google.com/embeddedfolderview?id={folder_id}#list"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
    entries = []
    for m in re.finditer(
        r'id="entry-([^"]+)"[^>]*>.*?href="([^"]+)".*?<div class="flip-entry-title">([^<]+)</div>',
        html,
        re.S,
    ):
        fid, href, name = m.group(1), m.group(2), m.group(3).strip()
        if "/drive/folders/" in href:
            mt = FOLDER_MIME
        elif "docs.google.com/document" in href:
            mt = GDOC_MIME
        else:
            mt = "application/octet-stream"
        entries.append({"id": fid, "name": name, "mimeType": mt})
    return entries


def public_download_file(file_id: str, dest: Path, mime_type: str):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if mime_type == GDOC_MIME:
        url = f"https://docs.google.com/document/d/{file_id}/export?format=txt"
    else:
        url = f"https://drive.usercontent.google.com/download?id={file_id}&export=download&confirm=t"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    data = urllib.request.urlopen(req, timeout=90).read()
    # Safety check: catch Drive virus-warning HTML if any
    if data.lstrip().startswith(b"<!DOCTYPE html") and b"Google Drive - Virus scan warning" in data:
        m = re.search(rb'name="uuid" value="([^"]+)"', data)
        if m:
            uuid = m.group(1).decode("ascii")
            url2 = f"https://drive.usercontent.google.com/download?id={file_id}&export=download&confirm=t&uuid={uuid}"
            data = urllib.request.urlopen(urllib.request.Request(url2, headers={"User-Agent": UA}), timeout=90).read()
    dest.write_bytes(data)


def sa_download_file(drive, file_id: str, dest: Path, mime_type: str):
    from googleapiclient.http import MediaIoBaseDownload
    dest.parent.mkdir(parents=True, exist_ok=True)
    if mime_type == GDOC_MIME:
        req = drive.files().export_media(fileId=file_id, mimeType="text/plain")
    else:
        req = drive.files().get_media(fileId=file_id, supportsAllDrives=True)
    fh = io.FileIO(dest, "wb")
    downloader = MediaIoBaseDownload(fh, req)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    fh.close()


def dest_for_episode_file(engine: Path, name: str) -> Path:
    low = name.lower()
    if low == "film.js":
        return engine / "src" / "film" / "film.js"
    if low == "my_sfx.py":
        return engine / "work" / "my_sfx.py"
    if low in ("vo.wav", "vo.mp3"):
        return engine / "public" / low
    if low in ("meta.json", "words.json", "shots.json", "custom_sets.js"):
        return engine / "work" / low
    if low in ("script", "script.txt"):
        return engine / "work" / "script.txt"
    if low in ("timings", "timings.txt"):
        return engine / "work" / "timings.txt"
    return engine / "work" / name


def cmd_find_next(_args):
    import datetime
    m = mode()
    print(f"[Queue] Transport mode: {m}")
    _, hist = _load_yt_history()
    seen_ids = {h.get("folder_id") for h in hist if h.get("folder_id")}
    seen_eps = {h.get("episode_id") for h in hist if h.get("episode_id")}

    # Enforce 1 episode per day (IST) so multiple Shorts never dump back-to-back.
    if os.environ.get("SKIP_DAILY_CAP", "").lower() not in ("1", "true", "yes"):
        ist = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
        today_ist = datetime.datetime.now(ist).date().isoformat()
        for h in hist:
            ts = h.get("uploaded_at", "")
            if not ts:
                continue
            try:
                dt = datetime.datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(ist)
                if dt.date().isoformat() == today_ist:
                    print(f"[Queue] Daily cap reached: already uploaded {h.get('episode_id')} today ({today_ist} IST). Skipping.")
                    write_gh_output({"found": "false", "transport": m})
                    return
            except Exception:
                continue

    if m == "sa":
        drive = get_drive()
        folders = sa_list_children(drive, QUEUE_FOLDER_ID, f"mimeType = '{FOLDER_MIME}'")
    elif m == "bridge":
        res = bridge_get({"action": "find_next", "queueId": QUEUE_FOLDER_ID})
        if not res.get("found"):
            print("[Queue] No episode folders waiting in queue/.")
            write_gh_output({"found": "false", "transport": m})
            return
        if res["id"] in seen_ids or res["name"] in seen_eps:
            print(f"[Queue] Episode {res['name']} already uploaded in history_whatif.json — scanning remaining folders in queue/...")
            folders = [e for e in public_list_folder(QUEUE_FOLDER_ID) if e["mimeType"] == FOLDER_MIME]
            folders.sort(key=lambda x: x["name"])
        else:
            print(f"[Queue] Found episode: {res['name']} (ID: {res['id']})")
            write_gh_output({"found": "true", "episode_id": res["name"], "episode_folder_id": res["id"], "transport": m})
            return
    else:
        folders = [e for e in public_list_folder(QUEUE_FOLDER_ID) if e["mimeType"] == FOLDER_MIME]
        folders.sort(key=lambda x: x["name"])

    folders = [f for f in folders if f["id"] not in seen_ids and f["name"] not in seen_eps]
    if not folders:
        print("[Queue] No unprocessed episode folders waiting in queue/.")
        write_gh_output({"found": "false", "transport": m})
        return
    ep = folders[0]
    print(f"[Queue] Found episode: {ep['name']} (ID: {ep['id']})")
    write_gh_output({
        "found": "true",
        "episode_id": ep["name"],
        "episode_folder_id": ep["id"],
        "transport": m,
    })


def parse_resolution(meta: dict):
    if "width" in meta and "height" in meta:
        return int(meta["width"]), int(meta["height"])
    res = str(meta.get("resolution", "1080x1920")).lower()
    m = re.match(r"(\d+)\s*x\s*(\d+)", res)
    if m:
        return int(m.group(1)), int(m.group(2))
    return 1080, 1920


def cmd_download(args):
    m = mode()
    engine = Path(args.engine_dir)
    (engine / "src" / "film").mkdir(parents=True, exist_ok=True)
    (engine / "public").mkdir(parents=True, exist_ok=True)
    (engine / "work").mkdir(parents=True, exist_ok=True)

    if m == "sa":
        drive = get_drive()
        items = sa_list_children(drive, args.folder_id)
        for it in items:
            if it["mimeType"] == FOLDER_MIME:
                continue
            dest = dest_for_episode_file(engine, it["name"])
            print(f"[Download/SA] {it['name']} -> {dest}")
            sa_download_file(drive, it["id"], dest, it["mimeType"])
    elif m == "bridge":
        res = bridge_get({"action": "list_files", "folderId": args.folder_id})
        items = res.get("files", [])
        for it in items:
            if it.get("mimeType") == FOLDER_MIME:
                continue
            dest = dest_for_episode_file(engine, it["name"])
            dl = bridge_get({"action": "get_file_base64", "id": it["id"]})
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(base64.b64decode(dl["base64"]))
            print(f"[Download/Bridge] {it['name']} -> {dest}")
    else:
        items = public_list_folder(args.folder_id)
        for it in items:
            if it["mimeType"] == FOLDER_MIME:
                continue
            dest = dest_for_episode_file(engine, it["name"])
            print(f"[Download/Public] {it['name']} -> {dest}")
            public_download_file(it["id"], dest, it["mimeType"])

    if not items:
        raise RuntimeError(f"Episode folder {args.folder_id} is empty.")

    meta_path = engine / "work" / "meta.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
    width, height = parse_resolution(meta)
    fps = int(meta.get("fps", 24))
    dur = float(meta.get("duration_seconds", 0) or 0)

    # Prefer exact end: value from makeFilm(..., { end: ... }) (last match, skipping walk's { end: 0 })
    film_js = engine / "src" / "film" / "film.js"
    if film_js.exists():
        txt = film_js.read_text(encoding="utf-8", errors="ignore")
        matches = re.findall(r'\bend\s*:\s*(\d+(?:\.\d+)?)', txt)
        if matches:
            film_end = float(matches[-1])
            if film_end > 1.0:
                print(f"[Config] Using film.js end={film_end}s (meta duration_seconds={dur}s)")
                dur = film_end

    if dur <= 0 and (engine / "public" / "vo.wav").exists():
        with wave.open(str(engine / "public" / "vo.wav"), "rb") as wf:
            dur = wf.getnframes() / float(wf.getframerate())
    if dur <= 0:
        dur = 60.0

    total_frames = max(1, int(round(dur * fps)))
    render_cfg = {
        "file": f"{args.episode_id}_FINAL.mp4",
        "width": width,
        "height": height,
        "fps": fps,
        "duration_seconds": dur,
        "frames": total_frames,
        "test": f"0-{min(240, total_frames - 1)}",
    }
    (engine / "render.json").write_text(json.dumps(render_cfg, indent=2), encoding="utf-8")
    print(f"[Config] {width}x{height} @ {fps}fps | {dur:.2f}s | {total_frames} frames")

    write_gh_output({
        "width": str(width),
        "height": str(height),
        "fps": str(fps),
        "duration_seconds": f"{dur:.2f}",
        "total_frames": str(total_frames),
    })


def sa_upload_file(drive, folder_id: str, local_path: Path, mimetype: str):
    from googleapiclient.http import MediaFileUpload
    media = MediaFileUpload(str(local_path), mimetype=mimetype, resumable=True)
    body = {"name": local_path.name, "parents": [folder_id]}
    resp = drive.files().create(
        body=body,
        media_body=media,
        fields="id, name, webViewLink",
        supportsAllDrives=True,
    ).execute()
    print(f"[Upload/SA] {resp['name']} -> {resp.get('webViewLink', resp['id'])}")
    return resp


def cmd_upload_ready(args):
    m = mode()
    video = Path(args.video)
    if not video.exists():
        raise FileNotFoundError(f"Final video not found: {video}")
    meta = Path(args.meta) if args.meta else None

    if m == "sa":
        drive = get_drive()
        res = sa_upload_file(drive, READY_FOLDER_ID, video, "video/mp4")
        write_gh_output({
            "ready_file_id": res["id"],
            "ready_link": res.get("webViewLink", f"https://drive.google.com/file/d/{res['id']}/view"),
        })
        if meta and meta.exists():
            sa_upload_file(drive, READY_FOLDER_ID, meta, "application/json")
    elif m == "bridge":
        # Avoid Apps Script Web App payload/timeout limit on large MP4s.
        # FINAL.mp4 is uploaded directly to YouTube via resumable API + saved as GH artifact.
        print(f"[Upload/Bridge] Skipping large MP4 ({video.stat().st_size / (1024*1024):.1f} MB) via Apps Script Bridge (avoids 7MB limit). Uploading directly to YouTube instead.")
        write_gh_output({"ready_link": "uploaded-directly-to-youtube"})
        if meta and meta.exists():
            try:
                bridge_post({
                    "action": "upload_file",
                    "folderId": READY_FOLDER_ID,
                    "name": f"{video.stem}_meta.json",
                    "mimeType": "application/json",
                    "base64": base64.b64encode(meta.read_bytes()).decode("ascii"),
                })
                print("[Upload/Bridge] Uploaded small meta JSON to ready/.")
            except Exception as e:
                print(f"[Upload/Bridge] meta JSON note: {e}")
    else:
        print("[Upload/Public] No write secret configured (GOOGLE_SERVICE_ACCOUNT_JSON or WHATIF_BRIDGE_URL). Skipping Drive ready/ upload — FINAL.mp4 is saved as GitHub Actions artifact!")
        write_gh_output({"ready_link": "artifact-only (set GOOGLE_SERVICE_ACCOUNT_JSON or WHATIF_BRIDGE_URL)"})


def cmd_upload_error(args):
    m = mode()
    log_path = Path(args.log)
    if not log_path.exists():
        print("[ErrorUpload] Log file not found, skipping.")
        return
    if m == "sa":
        drive = get_drive()
        sa_upload_file(drive, args.folder_id, log_path, "text/plain")
    elif m == "bridge":
        bridge_post({
            "action": "upload_file",
            "folderId": args.folder_id,
            "name": log_path.name,
            "mimeType": "text/plain",
            "base64": base64.b64encode(log_path.read_bytes()).decode("ascii"),
        })
        print(f"[ErrorUpload/Bridge] Uploaded {log_path.name} to episode folder.")
    else:
        print("[ErrorUpload/Public] Read-only mode — error log saved in GitHub Actions artifact.")


def cmd_move_done(args):
    m = mode()
    if m == "sa":
        drive = get_drive()
        resp = drive.files().update(
            fileId=args.folder_id,
            addParents=DONE_FOLDER_ID,
            removeParents=QUEUE_FOLDER_ID,
            fields="id, parents",
            supportsAllDrives=True,
        ).execute()
        print(f"[Move/SA] Folder {args.folder_id} moved queue/ -> done/ (parents: {resp.get('parents')})")
    elif m == "bridge":
        res = bridge_post({
            "action": "move_done",
            "folderId": args.folder_id,
            "queueId": QUEUE_FOLDER_ID,
            "doneId": DONE_FOLDER_ID,
        })
        if not res.get("success"):
            print(f"[Move/Bridge] WARN (non-fatal — history_whatif.json prevents duplicates): {res}")
            return
        print(f"[Move/Bridge] Folder {args.folder_id} moved queue/ -> done/.")
    else:
        print("[Move/Public] Read-only mode — leaving episode folder in queue/ until write secret is configured.")


def _load_yt_history():
    hp = Path(os.environ.get("HISTORY_FILE", "history_whatif.json"))
    if hp.exists():
        try:
            return hp, json.loads(hp.read_text(encoding="utf-8"))
        except Exception:
            pass
    return hp, []


def _get_youtube_service():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    cid = os.environ.get("YT_CLIENT_ID", "").strip()
    csec = os.environ.get("YT_CLIENT_SECRET", "").strip()
    rtok = os.environ.get("YT_REFRESH_TOKEN", "").strip()
    if not (cid and csec and rtok):
        return None
    creds = Credentials(
        token=None,
        refresh_token=rtok,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=cid,
        client_secret=csec,
        scopes=[
            "https://www.googleapis.com/auth/youtube",
            "https://www.googleapis.com/auth/youtube.upload",
        ],
    )
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def _upload_youtube_with_privacy(args, privacy_status: str):
    import datetime
    from googleapiclient.http import MediaFileUpload

    yt = _get_youtube_service()
    if not yt:
        print(f"[YouTube] Secrets not configured — skipping {privacy_status} upload.")
        return

    try:
        ch = yt.channels().list(part="snippet", mine=True).execute()["items"][0]
        print(f"[YouTube] Target channel verified: {ch['snippet']['title']} (ID: {ch['id']})")
    except Exception as e:
        print(f"[YouTube] Channel lookup note: {e}")

    meta = json.loads(Path(args.meta).read_text(encoding="utf-8")) if args.meta and Path(args.meta).exists() else {}
    yt_meta = meta.get("youtube", meta)
    title = (yt_meta.get("title") or meta.get("title") or args.episode_id)[:100]
    desc = yt_meta.get("description") or meta.get("description") or ""
    tags = yt_meta.get("tags") or meta.get("tags") or ["shorts", "whatif", "kyahoagar", "hindi", "3danimation"]

    body = {
        "snippet": {
            "title": title,
            "description": desc,
            "tags": tags,
            "categoryId": str(yt_meta.get("category_id", "24")),
            "defaultLanguage": "hi",
            "defaultAudioLanguage": "hi",
        },
        "status": {
            "privacyStatus": privacy_status,
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": True,
        },
    }
    media = MediaFileUpload(str(args.video), chunksize=-1, mimetype="video/mp4", resumable=True)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    vid_id = resp["id"]
    print(f"[YouTube] Uploaded ({privacy_status.upper()}): https://youtube.com/shorts/{vid_id}")
    write_gh_output({"youtube_video_id": vid_id})

    hp, hist = _load_yt_history()
    hist.append({
        "episode_id": args.episode_id,
        "folder_id": getattr(args, "folder_id", ""),
        "yt_video_id": vid_id,
        "title": title,
        "published": (privacy_status == "public"),
        "uploaded_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    })
    hp.write_text(json.dumps(hist[-200:], indent=2, ensure_ascii=False), encoding="utf-8")


def cmd_upload_youtube_private(args):
    _upload_youtube_with_privacy(args, "private")


def cmd_upload_youtube_unlisted(args):
    _upload_youtube_with_privacy(args, "unlisted")


def cmd_publish_youtube_pending(_args):
    import datetime
    import time
    hp, hist = _load_yt_history()
    pending = [h for h in hist if h.get("yt_video_id") and h.get("published") is False]
    if not pending:
        print("[YouTube] No unlisted WhatIf videos waiting to be made public.")
        return

    # Enforce max 1 video published per day (IST) to avoid Shorts feed cannibalization.
    ist = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
    today_ist = datetime.datetime.now(ist).date().isoformat()
    if os.environ.get("SKIP_DAILY_CAP", "").lower() not in ("1", "true", "yes"):
        for h in hist:
            pts = h.get("published_at", "")
            if not pts:
                continue
            try:
                pdt = datetime.datetime.fromisoformat(pts.replace("Z", "+00:00")).astimezone(ist)
                if pdt.date().isoformat() == today_ist:
                    print(f"[YouTube] Daily publish cap reached: already published {h.get('episode_id')} today ({today_ist} IST). Holding {len(pending)} pending video(s) for tomorrow.")
                    return
            except Exception:
                continue

    # Only publish the single oldest pending video.
    pending = pending[:1]
    print(f"[YouTube] Publishing 1 oldest pending video: {pending[0].get('episode_id')} ({pending[0].get('yt_video_id')})")

    yt = _get_youtube_service()
    if not yt:
        raise RuntimeError("Missing YouTube secrets (YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN).")
    pub_count, failed = 0, []
    for item in pending:
        vid_id = item["yt_video_id"]
        ok = False
        last_err = None
        for attempt in range(1, 4):
            try:
                yt.videos().update(
                    part="status",
                    body={
                        "id": vid_id,
                        "status": {
                            "privacyStatus": "public",
                            "selfDeclaredMadeForKids": False,
                            "containsSyntheticMedia": True,
                        },
                    },
                ).execute()
                item["published"] = True
                item["published_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
                hp.write_text(json.dumps(hist[-200:], indent=2, ensure_ascii=False), encoding="utf-8")
                print(f"[YouTube] LIVE PUBLIC: https://youtube.com/shorts/{vid_id}")
                pub_count += 1
                ok = True
                break
            except Exception as e:
                err_s = str(e)
                if "404" in err_s or "videoNotFound" in err_s:
                    print(f"[YouTube] Video {vid_id} deleted (404). Marking published=True to skip.")
                    item["published"] = True
                    item["published_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat()
                    hp.write_text(json.dumps(hist[-200:], indent=2, ensure_ascii=False), encoding="utf-8")
                    ok = True
                    break
                last_err = e
                print(f"[YouTube] Retry {attempt}/3 failed for {vid_id}: {e}")
                time.sleep(3 * attempt)
        if not ok:
            failed.append((vid_id, str(last_err)))
    print(f"[YouTube] Publish summary: {pub_count} made public, {len(failed)} failed.")
    if failed:
        raise RuntimeError(f"Failed to publish videos: {failed}")


def cmd_notify_telegram(args):
    tok = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not (tok and chat):
        print("[Telegram] Secrets not set — skipping notification.")
        return
    msg = args.message
    payload = json.dumps({"chat_id": chat, "text": msg}).encode("utf-8")
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{tok}/sendMessage",
        data=payload,
        headers={"Content-Type": "application/json"},
    )
    urllib.request.urlopen(req, timeout=20)
    print("[Telegram] Notification sent.")


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("find-next")

    s_dl = sub.add_parser("download")
    s_dl.add_argument("--folder-id", required=True)
    s_dl.add_argument("--episode-id", required=True)
    s_dl.add_argument("--engine-dir", default="engine")

    s_up = sub.add_parser("upload-ready")
    s_up.add_argument("--video", required=True)
    s_up.add_argument("--meta", default="")

    s_err = sub.add_parser("upload-error")
    s_err.add_argument("--folder-id", required=True)
    s_err.add_argument("--log", required=True)

    s_mv = sub.add_parser("move-done")
    s_mv.add_argument("--folder-id", required=True)

    s_yt = sub.add_parser("upload-youtube-private")
    s_yt.add_argument("--video", required=True)
    s_yt.add_argument("--meta", required=True)
    s_yt.add_argument("--episode-id", required=True)
    s_yt.add_argument("--folder-id", default="")

    s_ytu = sub.add_parser("upload-youtube-unlisted")
    s_ytu.add_argument("--video", required=True)
    s_ytu.add_argument("--meta", required=True)
    s_ytu.add_argument("--episode-id", required=True)
    s_ytu.add_argument("--folder-id", default="")

    sub.add_parser("publish-youtube-pending")

    s_tg = sub.add_parser("notify-telegram")
    s_tg.add_argument("--message", required=True)

    args = p.parse_args()
    dispatch = {
        "find-next": cmd_find_next,
        "download": cmd_download,
        "upload-ready": cmd_upload_ready,
        "upload-error": cmd_upload_error,
        "move-done": cmd_move_done,
        "upload-youtube-private": cmd_upload_youtube_private,
        "upload-youtube-unlisted": cmd_upload_youtube_unlisted,
        "publish-youtube-pending": cmd_publish_youtube_pending,
        "notify-telegram": cmd_notify_telegram,
    }
    dispatch[args.cmd](args)


if __name__ == "__main__":
    main()
