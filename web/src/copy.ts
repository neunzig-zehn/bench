import type { Lang, Track } from "./data";

export const REPO = "https://github.com/neunzig-zehn/bench";
export const SITE = "https://bench.9010.berlin";

const en = {
  locale: "en-GB",
  title: "The Last 10",
  description: "A construction-estimating benchmark for language models, by 90/10.",
  lead: "90% of estimating is routine. The last 10% decide. We test which language models can handle them.",
  routine: "Routine",
  last: "The last 10%",
  sample: "Sample data. These numbers are made up to preview the page; real results follow.",
  switchTo: { label: "Deutsch", short: "DE", to: "/de" },
  results: "Results",
  scale: "Points from 0 to 100. Each model at its best reasoning level.",
  overall: "Overall",
  privacy: {
    zdr: { name: "Zero Data Retention", text: "The provider stores no requests" },
    eu: { name: "EU routing", text: "Processed only in Europe (EU, UK, Switzerland)" },
  },
  yes: "Yes",
  no: "No",
  tracks: {
    docs: { name: "Docs", text: "Read bills of quantities, offers and data sheets" },
    plans: { name: "Plans", text: "Take quantities off drawings" },
    calc: { name: "Calc", text: "Work out fill ratios, loads and sums" },
    hours: { name: "Hours", text: "Estimate labor time per item" },
    cost: { name: "Cost", text: "Estimate unit prices and totals" },
    dialog: { name: "Dialog", text: "Ask questions and name gaps" },
  } satisfies Record<Track, { name: string; text: string }>,
  seconds: "Time per task",
  costUsd: "Cost per task",
  method: (tasks: number) => `${tasks} made-up tasks in German and English. The right answer is known in advance, and no AI does the grading.`,
  oneSample: "Each task ran once, so small gaps mean little.",
  privacyNote: (date: string) => `Privacy as listed by OpenRouter on ${date}. Both have to be requested; the test itself ran on the standard route.`,
  repoLink: "Tasks and all results on GitHub",
  footer: "90/10 turns GAEB, PDF, and Excel tenders into reviewable draft offers with products, prices, and labor times.",
};

export type Copy = typeof en;

const de: Copy = {
  locale: "de-DE",
  title: "Die Letzten 10",
  description: "Ein Benchmark für Sprachmodelle in der Baukalkulation, von 90/10.",
  lead: "90\u202f% der Kalkulation sind Routine. Die letzten 10\u202f% entscheiden. Wir testen, welche Sprachmodelle sie beherrschen.",
  routine: "Routine",
  last: "Die letzten 10\u202f%",
  sample: "Beispieldaten. Diese Zahlen sind erfunden und dienen nur der Vorschau; echte Ergebnisse folgen.",
  switchTo: { label: "English", short: "EN", to: "/" },
  results: "Ergebnisse",
  scale: "Punkte von 0 bis 100. Jedes Modell mit seiner besten Reasoning-Stufe.",
  overall: "Gesamt",
  privacy: {
    zdr: { name: "Zero Data Retention", text: "Der Anbieter speichert keine Anfragen" },
    eu: { name: "EU-Routing", text: "Verarbeitung nur in Europa (EU, UK, Schweiz)" },
  },
  yes: "Ja",
  no: "Nein",
  tracks: {
    docs: { name: "Dokumente", text: "LV, Angebote und Datenblätter auslesen" },
    plans: { name: "Pläne", text: "Mengen aus Zeichnungen ermitteln" },
    calc: { name: "Rechnen", text: "Füllgrade, Lasten und Summen berechnen" },
    hours: { name: "Stunden", text: "Lohnzeiten je Position schätzen" },
    cost: { name: "Kosten", text: "Einheitspreise und Gesamtkosten schätzen" },
    dialog: { name: "Dialog", text: "Rückfragen stellen und Lücken benennen" },
  },
  seconds: "Zeit je Aufgabe",
  costUsd: "Kosten je Aufgabe",
  method: (tasks) => `${tasks} erfundene Aufgaben auf Deutsch und Englisch. Die richtige Antwort steht vorher fest, bewertet wird ohne KI.`,
  oneSample: "Jede Aufgabe lief einmal, kleine Abstände sagen also wenig.",
  privacyNote: (date) => `Datenschutz laut OpenRouter, Stand ${date}. Beides muss man gezielt anfordern, der Test selbst lief über die normale Route.`,
  repoLink: "Aufgaben und alle Ergebnisse auf GitHub",
  footer: "90/10 analysiert Ausschreibungen, kalkuliert Positionen und bereitet Angebote vor.",
};

export const copy: Record<Lang, Copy> = { en, de };
