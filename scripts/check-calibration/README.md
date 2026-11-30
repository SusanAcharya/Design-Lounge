# Site check calibration

The site check (`/check`, `cf/check.js`, `mcp/src/analyze.mjs`) only calls something an AI giveaway when it is measurably more common on AI-built sites than on hand-designed ones. This folder is how that was measured, and how to measure it again before changing a rule.

`sites.json` lists 114 sites in groups:

- `good`, `plain` and `tailwind`: hand-designed. Product sites, studios and portfolios, plus 10 of Tailwind's own templates, because those are the look AI output copies.
- `ai-lovable`, `ai-v0` and `ai-bench`: AI-built. Lovable and v0 builds from their galleries, and the three benchmark pages Claude wrote without the Lounge (`public/built/bench/*-without`).
- `lounge` and `subject`: the Lounge's own builds and agents404, for reference only.

## Run it

```sh
node scripts/check-calibration/collect.mjs                    # about 10 minutes; writes data/ (gitignored)
node scripts/check-calibration/measure.mjs                    # rates and verdicts as the sites are served
node scripts/check-calibration/measure.mjs --custom-domains   # the same with builder host names hidden
```

`collect.mjs` opens every site in Playwright at 1280 × 800 and 390 × 844. For each site it saves:

- the HTML as served and as rendered
- the stylesheets
- the frame measurements
- axe results
- page errors
- robots.txt, sitemap.xml and llms.txt

`measure.mjs` runs the same `analyzePage` the browser runs. Sites that did not load (a bot wall, a 404) are skipped. It prints three things:

- the percent of AI-built and hand-designed sites that show each giveaway
- each group's verdicts
- which hand-designed sites were not called "few"

## The numbers from 2026-11-30

Measured with `--custom-domains`, so a builder could only be named from the page's own code:

| | builder | many | some | few |
| --- | --- | --- | --- | --- |
| AI-built (44) | 35 | 4 | 1 | 4 |
| Hand-designed (60) | 0 | 0 | 4 | 56 |

The four hand-designed sites in "some" were Cal.com, Duolingo, PostHog and Supabase, which use shadcn or render in the browser. The four AI-built pages that got "few" are the three plain HTML pages Claude wrote and one v0 build with no mark; nothing on them can be told apart from a hand-written page.

Re-measured on 2026-11-30 after two fixes from outside feedback: an empty shell now needs a nearly empty mount node (example.com, a short page with one script, was wrongly flagged), and the dash and made-up-number rules read sentences only, not navigation, links, tables or lists of names (Wikipedia's real article counts were flagged, and "1,000,000+" was read as "000,000+").

Most of the Lounge's house rules are more common on hand-designed sites than on AI-built ones, so they are suggestions on the check, never giveaways:

- gradients (62% of hand-designed sites, 23% of AI-built)
- any em dash (55% vs 11%)
- buzzwords (50% vs 9%)
- gradient text (27% vs 7%)

When the numbers change, update `CORPUS` and `RATES` in `mcp/src/analyze.mjs`, which the check shows to visitors.
