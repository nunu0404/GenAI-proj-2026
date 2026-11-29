"""같은 장면끼리 짝지어 두 조건을 비교한다 (score_clip.py 가 만든 per_scene.json 사용, 모델 불필요).

  backend/.venv/bin/python eval/diffusion/paired_compare.py eval/results/diffusion/x2_cfg 'ddim|25|1' 'ddim|25|12'
  backend/.venv/bin/python eval/diffusion/paired_compare.py eval/results/diffusion/x2_cfg --chain
  backend/.venv/bin/python eval/diffusion/paired_compare.py --across eval/results/diffusion/x2_cfg 'ddim|25|7.5' \
      eval/results/diffusion/x3_turbo 'default|2|0'   # 폴더가 다른 두 조건 (발표의 SD 1.5 대 SD-Turbo)

- 지표마다(CLIP 유사도, 다양성) 장면별 차이(B − A)의 평균, 장면 부트스트랩 95% 구간, B가 큰 장면 수,
  짝 차이 부호를 무작위로 뒤집는 순열 검정(양측, 20,000회)의 p 값을 낸다.
- --chain: 조건을 순서대로 이웃끼리(1과 3, 3과 5, ...) 그리고 처음과 끝을 비교한다.
- 장면이 12개뿐이라 p 값은 경향을 보는 참고로만 쓴다.
"""
from __future__ import annotations

import json
import random
import statistics
import sys
from pathlib import Path


def boot_ci(vals: list[float], n: int = 5000, seed: int = 0) -> tuple[float, float]:
    rnd = random.Random(seed)
    means = sorted(statistics.fmean(rnd.choices(vals, k=len(vals))) for _ in range(n))
    return means[int(0.025 * n)], means[int(0.975 * n) - 1]


def sign_flip_p(diffs: list[float], n: int = 20000, seed: int = 0) -> float:
    rnd = random.Random(seed)
    obs = abs(statistics.fmean(diffs))
    hits = sum(abs(statistics.fmean(d if rnd.random() < 0.5 else -d for d in diffs)) >= obs - 1e-12 for _ in range(n))
    return (hits + 1) / (n + 1)


def compare(pa: dict, a: str, b: str, pb: dict | None = None, la: str = "", lb: str = "") -> list[str]:
    pb = pa if pb is None else pb
    la, lb = ((x or k).replace("|", "\\|") for x, k in ((la, a), (lb, b)))  # 표 칸 안의 | 는 이스케이프
    out = []
    for metric in ("clip", "diversity"):
        A, B = pa[a][metric], pb[b][metric]
        common = sorted(set(A) & set(B))
        diffs = [B[s] - A[s] for s in common]
        lo, hi = boot_ci(diffs)
        out.append(f"| {la} | {lb} | {metric} | {statistics.fmean(A[s] for s in common):.4f} | "
                   f"{statistics.fmean(B[s] for s in common):.4f} | {statistics.fmean(diffs):+.4f} | "
                   f"{lo:+.4f} ~ {hi:+.4f} | {sum(d > 0 for d in diffs)}/{len(diffs)} | {sign_flip_p(diffs):.4f} |")
    return out


def main() -> None:
    head = ["| A | B | 지표 | A 평균 | B 평균 | B − A | 95% CI | B가 큰 장면 | p |", "|---|---|---|---|---|---|---|---|---|"]
    if sys.argv[1] == "--across":  # 폴더가 다른 두 조건: --across DIR_A KEY_A DIR_B KEY_B
        da, ka, db, kb = Path(sys.argv[2]), sys.argv[3], Path(sys.argv[4]), sys.argv[5]
        pa, pb = (json.loads((d / "per_scene.json").read_text()) for d in (da, db))
        text = "\n".join(head + compare(pa, ka, kb, pb, f"{da.name} {ka}", f"{db.name} {kb}"))
        print(text)
        (db / f"paired_vs_{da.name}.md").write_text(f"# {da.name} {ka} 대 {db.name} {kb}: 같은 장면끼리 짝지은 비교\n\n" + text + "\n")
        return
    run_dir = Path(sys.argv[1])
    ps = json.loads((run_dir / "per_scene.json").read_text())
    if sys.argv[2:] == ["--chain"]:
        keys = sorted(ps, key=lambda k: float(k.split("|")[2]))
        pairs = list(zip(keys, keys[1:])) + [(keys[0], keys[-1])]
    else:
        pairs = [(sys.argv[2], sys.argv[3])]
    lines = list(head)
    for a, b in pairs:
        lines += compare(ps, a, b)
    text = "\n".join(lines)
    print(text)
    if sys.argv[2:] == ["--chain"]:
        (run_dir / "paired.md").write_text(f"# {run_dir.name}: 같은 장면끼리 짝지은 비교\n\n" + text + "\n")


if __name__ == "__main__":
    main()
