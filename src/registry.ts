import type { Task } from "./types";
import { TASKS as docs } from "../tracks/docs";
import { TASKS as plans } from "../tracks/plans";
import { TASKS as calc } from "../tracks/calc";
import { TASKS as hours } from "../tracks/hours";
import { TASKS as cost } from "../tracks/cost";
import { TASKS as dialog } from "../tracks/dialog";
import { TASKS as consistency } from "../consistency";

/** Every scored task, by track in the benchmark's order. */
export const ALL_TASKS: Task[] = [...docs, ...plans, ...calc, ...hours, ...cost, ...dialog];

/** The Consistency probes, one task per wording and language. They run only when asked for. */
export const CONSISTENCY_TASKS: Task[] = consistency;
