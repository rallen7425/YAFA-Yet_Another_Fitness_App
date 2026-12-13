# Starter workout templates (open question 1)

Source: Rick, 2026-12-12. His list is kept as written below. The "Proposed type" column is Claude's suggestion for Rick to confirm; sets are not yet given.

Exercise types: Weights (weight x reps), Assisted (assist weight x reps), Bodyweight (reps), Timed (time), Cardio (time and distance).

## Upper Body Strength

| Section | Exercise (Rick's wording) | Proposed type | Sets |
|---|---|---|---|
| Warm Up | Stretch | Timed (minutes) | 1 |
| Warm Up | Jumping Jacks | Bodyweight (reps) | 1 |
| Warm Up | High Knees | Timed (seconds) | 1 |
| Warm Up | Push Ups | Bodyweight (reps) | 1 |
| Warm Up | Plank | Timed (seconds) | 1 |
| Warm Up | Side Plank | Timed (seconds) | 1 |
| Strength | Bend over DB Row | Weights | 2 |
| Strength | Bench Press | Weights | 2 |
| Strength | Overhead DB Press | Weights | 2 |
| Strength | Bicep Curls EZ Curl | Weights | 2 |
| Strength | Bench Dips - Bodyweight | Bodyweight (reps) | 2 |
| Cardio | Treadmill - Hill Intervals | Cardio | - |

## Lower Body Strength

| Section | Exercise (Rick's wording) | Proposed type | Sets |
|---|---|---|---|
| Warm Up | Stretch | Timed (minutes) | 1 |
| Warm Up | Jumping Jacks | Bodyweight (reps) | 1 |
| Warm Up | Jump Squats | Bodyweight (reps) | 1 |
| Warm Up | Plank | Timed (seconds) | 1 |
| Warm Up | Side Plank | Timed (seconds) | 1 |
| Strength | Goblet Squat | Weights | 2 |
| Strength | Lunge - Bodyweight | Bodyweight (reps) | 2 |
| Strength | Stair Step up - Bodyweight | Bodyweight (reps) | 2 |
| Strength | Romanian DB Deadlift | Weights | 2 |
| Strength | Single Leg Calf Raises | Bodyweight (reps) | 2 |
| Cardio | Treadmill - Walk/jog Intervals | Cardio | - |

## Observations for the spec

- The warm-up is a list of exercises with their own types, not a single "done plus minutes" row. This answers open question 2.
- Stretch, Jumping Jacks, Plank and Side Plank appear in both templates, so "Last" shows the most recent time from either workout.
- Only two templates are given. Upper push, Upper pull and Full body from the earlier list are not included yet.

## Decided (Rick, 2026-12-12)

- Weights exercises start at 2 sets; warm-up exercises at 1 set.
- No default starting weight: the user enters a starting weight the first time, since it varies by person.
- Two templates only for v1: Upper Body Strength and Lower Body Strength (plus Blank workout). Upper push, Upper pull and Full body are dropped for now.
- Bodyweight strength exercises also start at 2 sets.
- Side Plank and Single Leg Calf Raises are one entry covering both sides for now. Likely later: an option to record each side, shown as Rx10 Lx10 (right and left). Deferred, to note in spec.md.

## Still to confirm

1. Proposed types above. Rick has not changed them; treated as accepted unless he says otherwise.
