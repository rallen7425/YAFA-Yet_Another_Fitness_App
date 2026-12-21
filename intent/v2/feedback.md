# YAFA v2: feedback log

Each finding is sorted into one of the five paths in rcl-sdlc-playbook 1.2 (accept, bug fix, UX fix, design enhancement, new intent). Rick confirms the path.

| # | Date | Source | Finding | Path | Status |
|---|---|---|---|---|---|
| 1 | 2026-12-21 | Claude, code review during Build | v1 bug, live today: the cardio panel shows a distance to one decimal, so opening a 2.01 mi entry shows 2 and saving it stores 2. The next workout is prefilled the same way. | 2, bug fix | Fixed with a failing test first; live 2026-12-21. Distances already rounded on the phone can't be restored; correct them by hand if they matter. |
