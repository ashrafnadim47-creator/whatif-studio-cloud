/**
 * =============================================================================
 * WHATIF STUDIO — GOOGLE APPS SCRIPT QUEUE WATCHER + OPTIONAL DRIVE BRIDGE
 *
 * 1) Watcher (every 15 min): checks Drive queue/ for new episode folders and
 *    sends POST repository_dispatch ("new-episode") to GitHub Actions.
 *    Uses PropertiesService so no episode is ever dispatched twice.
 *
 * 2) Optional Web App Bridge (no Service Account needed!):
 *    Deploy -> New deployment -> Web app (Execute as: Me, Anyone).
 *    Paste the /exec URL into GitHub Secret: WHATIF_BRIDGE_URL
 *
 * Script Properties (Project Settings -> Script Properties):
 *   GH_USER        : ashrafnadim47-creator
 *   GH_REPO        : whatif-studio-cloud
 *   GH_TOKEN       : GitHub PAT (repo + workflow scope)
 *   QUEUE_ID       : 1do9wQ78Roqf0e7J7rB_Ef2mI8QnwrLrj
 *   READY_ID       : 1vZKa2m0UQTgvt8w4ZtezSWCA9A6UO4Yu
 *   DONE_ID        : 19uhxWwbteGVLexzTbSchtVl550zsQYd0
 *   BRIDGE_SECRET  : (optional) any random secret matching WHATIF_BRIDGE_SECRET
 * =============================================================================
 */

const DEFAULT_QUEUE_ID = "1do9wQ78Roqf0e7J7rB_Ef2mI8QnwrLrj";
const DEFAULT_READY_ID = "1vZKa2m0UQTgvt8w4ZtezSWCA9A6UO4Yu";
const DEFAULT_DONE_ID  = "19uhxWwbteGVLexzTbSchtVl550zsQYd0";

function getDispatchedMap() {
  const raw = PropertiesService.getScriptProperties().getProperty("DISPATCHED_IDS");
  if (!raw) return {};
  try { return JSON.parse(raw); } catch (e) { return {}; }
}

function saveDispatchedMap(map) {
  PropertiesService.getScriptProperties().setProperty("DISPATCHED_IDS", JSON.stringify(map));
}

function checkWhatIfQueue() {
  const props = PropertiesService.getScriptProperties();
  const ghUser = props.getProperty("GH_USER") || "ashrafnadim47-creator";
  const ghRepo = props.getProperty("GH_REPO") || "whatif-studio-cloud";
  const ghToken = props.getProperty("GH_TOKEN");
  const queueId = props.getProperty("QUEUE_ID") || DEFAULT_QUEUE_ID;

  if (!ghToken) {
    Logger.log("ERROR: Missing GH_TOKEN in Script Properties.");
    return;
  }

  const queueFolder = DriveApp.getFolderById(queueId);
  const folders = queueFolder.getFolders();
  const dispatched = getDispatchedMap();
  let foundNew = false;

  while (folders.hasNext()) {
    const f = folders.next();
    const id = f.getId();
    const name = f.getName();
    if (dispatched[id]) continue;

    const url = `https://api.github.com/repos/${ghUser}/${ghRepo}/dispatches`;
    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      headers: {
        Authorization: "Bearer " + ghToken,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "WhatIf-Studio-Watcher"
      },
      payload: JSON.stringify({
        event_type: "new-episode",
        client_payload: { episode_id: name, episode_folder_id: id }
      }),
      muteHttpExceptions: true
    });

    const code = res.getResponseCode();
    Logger.log(`Dispatch ${name} (${id}) -> HTTP ${code}` + (code === 204 ? " OK" : ` | ${res.getContentText()}`));
    if (code === 204) {
      dispatched[id] = new Date().toISOString();
      foundNew = true;
      break;
    }
  }

  if (foundNew) saveDispatchedMap(dispatched);
  else Logger.log("No new undispatched episodes in queue/.");
}

function setupWatcherTrigger() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === "checkWhatIfQueue")
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("checkWhatIfQueue").timeBased().everyMinutes(15).create();
  Logger.log("SUCCESS: WhatIf queue watcher trigger set (every 15 minutes).");
}

function clearDispatchedCache() {
  PropertiesService.getScriptProperties().deleteProperty("DISPATCHED_IDS");
  Logger.log("Cleared DISPATCHED_IDS cache.");
}

// =============================================================================
// OPTIONAL DRIVE BRIDGE WEB APP (if you prefer Apps Script over Service Account)
// =============================================================================

function _json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function _authOk(supplied) {
  const expected = PropertiesService.getScriptProperties().getProperty("BRIDGE_SECRET");
  if (!expected) return true;
  return supplied === expected;
}

function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!_authOk(p.secret)) return _json({ success: false, error: "unauthorized" });
    const action = p.action || "ping";

    if (action === "find_next") {
      const qid = p.queueId || PropertiesService.getScriptProperties().getProperty("QUEUE_ID") || DEFAULT_QUEUE_ID;
      const it = DriveApp.getFolderById(qid).getFolders();
      const arr = [];
      while (it.hasNext()) {
        const f = it.next();
        arr.push({ id: f.getId(), name: f.getName(), created: f.getDateCreated().getTime() });
      }
      if (!arr.length) return _json({ found: false });
      arr.sort((a, b) => a.created - b.created);
      return _json({ found: true, id: arr[0].id, name: arr[0].name });
    }

    if (action === "list_files") {
      const folder = DriveApp.getFolderById(p.folderId);
      const it = folder.getFiles();
      const files = [];
      while (it.hasNext()) {
        const f = it.next();
        files.push({ id: f.getId(), name: f.getName(), mimeType: f.getMimeType(), size: f.getSize() });
      }
      return _json({ success: true, files: files });
    }

    if (action === "get_file_base64") {
      const f = DriveApp.getFileById(p.id);
      const mt = f.getMimeType();
      let bytes;
      if (mt === "application/vnd.google-apps.document") {
        bytes = Utilities.newBlob(DocumentApp.openById(p.id).getBody().getText(), "text/plain").getBytes();
      } else {
        bytes = f.getBlob().getBytes();
      }
      return _json({ success: true, name: f.getName(), base64: Utilities.base64Encode(bytes) });
    }

    return _json({ success: true, message: "WhatIf Studio Bridge active." });
  } catch (err) {
    return _json({ success: false, error: err.toString() });
  }
}

function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
    if (!_authOk(body.secret)) return _json({ success: false, error: "unauthorized" });
    const action = body.action;

    if (action === "upload_file") {
      const folder = DriveApp.getFolderById(body.folderId || DEFAULT_READY_ID);
      const bytes = Utilities.base64Decode(body.base64);
      const blob = Utilities.newBlob(bytes, body.mimeType || "application/octet-stream", body.name);
      const f = folder.createFile(blob);
      return _json({ success: true, fileId: f.getId(), webViewLink: f.getUrl() });
    }

    if (action === "move_done") {
      const folder = DriveApp.getFolderById(body.folderId);
      const done = DriveApp.getFolderById(body.doneId || DEFAULT_DONE_ID);
      folder.moveTo(done);
      return _json({ success: true });
    }

    return _json({ success: false, error: "Unknown action: " + action });
  } catch (err) {
    return _json({ success: false, error: err.toString() });
  }
}
