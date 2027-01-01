# Workout Tracker

A mobile-first Next.js workout plan and attendance tracker. No account, API key, analytics, or server database. The included workouts are editable examples, not individual medical or coaching advice.

## Run and install

Use Node.js 22 or 24 and npm. Run `npm ci`, then `npm run dev` for development. Run `npm test` for schedule, streak and backup tests. For an installable build, run `npm run build` then `npm start` (localhost:3000). The build exports the static site to `out/` and generates its offline worker. Serve that directory at the **root** of a dedicated HTTPS origin; don't cache `sw.js` indefinitely. Development mode does not register a worker. Use a separate browser profile for development after trying production.

On iPhone use Safari → Share → Add to Home Screen. On Android use Chrome → Menu → Install app or Add to Home screen. Open the installed app online first and allow the initial download to complete. Close all open tabs and reopen online to pick up an update.

If offline setup fails in an embedded preview, try opening the site directly in a normal HTTPS browser tab. Browser storage restrictions, a missing worker script or a failed asset download can prevent caching. This is separate from saving workouts. Export a backup before changing browsers; do not clear site data to troubleshoot.

## Train

**Today** shows the scheduled workout and its targets. Tap **Mark as done** once to record attendance on your local date. No individual sets, weights, times or distances are recorded. Undo today's completion from Today, Plan or Progress. The optional gym timer remembers durations, not performance. A rest day shows what's next; doing that workout early records it for today, without moving your schedule.

For the starter gym session, **Start workout** opens optional guided timers. Choose minutes and seconds, then press Play. Repetition-based moves start at 45 seconds; timed moves use their lower target. Each exercise remembers its timer and rest length separately. Use Reset to repeat a stretch for the other side. Rest can be skipped, and the next step always waits for Play. The back arrow leaves the timer running; use Pause to stop it. Reopen Today → Resume workout to return. Finish workout records the same single attendance entry as Mark as done.

**Plan** lets you change weekdays, exercise instructions and targets, or mark any routine done. The starter schedules a 45-minute gym session Tuesday and Thursday with an 8-minute stretch after lifting. Use the optional 20-minute home circuit instead when needed. The 5 km run is scheduled once on Saturday; assigning it to Sunday moves it instead of adding another run. Edits preserve previous completions.

**Progress** shows attendance, history and your streak. A streak counts distinct training dates, including extra days. Rest days don't break it; missing a scheduled day does, once that day ends. Schedule changes apply from today.

## Data and imports

Data lives in this browser's local storage on this device. There is no sync. A home-screen app and its browser may use separate storage. Clearing data, uninstalling, private browsing or storage eviction can lose logs. Use **Settings → Export backup** regularly; keep the unencrypted JSON private. **Restore backup** replaces all local data after confirmation. Use only one tab at a time.

**Settings → Import plan** accepts a JSON file like this. It replaces routines and the weekly schedule after validation and confirmation, retaining history. Backups from the earlier detailed logger are accepted; previously recorded sets and unfinished sessions remain in the backup data, but only completed workouts appear in attendance.

```json
{
  "routines": [
    {
      "id": "a",
      "name": "Full body",
      "exercises": [
        {"id": "squat", "name": "Goblet squat", "sets": 3, "reps": "8–10", "rest": 90, "note": "Keep the weight close."}
      ]
    }
  ],
  "days": ["a", null, "a", null, "a", null, null]
}
```

Use seven entries Monday through Sunday: a routine ID or null for rest. Include at least one routine, with at least one exercise per routine. IDs are nonempty strings, unique among routines and within each exercise list. Sets are integers from 1 to 20, rest is 0–900 whole seconds, reps is a target string, and note is optional. An exercise can include `unit` ("reps" by default, "seconds" or "km"); `reps` holds the target in that unit. Zero rest omits the rest instruction. A routine may include `minutes` (1–999) and a `description`.

Manrope and Racing Sans One are bundled locally via Fontsource; icons by Lucide.
