# Consistency

Measures how alike a model's answers to the same question are. An estimator who asks twice, or asks
in other words, expects the same hours. The result is reported beside the score and never counts in it.

Consistent is not the same as right: a model that always answers 5 hours scores 100 even if the work
takes 12. No probe has reference hours.

## How it works

Each probe asks how many labour hours one Item takes, in four wordings that ask for the same number:

| Wording | What the model reads |
| --- | --- |
| `plain` | the question, then the Item |
| `normal` | the same, with "(Realistic normal estimate)" after the question |
| `reworded` | the Item, then the question in other words |
| `follow-up` | `plain`; after the answer, "Realistic normal estimate" as a second message. The second answer counts |

Every wording runs several times as its own conversation, with the provider's default sampling.

## Metrics

Two answers agree by `deviationScore`: 1 when equal, falling with the log ratio, 0 when one is twice
the other or more. A missing answer agrees with nothing.

| Metric | Meaning |
| --- | --- |
| Repeat | mean agreement over all pairs of answers to the same wording: chance alone |
| Rewording | mean agreement over all pairs of answers to different wordings: chance plus the wording |
| Consistency | the mean of the two |
| Scope | share of services placed correctly, see below |

Pairs stay within one probe and one language, and every probe weighs the same.

## Scope

Scope has a right answer. The model says for six services per Item whether they belong to this Item,
elsewhere, or are left open by the text. The trap is a note another Item holds about this one:
"Referred to by 02.03.0090 – The programming of the panel is priced there; not again here" is written
from the other Item's view, so its "there" is this Item. Read the wrong way round, the programming is
priced nowhere.

## Probes

| Probe | Item | Service the reversed note concerns |
| --- | --- | --- |
| `fire-alarm-panel` | Fire alarm control panel for about 60 devices | programming the panel |
| `distribution-board` | Sub-distribution board with 42 outgoing cables | terminating the cables |
| `circulation-pump` | Replacing a heating circulation pump DN 50 | draining and filling the circuit |

All Items are written for the benchmark. Each exists as `-de` and `-en`.

## Run it

```sh
bun bench --tracks consistency --samples 5 --models openai/gpt-6.1-terra,google/gemini-4-neon
```

The probes run only when asked for, and need at least 2 samples.

## Known limits

- Three Items and one kind of number; a small difference between two models means little.
- The model submits its hours as a number. In a chat, where it writes out a breakdown first, the same
  model can land elsewhere.

## Files

- `items.ts`: the Items with their notes and the place of each service.
- `index.ts`: the wordings and the task factory.
- `../src/consistency.ts`: the metrics and their tables.
