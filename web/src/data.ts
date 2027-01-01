import sample from "./sample-summary.json";

export const TRACKS = ["docs", "plans", "calc", "hours", "cost", "dialog"] as const;
export type Track = (typeof TRACKS)[number];
export type Lang = "de" | "en";

/** Copied from `Cell` and `Summary` in ../../src/report.ts; keep them in sync. */
export type Cell = {
  score: number;
  seconds: number;
  costUsd: number;
  steps: number;
  cacheHit: number;
  finished: number;
  tasks: number;
  samples: number;
};

export type Summary = {
  models: string[];
  cells: Record<string, Partial<Record<Track | "overall", Cell>>>;
  tasks: Record<string, Record<string, Cell & { track: Track; lang: Lang }>>;
  langs: Record<string, Partial<Record<Lang, Cell>>>;
};

/** `results/latest/meta.json`, written beside summary.json by whoever publishes a run. */
export type Meta = {
  /** ISO date of the run, e.g. "2026-11-12". */
  date: string;
  /** The benchmark's version, shown as e.g. "Version 0.1". */
  version?: string;
  /** Samples per task. */
  samples: number;
  /** The model labels that ran, as in `Summary.models`. */
  models: string[];
};

const latest = import.meta.glob<{ default: unknown }>("../../results/latest/{summary,meta,privacy}.json", { eager: true });
const summaryFile = latest["../../results/latest/summary.json"]?.default as Summary | undefined;

export const isSample = !summaryFile;
export const summary: Summary = summaryFile ?? (sample as Summary);
export const meta = (summaryFile ? latest["../../results/latest/meta.json"]?.default : undefined) as Meta | undefined;

/** Written by `bun privacy`, keyed by OpenRouter model id. */
type Privacy = { checked: string; models: Record<string, { zdr: boolean; eu: boolean }> };
export const privacy = (summaryFile ? latest["../../results/latest/privacy.json"]?.default : undefined) as Privacy | undefined;

const EFFORTS = ["none", "minimal", "low", "medium", "high", "xhigh", "max"];

export type Entry = { id: string; name: string; effort: string; cells: Partial<Record<Track, Cell>>; overall: Cell };

const entries: Entry[] = summary.models.flatMap((label) => {
  const { overall, ...cells } = summary.cells[label] ?? {};
  if (!overall) return [];
  const [base = label, effort = ""] = EFFORTS.includes(label.split(":").at(-1)!) ? label.split(/:(?=[^:]*$)/) : [label];
  return [{ id: base, name: base.split("/").at(-1)!, effort, cells, overall }];
});

const shown = (entry: Entry) => Math.round(entry.overall.score * 10);

/** Each model at its best reasoning level, the cheaper one when the shown scores tie. Best model first. */
export const best: Entry[] = [...Map.groupBy(entries, ({ name }) => name).values()]
  .map((levels) => levels.sort((a, b) => shown(b) - shown(a) || a.overall.costUsd - b.overall.costUsd)[0]!)
  .sort((a, b) => b.overall.score - a.overall.score);

export const taskCount = Math.max(0, ...entries.map(({ overall }) => overall.tasks));
