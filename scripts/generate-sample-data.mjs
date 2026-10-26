/**
 * Generates the synthetic sample datasets used by Data Explorer and ML Studio.
 *
 * The data is synthetic by design: it is small, licence-free and safe to ship
 * in a public repository. Run with `node scripts/generate-sample-data.mjs`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261026);
const between = (min, max) => min + rng() * (max - min);
const pick = (items) => items[Math.floor(rng() * items.length)];

const outDir = join(process.cwd(), "public", "sample-data");
mkdirSync(outDir, { recursive: true });

// ---------------------------------------------------------------- study data
const subjects = ["Mathematics", "Physics", "Computer Science", "Biology"];
const cohorts = ["2023", "2024", "2025"];
const lines = [
  "student_id,cohort,subject,hours_studied,attendance_pct,prior_score,sleep_hours,final_score,passed",
];

for (let i = 1; i <= 72; i++) {
  const cohort = pick(cohorts);
  const subject = pick(subjects);
  const hours = Math.round(between(1.5, 19) * 10) / 10;
  const attendance = Math.round(between(52, 100));
  const prior = Math.round(between(38, 94));
  const sleep = Math.round(between(4, 9) * 10) / 10;
  const noise = (rng() + rng() + rng() - 1.5) * 6;
  const final = Math.max(
    0,
    Math.min(100, 0.88 * prior + 2.1 * hours + 0.11 * (attendance - 70) + 1.2 * (sleep - 6.5) + noise),
  );
  const score = Math.round(final * 10) / 10;
  const passed = score >= 60 ? "yes" : "no";

  const cells = [
    `S${String(i).padStart(3, "0")}`,
    cohort,
    subject,
    String(hours),
    String(attendance),
    String(prior),
    String(sleep),
    String(score),
    passed,
  ];

  // Simulate realistic missingness in two columns.
  if (rng() < 0.05) cells[6] = "";
  if (rng() < 0.03) cells[4] = "NA";

  lines.push(cells.join(","));
}

writeFileSync(join(outDir, "study_sessions.csv"), `${lines.join("\n")}\n`, "utf8");

// -------------------------------------------------------------- retention data
const plans = ["Starter", "Growth", "Scale"];
const channels = ["Organic", "Paid", "Referral", "Partner"];
const region = ["APAC", "EMEA", "AMER"];
const retention = [
  "account_id,plan,channel,region,tenure_months,monthly_usage_hours,support_tickets,churned",
];

for (let i = 1; i <= 120; i++) {
  const plan = pick(plans);
  const channel = pick(channels);
  const tenure = Math.round(between(1, 36));
  const usage = Math.round(between(1, 80) * (plan === "Scale" ? 2.2 : plan === "Growth" ? 1.4 : 0.8));
  const tickets = Math.floor(between(0, 9));
  const baseChurn =
    0.55 - 0.02 * tenure - 0.006 * usage + 0.06 * tickets + (plan === "Starter" ? 0.12 : 0);
  const churned = rng() < Math.min(0.95, Math.max(0.02, baseChurn)) ? "yes" : "no";
  retention.push(
    [
      `A${String(i).padStart(3, "0")}`,
      plan,
      channel,
      pick(region),
      String(tenure),
      String(usage),
      String(tickets),
      churned,
    ].join(","),
  );
}

writeFileSync(join(outDir, "retention.csv"), `${retention.join("\n")}\n`, "utf8");

console.log("Wrote public/sample-data/study_sessions.csv and retention.csv");
