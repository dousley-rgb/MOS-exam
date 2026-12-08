# Dummy Data Assumptions — SIMULATED, NOT REAL USAGE

This file documents the assumptions behind `dummy_data_SIMULATED.csv`. Every number in
that file was generated from these guesses, not measured from real students. It can be
used to rehearse the analysis and check the data format, but it cannot prove the app works.

- 50 simulated students, over a 12-week (84-day) window
- 90% of students practice consistently nearly every day; 10% drop off partway through
  and stop early
- Consistent students' mock-exam scores climb from roughly 50-60% at the start to
  85-95% by the end
- Dropout students plateau low and mostly do not reach the passing mark
- Passing mark used for the mock exam: 70%

## Resulting computed numbers (from this simulated file only)

- % of students who practiced consistently across the ~90-day window: **94.0%**
- % of consistent students who passed: **100.0%**
- Average score increase, first mock exam to last, for consistent students: **34.4 points**
- Average days between quiz attempts (all users): **1.00 days**

These numbers are a direct result of the assumptions above — they are not evidence the
real app works, only a rehearsal of the claim: "if a student does a quiz daily for 90
days, then they will pass the MOS exam."
