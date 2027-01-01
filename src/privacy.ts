#!/usr/bin/env bun
/**
 *   bun privacy
 *
 * Writes `results/latest/privacy.json`: for each published model, whether OpenRouter lists an
 * endpoint with Zero Data Retention, and whether it serves the model on its EU route.
 */
import { parseModel } from "./openrouter";
import type { Summary } from "./report";

const LATEST = `${import.meta.dir}/../results/latest`;

const list = async <T>(url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const { data } = (await response.json()) as { data: T[] };
  if (!data.length) throw new Error(`${url} listed nothing`);
  return data;
};

const zdr = new Set((await list<{ model_id: string }>("https://openrouter.ai/api/v1/endpoints/zdr")).map((endpoint) => endpoint.model_id));
const eu = new Set((await list<{ id: string }>("https://eu.openrouter.ai/api/v1/models")).map((model) => model.id));

const { models } = (await Bun.file(`${LATEST}/summary.json`).json()) as Summary;
const ids = [...new Set(models.map((label) => parseModel(label).id))];
const privacy = {
  checked: new Date().toISOString().slice(0, 10),
  models: Object.fromEntries(ids.map((id) => [id, { zdr: zdr.has(id), eu: eu.has(id) }])),
};
await Bun.write(`${LATEST}/privacy.json`, `${JSON.stringify(privacy, null, 2)}\n`);
console.log(privacy);
