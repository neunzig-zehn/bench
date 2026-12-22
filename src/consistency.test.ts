import { afterEach, describe, expect, test } from "bun:test";

import { runSample } from "./agent";
import { agreement, summarizeConsistency } from "./consistency";
import { ALL_TASKS, CONSISTENCY_TASKS } from "./registry";
import { summarize } from "./report";
import { scoreOf } from "./score";
import type { SampleRecord } from "./types";

const record = (wording: string, sample: number, answer?: number, extra: Partial<SampleRecord> = {}): SampleRecord => ({
  model: "m",
  track: "consistency",
  lang: "de",
  task: `consistency-x-${wording}-de`,
  probe: { id: "x", wording },
  sample,
  score: 1,
  checks: {},
  metrics: answer === undefined ? {} : { answer },
  finished: answer !== undefined,
  steps: 1,
  toolCalls: 1,
  refused: 0,
  wallMs: 1000,
  costUsd: 0.01,
  tokens: { input: 0, cached: 0, cacheWrite: 0, output: 0, reasoning: 0 },
  providers: [],
  ...extra,
});

describe("agreement", () => {
  test("is 1 for equal answers, 0 at a factor of two, and the same both ways", () => {
    expect(agreement(12, 12)).toBe(1);
    expect(agreement(8, 16)).toBe(0);
    expect(agreement(10, 12)).toBeCloseTo(agreement(12, 10), 10);
  });
  test("is 0 for a missing answer", () => {
    expect(agreement(undefined, undefined)).toBe(0);
    expect(agreement(12, undefined)).toBe(0);
  });
});

describe("summarizeConsistency", () => {
  test("tells scatter within a wording from a shift between wordings", () => {
    const shifted = summarizeConsistency([record("plain", 1, 16), record("plain", 2, 16), record("normal", 1, 8), record("normal", 2, 8)]);
    expect(shifted.repeat).toBe(100);
    expect(shifted.rewording).toBe(0);
    expect(shifted.score).toBe(50);
  });
  test("counts a missing answer as disagreement and reports it", () => {
    const summary = summarizeConsistency([record("plain", 1, 10), record("plain", 2, 10), record("plain", 3)]);
    expect(summary.repeat).toBeCloseTo(100 / 3, 6);
    expect(summary.probes["x-de"]!.plain).toEqual({ median: 10, min: 10, max: 10, answered: 2, samples: 3 });
  });
  test("never compares answers across languages", () => {
    const summary = summarizeConsistency([10, 40].flatMap((hours, index) => ["plain", "normal"].flatMap((wording) => [1, 2].map((sample) => record(wording, sample, hours, { lang: index ? "en" : "de" })))));
    expect(summary.score).toBe(100);
  });
});

test("Consistency leaves score, time and cost of the tracks untouched", () => {
  const scored = record("", 1, undefined, { track: "calc", task: "calc-x-de", score: 0.5 });
  delete scored.probe;
  const without = summarize([scored]);
  const { consistency, ...rest } = summarize([scored, record("plain", 1, 10, { costUsd: 9 }), record("plain", 2, 10)]);
  expect(rest).toEqual(without);
  expect(consistency!.m!.repeat).toBe(100);
});

describe("the probes", () => {
  test("have unique ids and stay out of the scored tasks", () => {
    const ids = CONSISTENCY_TASKS.map((task) => task.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ALL_TASKS.some((task) => task.track === "consistency")).toBe(false);
  });
  test("grade the reference scope 1, a reversed cross-reference lower, and no answer 0", () => {
    for (const task of CONSISTENCY_TASKS) {
      expect(scoreOf(task.grade(task.reference, {}))).toBe(1);
      expect(scoreOf(task.grade(undefined, {}))).toBe(0);
    }
    const panel = CONSISTENCY_TASKS.find((task) => task.id === "consistency-fire-alarm-panel-plain-de")!;
    const reversed = { hours: "12,5", scope: { ...panel.reference.scope, panel_programming: "elsewhere" } };
    expect(scoreOf(panel.grade(reversed, {}))).toBeCloseTo(5 / 6, 6);
    expect(panel.grade(reversed, {}).metrics).toEqual({ answer: 12.5 });
  });
});

describe("follow-ups", () => {
  const realFetch = globalThis.fetch;
  const realKey = process.env.OPENROUTER_API_KEY;
  afterEach(() => {
    globalThis.fetch = realFetch;
    if (realKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = realKey;
  });
  test("are asked after the first answer, and the last answer counts", async () => {
    process.env.OPENROUTER_API_KEY = "test";
    const bodies: Array<{ messages: Array<{ role: string; content: string }> }> = [];
    globalThis.fetch = (async (_url: unknown, init: { body: string }) => {
      bodies.push(JSON.parse(init.body));
      const call = { index: 0, id: `c${bodies.length}`, function: { name: "submit", arguments: JSON.stringify({ hours: bodies.length === 1 ? 18 : 12, scope: {} }) } };
      return new Response(`data: ${JSON.stringify({ choices: [{ delta: { tool_calls: [call] }, finish_reason: "tool_calls" }] })}\n\ndata: [DONE]\n`);
    }) as unknown as typeof fetch;
    const task = CONSISTENCY_TASKS.find((entry) => entry.id === "consistency-fire-alarm-panel-follow-up-de")!;
    const { record: result } = await runSample(task, { id: "m" }, 1);
    expect(bodies.length).toBe(2);
    expect(bodies[1]!.messages.at(-1)).toEqual({ role: "user", content: "Realistischer Normalansatz" });
    expect(result.metrics.answer).toBe(12);
    expect(result.finished).toBe(true);
    expect(result.probe).toEqual({ id: "fire-alarm-panel", wording: "follow-up" });
  });
});
