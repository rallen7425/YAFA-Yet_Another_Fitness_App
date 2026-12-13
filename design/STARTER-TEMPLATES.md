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
| Strength | Bench Dips - Bodyweight | Bodyweight (reps) | ? |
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
| Strength | Lunge - Bodyweight | Bodyweight (reps) | ? |
| Strength | Stair Step up - Bodyweight | Bodyweight (reps) | ? |
| Strength | Romanian DB Deadlift | Weights | 2 |
| Strength | Single Leg Calf Raises | Bodyweight (reps) | ? |
| Cardio | Treadmill - Walk/jog Intervals | Cardio | - |

## Observations for the spec

- The warm-up is a list of exercises with their own types, not a single "done plus minutes" row. This answers open question 2.
- Stretch, Jumping Jacks, Plank and Side Plank appear in both templates, so "Last" shows the most recent time from either workout.
- Only two templates are given. Upper push, Upper pull and Full body from the earlier list are not included yet.

## Decided (Rick, 2026-12-12)

- Weights exercises start at 2 sets; warm-up exercises at 1 set.
- No default starting weight: the user enters a starting weight the first time, since it varies by person.
- Two templates only for v1: Upper Body Strength and Lower Body Strength (plus Blank workout). Upper push, Upper pull and Full body are dropped for now.

## Still to confirm

1. Proposed types above.
2. Sets for strength exercises that are Bodyweight (Bench Dips, Lunge, Stair Step up, Single Leg Calf Raises): 2, like weights?
3. Side Plank and Single Leg Calf Raises: record each side separately, or one entry covering both?
