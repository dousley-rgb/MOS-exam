"""
SIMULATION, NOT EVIDENCE.

Every number this script prints follows from the assumptions below. It does not
measure whether the study site works. Change an assumption and the result changes.
Its only honest uses: (1) show how noisy a 25-vs-25 comparison is, and
(2) exercise the scoring/reporting logic.
"""
import random
import statistics as st

# ---- Assumptions (all invented; edit freely) ----
DOMAINS = ["worksheets", "cells", "tables", "formulas", "charts"]
QUESTIONS_PER_DOMAIN = 8          # 40-question held-out exam
PASS_MARK = 0.70                  # assumed pass threshold

PRIOR_MEAN = 0.50                 # avg chance an 18-yr-old answers correctly, no prep
STUDENT_SD = 0.10                 # overall ability spread between students
DOMAIN_SD = 0.08                  # per-domain spread within a student

# Fraction of the remaining gap to 100% closed by using the tool.
# Lower for domains the sandbox doesn't simulate (only quiz + cheat sheet cover them).
TOOL_GAIN = {"formulas": 0.22, "cells": 0.20, "worksheets": 0.15, "tables": 0.15, "charts": 0.15}
TOOL_GAIN_SD = 0.10
CONTROL_GAIN, CONTROL_GAIN_SD = 0.0, 0.02   # no structured prep


def clip(x, lo=0.02, hi=0.98):
    return max(lo, min(hi, x))


def take_exam(rng, use_tool, tool_scale=1.0):
    ability = rng.gauss(0, STUDENT_SD)
    correct = 0
    for d in DOMAINS:
        p = clip(PRIOR_MEAN + ability + rng.gauss(0, DOMAIN_SD))
        if use_tool:
            g = clip(rng.gauss(TOOL_GAIN[d] * tool_scale, TOOL_GAIN_SD), 0, 0.6)
        else:
            g = clip(rng.gauss(CONTROL_GAIN, CONTROL_GAIN_SD), 0, 0.6)
        p = p + g * (1 - p)
        correct += sum(rng.random() < p for _ in range(QUESTIONS_PER_DOMAIN))
    return correct / (QUESTIONS_PER_DOMAIN * len(DOMAINS))


def run_experiment(rng, n_each=25, tool_scale=1.0):
    tool = [take_exam(rng, tool_scale > 0, tool_scale) for _ in range(n_each)]
    control = [take_exam(rng, False) for _ in range(n_each)]
    return tool, control


def pct(x):
    return f"{100 * x:.1f}%"


if __name__ == "__main__":
    rng = random.Random(2026)
    tool, control = run_experiment(rng)
    print("=== One 50-student run (25 with tool, 25 without), seed 2026 ===")
    print(f"With tool:    mean {pct(st.mean(tool))}   pass rate {pct(sum(s >= PASS_MARK for s in tool) / 25)}")
    print(f"Without tool: mean {pct(st.mean(control))}   pass rate {pct(sum(s >= PASS_MARK for s in control) / 25)}")
    print(f"Difference:   {100 * (st.mean(tool) - st.mean(control)):+.1f} points")

    reps = 2000
    rng = random.Random(7)
    diffs_effect, diffs_null = [], []
    for _ in range(reps):
        t, c = run_experiment(rng)
        diffs_effect.append(st.mean(t) - st.mean(c))
        t, c = run_experiment(rng, tool_scale=0.0)
        diffs_null.append(st.mean(t) - st.mean(c))

    def summarize(label, diffs):
        s = sorted(diffs)
        lo, hi = s[int(0.025 * reps)], s[int(0.975 * reps)]
        wins = sum(d > 0 for d in diffs) / reps
        print(f"{label}: mean diff {100 * st.mean(diffs):+.1f} pts, "
              f"95% range [{100 * lo:+.1f}, {100 * hi:+.1f}], tool group ahead in {pct(wins)} of runs")

    print(f"\n=== Same 25-vs-25 experiment repeated {reps} times ===")
    summarize("Assumed effect (as above)     ", diffs_effect)
    summarize("Tool does NOTHING (effect = 0)", diffs_null)
