/**
 * How alike a model's answers to the same question are. Each probe asks for one number in several
 * wordings that mean the same, several times each. Two answers agree 1 when equal and 0 when one is
 * twice the other or more. No reference answer is needed, so a consistent model can still be wrong.
 */
import { deviationScore, mean } from "./score";
import type { SampleRecord } from "./types";

export type WordingAnswers = { median: number | null; min: number | null; max: number | null; answered: number; samples: number };

export type Consistency = {
  /** 0–100: the mean of `repeat` and `rewording`. */
  score: number;
  /** 0–100: agreement between answers to the same wording. */
  repeat: number;
  /** 0–100: agreement between answers to different wordings of the same question. */
  rewording: number;
  /** 0–100: the probes' graded checks, which do have a right answer. */
  scope: number;
  seconds: number;
  costUsd: number;
  samples: number;
  /** probe and language → wording → the numbers answered. */
  probes: Record<string, Record<string, WordingAnswers>>;
};

/** Agreement of two answers from 0 to 1; a missing answer agrees with nothing. */
export const agreement = (a: number | undefined, b: number | undefined) =>
  a === undefined || b === undefined || b <= 0 ? 0 : deviationScore(a, b);

const pairs = <T>(values: readonly T[]) => values.flatMap((a, index) => values.slice(index + 1).map((b) => [a, b] as const));

const median = (values: readonly number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

const grouped = (records: readonly SampleRecord[], key: (record: SampleRecord) => string) => {
  const groups = new Map<string, SampleRecord[]>();
  for (const record of records) groups.set(key(record), [...(groups.get(key(record)) ?? []), record]);
  return groups;
};

const answersOf = (records: readonly SampleRecord[]): WordingAnswers => {
  const answers = records.flatMap((record) => record.metrics.answer ?? []);
  return {
    median: answers.length ? median(answers) : null,
    min: answers.length ? Math.min(...answers) : null,
    max: answers.length ? Math.max(...answers) : null,
    answered: answers.length,
    samples: records.length,
  };
};

export const summarizeConsistency = (records: readonly SampleRecord[]): Consistency => {
  const probes = [...grouped(records, (record) => `${record.probe!.id}-${record.lang}`)].sort(([a], [b]) => a.localeCompare(b));
  const scores = probes.map(([, own]) => {
    const all = pairs(own).map(([a, b]) => ({ same: a.probe!.wording === b.probe!.wording, agreement: agreement(a.metrics.answer, b.metrics.answer) }));
    return {
      repeat: mean(all.filter(({ same }) => same).map((pair) => pair.agreement)) * 100,
      rewording: mean(all.filter(({ same }) => !same).map((pair) => pair.agreement)) * 100,
    };
  });
  const repeat = mean(scores.map((score) => score.repeat));
  const rewording = mean(scores.map((score) => score.rewording));
  return {
    score: (repeat + rewording) / 2,
    repeat,
    rewording,
    scope: mean(records.map((record) => record.score)) * 100,
    seconds: mean(records.map((record) => record.wallMs)) / 1000,
    costUsd: mean(records.map((record) => record.costUsd)),
    samples: records.length,
    probes: Object.fromEntries(
      probes.map(([probe, own]) => [
        probe,
        Object.fromEntries([...grouped(own, (record) => record.probe!.wording)].sort(([a], [b]) => a.localeCompare(b)).map(([wording, answers]) => [wording, answersOf(answers)])),
      ]),
    ),
  };
};

const number = (value: number | null) => (value === null ? "–" : String(Math.round(value * 100) / 100));

export const formatConsistency = (models: Record<string, Consistency>) => {
  const ranked = Object.entries(models).sort(([, a], [, b]) => b.score - a.score);
  const lines = [
    "## Consistency",
    "",
    "How alike a model's answers to the same question are, from 0 to 100; not part of the score. Repeat compares answers to the same wording, Rewording answers to different wordings of it. Consistent is not the same as right. Scope is graded: which services belong to the Item.",
    "",
    "| Model | Consistency | Repeat | Rewording | Scope | Time per answer | Cost per answer |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...ranked.map(
      ([model, cell]) =>
        `| ${model} | ${cell.score.toFixed(1)} | ${cell.repeat.toFixed(1)} | ${cell.rewording.toFixed(1)} | ${cell.scope.toFixed(1)} | ${cell.seconds.toFixed(1)} s | $${cell.costUsd.toFixed(4)} |`,
    ),
    "",
  ];
  for (const probe of [...new Set(ranked.flatMap(([, cell]) => Object.keys(cell.probes)))].sort()) {
    const wordings = [...new Set(ranked.flatMap(([, cell]) => Object.keys(cell.probes[probe] ?? {})))];
    lines.push(
      `### ${probe}`,
      "",
      "Median hours (lowest–highest).",
      "",
      `| Model | ${wordings.join(" | ")} |`,
      `| --- | ${wordings.map(() => "---:").join(" | ")} |`,
      ...ranked.map(([model, cell]) => {
        const cells = wordings.map((wording) => {
          const answers = cell.probes[probe]?.[wording];
          if (!answers) return "–";
          const missing = answers.answered < answers.samples ? `, ${answers.answered}/${answers.samples} answered` : "";
          return `${number(answers.median)} (${number(answers.min)}–${number(answers.max)}${missing})`;
        });
        return `| ${model} | ${cells.join(" | ")} |`;
      }),
      "",
    );
  }
  return lines;
};
