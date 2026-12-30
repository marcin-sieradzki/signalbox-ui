# The before-and-after test

A coding agent builds the same three screens with and without the agent kit. Code scores what it made. No model takes part in the scoring.

| Group        | What the agent gets                                                          |
| ------------ | ---------------------------------------------------------------------------- |
| `components` | The components, without their rules                                          |
| `kit`        | The components, their rules, the skill, the Misuse check and the MCP server  |
| `strict`     | The same as `kit`, with Strict mode on                                       |

Everything else is the same: the app it starts from (`template`), the brief (`screens/<name>/brief.md` and `screens/shared.md`), the model, its effort and what it may run. It gets none of the owner's own settings, plugins, skills or memory.

## Scores

Two questions are kept apart, because a bad result means something else for each.

**Did the agent open the kit?** Read from the transcript: whether and when it opened the skill, which rules it read, and how often it used the MCP server and the Misuse check. If not, the words that point to the skill are at fault.

**Did it follow the rules?** Read from the finished app:

- **It builds:** types and the build pass.
- **Misuse:** what `signalbox-ui check` finds. What Strict mode finds on top is counted apart, for every group.
- **Accessibility:** what axe finds at 1280 px, in light and in dark.
- **Tasks:** whether an agent can do its part through UI SDK's bridge, is refused what only a person may do, and a person can do that. They are in `screens/<name>/tasks.ts`.

The `kit` groups are told to pass the Misuse check, so that score says whether they did, not that the kit made them better. The tasks and the accessibility score are the ones to compare.

The skill shows an approval built wrong and right, with another agent and other words than the `release` screen here. That is part of the kit, and it brings the `kit` groups closer to that screen than to the other two.

## The trial

`results/trial` holds one run for each group on the `members` screen, made to test the test. It isn't part of the results: the kit, the brief and the runner changed after it. All three apps did every task. Each hid buttons of its table on a phone, which is why Table now has the rule `table/fits-phone`. One of the owner's plugins was loaded, and what was counted as opened included calls that were refused.

## Run it

```sh
npm run test:evals                                        # tests the scoring on good and bad apps, starts no agent
node evals/run.ts --screens members --repeats 1           # one run for each group
node evals/run.ts                                         # all 27, leaving those already done
```

`run.ts` uses Claude Code with the account that is signed in. Add `--dry` to see what would run. Each result in `results/<model>` holds the prompt, the code, pictures and the scores. A run that failed stays in.
