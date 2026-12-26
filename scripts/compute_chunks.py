#!/usr/bin/env python3
"""Split total frames into N parallel chunk ranges for GitHub Actions matrix."""
import argparse
import json
import math
import os


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--total-frames", type=int, required=True)
    p.add_argument("--chunks", type=int, default=4)
    args = p.parse_args()

    total = max(1, args.total_frames)
    n = max(1, min(args.chunks, total))
    per = math.ceil(total / n)
    matrix = []
    for i in range(n):
        start = i * per
        end = min(total - 1, (i + 1) * per - 1)
        if start > end:
            break
        matrix.append({"idx": i, "range": f"{start}-{end}"})

    out = json.dumps({"include": matrix})
    print(f"matrix={out}")
    gh_out = os.environ.get("GITHUB_OUTPUT")
    if gh_out:
        with open(gh_out, "a", encoding="utf-8") as f:
            f.write(f"matrix={out}\n")


if __name__ == "__main__":
    main()
