#!/usr/bin/env node
// scripts/test-timezones.mjs
//
// Runs the date and time tests with the process set to time zones chosen to break date code:
//
//   UTC                  the usual server
//   Pacific/Kiritimati   UTC+14: the first to reach a new day (a UTC date is often "yesterday")
//   Pacific/Pago_Pago    UTC-11: among the last
//   America/St_Johns     UTC-3:30 / -2:30: a half-hour offset with daylight saving
//   Asia/Kathmandu       UTC+5:45: a quarter-hour offset
//   America/New_York     daylight saving: a skipped hour in March, a repeated one in November
//   Europe/London        UTC+0 in winter, +1 in summer
//   Australia/Lord_Howe  a half-hour daylight-saving shift
//   Asia/Jakarta         WIB, western Indonesia (UTC+7)
//   Asia/Makassar        WITA, central Indonesia (UTC+8)
//   Asia/Jayapura        WIT, eastern Indonesia (UTC+9)
//
//   node scripts/test-timezones.mjs                      # every zone above
//   node scripts/test-timezones.mjs Asia/Kathmandu UTC   # only these
//
// Each zone runs the calendar, time-field and intl primitives' tests, then the React and Vue
// date components' tests, their keyboard contracts and their server rendering, with TZ set (the
// runtime's zone, which is what `new Date()`, `Intl` and the components' default `timeZone`
// read). The same assertions must pass in every zone: the components keep plain dates out of
// local time, and an explicit `timeZone` wins over the runtime's. The browser counterpart is
// e2e/interactions/dates.spec.ts (Playwright's timezoneId).
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const ZONES = [
  "UTC",
  "Pacific/Kiritimati",
  "Pacific/Pago_Pago",
  "America/St_Johns",
  "Asia/Kathmandu",
  "America/New_York",
  "Europe/London",
  "Australia/Lord_Howe",
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
];

const COMPONENTS = ["Calendar", "DatePicker", "DateRangePicker", "TimePicker", "DateTimePicker"];

/** [package, test files] */
const SUITES = [
  ["@mild-ui/primitives", ["src/calendar.test.ts", "src/time-field.test.ts", "src/intl.test.ts"]],
  [
    "@mild-ui/react",
    [
      ...COMPONENTS.map((name) => `src/components/${name}/`),
      "src/keyboard.test.tsx",
      "src/ssr.test.tsx",
    ],
  ],
  [
    "@mild-ui/vue",
    [
      ...COMPONENTS.map((name) => `src/components/${name}/`),
      "src/keyboard.test.ts",
      "src/ssr.test.ts",
    ],
  ],
];

const requested = process.argv.slice(2);
const zones = requested.length > 0 ? requested : ZONES;

// An unknown zone would silently run as UTC: check that the runtime's offsets (in January and
// July) are the zone's. (Names are not compared: ICU may report an alias, "Asia/Katmandu".)
const CHECK = `
  const zone = process.env.TZ;
  const minutes = (instant) => {
    const name = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "longOffset" })
      .formatToParts(instant)
      .find((part) => part.type === "timeZoneName").value;
    const match = /GMT([+-])(\\d{2}):(\\d{2})/.exec(name);
    return match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : 0;
  };
  const ok = [Date.UTC(2025, 0, 15), Date.UTC(2025, 6, 15)].every(
    (instant) => -new Date(instant).getTimezoneOffset() === minutes(instant),
  );
  process.stdout.write(ok ? "ok" : "mismatch");
`;
for (const zone of zones) {
  let result = "unknown";
  try {
    result = execFileSync(process.execPath, ["-e", CHECK], {
      env: { ...process.env, TZ: zone },
      stdio: ["ignore", "pipe", "ignore"],
    }).toString();
  } catch {
    // Intl rejects the name.
  }
  if (result !== "ok") throw new Error(`TZ=${zone} does not run as that zone in this Node`);
}

const failed = [];
for (const zone of zones) {
  console.log(`\n=== TZ=${zone} ===`);
  for (const [pkg, files] of SUITES) {
    const args = ["--filter", pkg, "exec", "vitest", "run", "--coverage.enabled=false", ...files];
    console.log(`$ TZ=${zone} pnpm ${args.join(" ")}`);
    try {
      execFileSync("pnpm", args, {
        cwd: root,
        stdio: "inherit",
        env: { ...process.env, TZ: zone },
      });
    } catch {
      failed.push(`${zone}: ${pkg}`);
    }
  }
}

if (failed.length > 0) {
  console.error(`\nFailed:\n  ${failed.join("\n  ")}`);
  process.exit(1);
}
console.log(
  `\nDate and time tests pass in ${zones.length} time zone${zones.length === 1 ? "" : "s"}: ${zones.join(", ")}.`,
);
