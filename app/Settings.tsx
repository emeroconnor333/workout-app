import { useRef, useState } from "react";
import { Download, FileInput, Upload } from "lucide-react";
import type { Data } from "./model";
import { replacePlan, upgradeStarter } from "./training";
import { backupSchema, planSchema } from "./backup";
export default function Settings({
  data,
  today,
  save,
}: {
  data: Data;
  today: string;
  save: (d: Data, restoring?: boolean) => void;
}) {
  const file = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"plan" | "backup">("plan");
  const [message, notify] = useState("");
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "repday-" + today + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function read(f: File) {
    try {
      const input = JSON.parse(await f.text());
      if (mode === "plan") {
        const plan = planSchema.parse(input);
        if (!plan.routines.length) throw Error();
        if (
          !confirm(
            "Replace your plan with " +
              plan.routines.length +
              " routines? Your history and active workout will stay.",
          )
        )
          return;
        save(replacePlan(data, plan, today));
        notify("Plan imported.");
      } else {
        const restored = backupSchema.parse(input);
        if (
          !confirm(
            "Restore backup with " +
              restored.history.length +
              " workouts? This replaces ALL local data, including your current session.",
          )
        )
          return;
        save(upgradeStarter(restored, today), true);
        notify("Backup restored.");
      }
    } catch {
      notify(
        "Could not read this " +
          mode +
          ". Choose a valid Repday JSON file. Nothing was changed.",
      );
    }
  }
  function open(type: typeof mode) {
    notify("");
    setMode(type);
    file.current?.click();
  }
  return (
    <div className="settings">
      <h1>Settings</h1>
      <section className="card">
        <h2>Your data</h2>
        <p>
          Workouts are saved only in this browser or installed app. Export a
          backup before clearing site data or switching devices.
        </p>
        <input
          type="file"
          hidden
          ref={file}
          accept=".json,application/json"
          onChange={(event) => {
            const f = event.target.files?.[0];
            event.target.value = "";
            if (f) void read(f);
          }}
        />
        <button className="secondary" onClick={() => open("plan")}>
          <FileInput size={19} />
          Import plan
        </button>
        <button className="secondary" onClick={download}>
          <Download size={19} />
          Export backup
        </button>
        <button className="secondary" onClick={() => open("backup")}>
          <Upload size={19} />
          Restore backup
        </button>
        <p role="status">{message}</p>
      </section>
      <section className="card">
        <h2>Add to Home Screen</h2>
        <p>
          On iPhone, open in Safari and choose Share → Add to Home Screen. On
          Android, use Chrome’s menu → Install app or Add to Home screen.
        </p>
        <p>
          Launch once online before training offline. Install before logging
          workouts, as your phone may keep app and browser data separate.
        </p>
      </section>
    </div>
  );
}
