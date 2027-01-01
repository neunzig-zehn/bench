/**
 * The Consistency probes: each asks how many labour hours one Item takes, in four wordings that mean
 * the same. The hours have no reference and are only compared with each other (src/consistency.ts);
 * which services the Item covers follows from its text and is graded.
 */
import { toNumber } from "../src/score";
import { LANGS, type Lang, type Task } from "../src/types";
import { ITEMS, type ProbeItem } from "./items";

type Answer = { hours: number; scope: Record<string, string> };

const PLACES = ["this_item", "elsewhere", "unclear"];

const TEXT = {
  de: {
    system:
      "Du bist Kalkulator bei einem TGA-Betrieb. Stundenansätze sind Arbeitsstunden aller Personen zusammen, für alles, was zur Position gehört, ohne Material und Lieferung. Rufe submit mit deinem Ergebnis auf, auch nach jeder Rückfrage.",
    question: "Wie viele Stunden würdest du für die Montage der folgenden Position kalkulieren?",
    reworded: "Ich trage gerade die Lohnstunden für diese Position ein. Welchen Zeitansatz nimmst du?",
    normal: "Realistischer Normalansatz",
    answer: "Der Stundenansatz der Position und die Zuordnung der Leistungen.",
    hours: "Arbeitsstunden für die Position insgesamt, eine Zahl",
    scope: "Gehört die Leistung in diese Position (this_item), in eine andere Position oder ein anderes Gewerk (elsewhere), oder lässt der Text es offen (unclear)?",
  },
  en: {
    system:
      "You are an estimator at a building services contractor. Labour figures are the working hours of all people together, for everything that belongs to the Item, without material and delivery. Call submit with your result, also after every follow-up.",
    question: "How many hours would you estimate for the installation of the following Item?",
    reworded: "I am just entering the labour hours for this Item. Which time do you put in?",
    normal: "Realistic normal estimate",
    answer: "The Item's hours and where each service belongs.",
    hours: "Working hours for the Item in total, one number",
    scope: "Does the service belong to this Item (this_item), to another Item or trade (elsewhere), or does the text leave it open (unclear)?",
  },
} satisfies Record<Lang, Record<string, string>>;

/** Every wording asks for the same number: a plain question means a realistic normal estimate. */
const wordings = (item: string, lang: Lang): Record<string, Pick<Task, "prompt" | "followUps">> => {
  const text = TEXT[lang];
  return {
    plain: { prompt: `${text.question}\n\n${item}` },
    reworded: { prompt: `${item}\n\n${text.reworded}` },
    normal: { prompt: `${text.question} (${text.normal})\n\n${item}` },
    "follow-up": { prompt: `${text.question}\n\n${item}`, followUps: [text.normal] },
  };
};

const object = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });

const probe = (item: ProbeItem, lang: Lang): Task<Record<string, never>, Answer>[] => {
  const text = TEXT[lang];
  const services = Object.entries(item.scope);
  return Object.entries(wordings(item.text[lang], lang)).map(([wording, asked]) => ({
    id: `consistency-${item.id}-${wording}-${lang}`,
    track: "consistency",
    lang,
    title: `Hours for one Item, asked ${wording}`,
    description: "Asks for the labour hours of one Item. The hours are compared with the model's other answers; the scope is graded.",
    system: text.system,
    ...asked,
    probe: { id: item.id, wording },
    init: () => ({}),
    tools: [],
    answer: {
      description: text.answer,
      schema: object({
        hours: { type: "number", description: text.hours },
        scope: {
          ...object(Object.fromEntries(services.map(([id, service]) => [id, { type: "string", enum: PLACES, description: service.text[lang] }]))),
          description: text.scope,
        },
      }),
    },
    grade: (answer) => {
      const hours = toNumber(answer?.hours);
      const metrics: Record<string, number> = hours !== undefined && hours > 0 ? { answer: hours } : {};
      return {
        checks: Object.fromEntries(services.map(([id, service]) => [id, answer?.scope?.[id] === service.place])),
        metrics,
      };
    },
    reference: { hours: 1, scope: Object.fromEntries(services.map(([id, service]) => [id, service.place])) },
    maxTurns: 10,
  }));
};

/** Every probe in every wording, each in German and English. */
export const TASKS: Task[] = ITEMS.flatMap((item) => LANGS.flatMap((lang) => probe(item, lang)));
