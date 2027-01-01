# Repday

A mobile-first Next.js strength training log. No account, API key, analytics, or server database. The included workouts are editable examples, not individual medical or coaching advice.

## Run and install

Use Node.js 22 or 24 and npm. Run `npm ci`, then `npm run dev` for development. Run `npm test` for schedule, streak and backup tests. For an installable build, run `npm run build` then `npm start` (localhost:3000). The build exports the static site to `out/` and generates its offline worker. Serve that directory at the **root** of a dedicated HTTPS origin; don't cache `sw.js` indefinitely. Development mode does not register a worker. Use a separate browser profile for development after trying production.

On iPhone use Safari → Share → Add to Home Screen. On Android use Chrome → Menu → Install app or Add to Home screen. Open the installed app online first and allow the initial download to complete. Close all open tabs and reopen online to pick up an update.

## Train

The starter week schedules a 45-minute gym session Tuesday and Thursday with an 8-minute stretch after lifting. Log one stretch set after holding both sides. Use the optional 20-minute home circuit instead of going to the gym: complete one set of each exercise per round, for three rounds. The 5 km run is scheduled once, on Saturday; assigning it to Sunday moves it instead of adding another run. The updated starter replaces the original sample only if it was never edited. Logs and active sessions retain their original exercises.

- **Plan** assigns a routine or rest to each weekday. Edit exercises, set counts, rep targets, rest in seconds and cues. You can start any routine directly. Plan changes don't rewrite previous sessions or an active workout.
- **Today** shows the next scheduled session. Select another day to preview it. Starting early still logs on the actual local finish date; it doesn't move the planned weekday. Duration is an estimate. Warm up, use controlled reps, and only increase load in small steps once the top of your range feels comfortable with good form.
- Log reps, seconds or kilometres as indicated. Weight in kilograms is optional for strength and timed exercises. Check each set to start resting; tap it again to correct it. Finish saves checked sets only. The countdown uses the clock, not background notifications.
- **Progress** compares exercises by name, ignoring case. Keep names consistent for comparisons. A streak counts distinct training dates, including extra days. Rest days don't break it; missing a scheduled day does, once that day ends. Changes to gym days apply from today.

## Data and imports

Data lives in this browser's local storage on this device. There is no sync. A home-screen app and its browser may use separate storage. Clearing data, uninstalling, private browsing or storage eviction can lose logs. Use **Settings → Export backup** regularly; keep the unencrypted JSON private. **Restore backup** replaces all local data after confirmation. Use only one tab at a time.

**Settings → Import plan** accepts a JSON file like this. It replaces routines and the weekly schedule after validation and confirmation, retaining history and any workout in progress.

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

Use seven entries Monday through Sunday: a routine ID or null for rest. Include at least one routine, with at least one exercise per routine. IDs are nonempty strings, unique among routines and within each exercise list. Sets are integers from 1 to 20, rest is 0–900 whole seconds, reps is a target string, and note is optional. An exercise can include `unit` ("reps" by default, "seconds" or "km"); `reps` holds the target in that unit. Zero rest disables the countdown. A routine may include `minutes` (1–999) and a `description`.

Hero: [Unsplash photo](https://images.unsplash.com/photo-1517836357463-d25dfeac3438), cropped and converted to monochrome under the [Unsplash License](https://unsplash.com/license). Manrope and Barlow Condensed are bundled locally via Fontsource; icons by Lucide.
