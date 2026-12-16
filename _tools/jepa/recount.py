"""复核 CLEAR-LeWM v1.0.0 的 Cube 成功率。用 Python 3 直接运行，只读取公开记录。"""

import hashlib
import json
from functools import lru_cache
from urllib.request import urlopen

REVISION = "18275b66b26899ea451ecdfacf4710a7c3062e5c"
ROOT = f"https://raw.githubusercontent.com/DavidSunok/CLEAR-LeWM/{REVISION}/"
RESULTS = "results/v1.0.0/"
TRAIN = (3072, 3073, 3074)
EVAL = (0, 1, 42)


@lru_cache(maxsize=None)
def fetch(path):
    with urlopen(ROOT + path, timeout=30) as response:
        return response.read()


def checked_json(path, digest):
    data = fetch(path)
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"校验失败 {path}")
    return json.loads(data)


def results(mode, checksums):
    outcomes = {}
    for train in TRAIN:
        for seed in EVAL:
            name = f"runs/intact-four_task-{train}-direct-cube-{mode}-{seed}.json"
            run = checked_json(RESULTS + name, checksums[name])
            expected = f"manifests/v0.9/cube/{mode}-seed{seed}-n100.json"
            if run["manifest"] != expected or run["policy_seed"] != seed:
                raise ValueError(name)
            pairs = checked_json(expected, run["manifest_sha256"])["pairs"]
            if len(pairs) != 100 or len(run["episodes"]) != len(pairs):
                raise ValueError(expected)
            model = run["checkpoint"]["runtime_sha256"]
            for episode in run["episodes"]:
                pair = pairs[episode["pair_index"]]
                if (episode["episode"], episode["start_step"]) != (
                    pair["episode_id"], pair["start_step"]
                ):
                    raise ValueError(name)
                # 两套规则下相同的题号可能对应不同的起点，按数据行匹配。
                key = (train, model, seed, pair["episode_id"], pair["start_row"], pair["goal_row"])
                if key in outcomes:
                    raise ValueError(f"重复记录 {key}")
                outcomes[key] = episode["success"]
    return outcomes


def report(label, items):
    wins = sum(items)
    print(f"{label}  {wins}/{len(items)}  {wins / len(items):.2%}")


if __name__ == "__main__":
    lines = fetch(RESULTS + "SHA256SUMS").decode().splitlines()
    sums = {path: sha for sha, path in (line.split() for line in lines)}
    moderate = results("moderate", sums)
    strict = results("strict", sums)
    shared = moderate.keys() & strict.keys()
    for seed in EVAL:
        pairs = {key[3:] for key in shared if key[2] == seed}
        print(f"评测种子 {seed}  共有 {len(pairs)} 道相同的题")
    for mode, scores in (("Moderate", moderate), ("Strict", strict)):
        report(mode + " 全部", scores.values())
        report(mode + " 配对", [scores[key] for key in shared])
