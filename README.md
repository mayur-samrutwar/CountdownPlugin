# Countdown (Obsidian Plugin)

![Countdown plugin screenshot](./ss.png)

Render **live countdowns** directly inside your notes so time-sensitive items (deadlines, launches, renewals, trips, exams) are always visible and up to date in **reading view**.

## Use case

When you keep plans and tasks in Obsidian, dates quickly become stale (“due in 3 days” → “due tomorrow”). This plugin lets you embed a target date and always see **time remaining** like “13h 32m left”, with a subtle urgency color as it gets closer.

## Color coding

- **< 24 hours remaining**: red text + subtle red background
- **< 72 hours remaining**: orange text + subtle orange background
- **Expired**: gray

## How to use

Add a countdown anywhere in a note:

```md
{{countdown:2026-12-31}}
```

Full format (days/hours/minutes):

```md
{{countdown:2026-12-31 | full}}
```

Notes:
- The `DATE` is parsed by JavaScript `Date(...)` (ISO strings like `YYYY-MM-DD` are recommended).
- Updates automatically (about once per minute).

