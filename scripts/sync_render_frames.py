#!/usr/bin/env python3
"""Sync engine/render.json total_frames with the last end: value in film.js."""
import json
import os
import re
import sys
from pathlib import Path


def main():
    engine = Path(sys.argv[1] if len(sys.argv) > 1 else "engine")
    rj = engine / "render.json"
    cfg = json.loads(rj.read_text(encoding="utf-8"))
    film_js = engine / "src" / "film" / "film.js"
    if film_js.exists():
        txt = film_js.read_text(encoding="utf-8", errors="ignore")
        # Match end: inside makeFilm(..., { ... end: 63.5 ... }) — use LAST match, not walk's { end: 0 }!
        matches = re.findall(r"\bend\s*:\s*(\d+(?:\.\d+)?)", txt)
        if matches:
            dur = float(matches[-1])
            if dur > 1.0:
                cfg["duration_seconds"] = dur
                cfg["frames"] = max(1, int(round(dur * int(cfg.get("fps", 24)))))
                rj.write_text(json.dumps(cfg, indent=2), encoding="utf-8")
    tf = int(cfg["frames"])
    print(f"total_frames={tf} (duration={cfg.get('duration_seconds')}s)")
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            f.write(f"total_frames={tf}\n")


if __name__ == "__main__":
    main()
