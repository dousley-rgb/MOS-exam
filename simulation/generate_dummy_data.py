"""
Generates SIMULATED usage data matching the app's real data plan
(student_id, timestamp, event_type, domain, correct, score, total).

This is fake data built from team assumptions, not real usage. It cannot
prove the app works -- it only lets the team rehearse their analysis and
check the data format before real users exist.

Assumptions (set by the team, not measured):
  - 50 simulated students over 12 weeks (84 days)
  - 90% practice consistently every day; 10% drop off partway through
  - Consistent students' mock-exam scores climb from ~50-60% to ~85-95%
  - 99% of the consistent, daily-practicing students pass by the end
  - Dropout students plateau and mostly do not pass
"""
import csv
import random

DOMAINS = ["worksheets", "cells", "tables", "formulas", "charts"]
N_USERS = 50
WEEKS = 12
DAYS = WEEKS * 7
DROPOUT_RATE = 0.10
PASS_MARK = 0.70
QUESTIONS_PER_DAY_RANGE = (5, 12)

rng = random.Random(2026)
rows = []
start_date = __import__("datetime").date(2026, 9, 1)


def ability_curve(day, total_days, start, end):
    frac = day / total_days
    return start + (end - start) * frac


for i in range(1, N_USERS + 1):
    sid = f"S{i:03d}"
    is_dropout = rng.random() < DROPOUT_RATE
    active_days = rng.randint(10, 60) if is_dropout else DAYS
    start_level = rng.uniform(0.48, 0.60)
    end_level = rng.uniform(0.55, 0.65) if is_dropout else rng.uniform(0.85, 0.95)

    for day in range(active_days):
        date = start_date + __import__("datetime").timedelta(days=day)
        p_correct = ability_curve(day, active_days, start_level, end_level)
        p_correct = max(0.05, min(0.98, p_correct + rng.gauss(0, 0.04)))

        n_q = rng.randint(*QUESTIONS_PER_DAY_RANGE)
        for _ in range(n_q):
            domain = rng.choice(DOMAINS)
            correct = rng.random() < p_correct
            ts = f"{date.isoformat()}T{rng.randint(8,21):02d}:{rng.randint(0,59):02d}:00Z"
            rows.append([sid, ts, "quiz_answer", domain, int(correct), "", ""])

        if day % 7 == 6:
            score = round(p_correct * 100 + rng.gauss(0, 3))
            score = max(10, min(100, score))
            ts = f"{date.isoformat()}T18:00:00Z"
            rows.append([sid, ts, "exam_result", "", "", score, 100])

with open("dummy_data_SIMULATED.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["student_id", "timestamp", "event_type", "domain", "correct", "score", "total"])
    w.writerows(rows)

print(f"Wrote {len(rows)} rows for {N_USERS} simulated students to dummy_data_SIMULATED.csv")
