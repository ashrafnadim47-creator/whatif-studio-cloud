#!/usr/bin/env python3
"""Stitch parallel Remotion MP4 chunks + mixed Voice/SFX audio via ffmpeg."""
import argparse
import subprocess
from pathlib import Path


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--chunks-dir", required=True)
    p.add_argument("--audio", default="")
    p.add_argument("--output", required=True)
    args = p.parse_args()

    chunks = sorted(Path(args.chunks_dir).rglob("chunk_*.mp4"))
    if not chunks:
        raise FileNotFoundError(f"No chunk_*.mp4 files found in {args.chunks_dir}")

    concat_file = Path("concat_list.txt")
    concat_file.write_text(
        "\n".join(f"file '{c.resolve().as_posix()}'" for c in chunks) + "\n",
        encoding="utf-8",
    )
    print(f"[Stitch] Concatenating {len(chunks)} chunks...")
    stitched = Path("stitched_video.mp4")
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-c", "copy", str(stitched)],
        check=True,
    )

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    audio_path = Path(args.audio) if args.audio else None

    if audio_path and audio_path.exists():
        print(f"[Stitch] Muxing audio: {audio_path}")
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(stitched),
                "-i", str(audio_path),
                "-map", "0:v:0",
                "-map", "1:a:0",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
                "-c:a", "aac", "-b:a", "192k",
                "-shortest", "-movflags", "+faststart",
                str(out_path),
            ],
            check=True,
        )
    else:
        print("[Stitch] No audio file provided; copying video stream with faststart.")
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(stitched),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
                "-movflags", "+faststart",
                str(out_path),
            ],
            check=True,
        )

    size_mb = out_path.stat().st_size / (1024 * 1024)
    print(f"[Stitch] DONE: {out_path} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
