# Kill Switch

Kill Switch makes a young founder decide, before building, what result would make them stop. Then it compares what they build (effort) with what the market says (proof) and gives an honest verdict: **KEEP GOING**, **PIVOT** or **KILL**, with the reasons.

## The problem and who it is for

Challenge E1, "Strategy by enthusiasm". Gen Z founders can build a product in a weekend with AI tools. But they plan from what they like, not from what the market says, and they keep going even when the signals say no.

Kill Switch is for young first time founders (students or early career, 18 to 26) who build a product with AI tools on evenings and weekends.

Quote: [we will add a quote from a young working person]

Fact: [we will add a fact with a source]

## The course models inside the app

| Model | What it does in the app | Where you see it |
|---|---|---|
| **Rumelt**, good vs bad strategy | Setup forces a diagnosis, a guiding policy and 3 coherent actions. A plan that is only a goal ("grow", "make money") is rejected with "This is a wish, not a strategy". | Setup step 2. Build logs link to the 3 actions. The coach can swap a new step into the actions. |
| **Mintzberg**, deliberate vs emergent strategy | Compares the planned actions with where the hours really went. Unlinked work is "Emergent"; actions with 0 hours are "Planned but never done". | Insights: Plan vs Reality ("63 percent of your hours went to work you never planned"). |
| **Porter's Five Forces and PESTEL** | Every market signal is tagged with one of 11 forces or factors. The force map colours each by its balance. | Log market signal (tag grid), Insights: Force map. |
| **Rogers**, diffusion of innovations | Signals from people are tagged by adopter group. From week 3 the verdict asks for a yes from an innovator or early adopter. | Log market signal (adopter group), the verdict reasons, Insights: Adoption. |

Every place a model is used has a small theory pill with an "i" button that explains it.

## Features

- Landing page with a live preview of the real product on the example founder.
- Step by step setup with a strategy check and at least 2 kill criteria.
- Dashboard: verdict card with 3 reasons, Passion vs Proof (passion, effort and proof bars, and the effort vs proof gap week by week), kill criteria with status (tap to update), latest logs.
- Log build work and market signals, weekly check-in with 4 fixed questions (an empty "who did you talk to" logs a negative signal).
- AI coach: a blunt but fair investor that reads your logs. Connected to Google Gemini; if Gemini does not answer it uses Pollinations, then a rule based answer, so it always works.
- Locked kill criteria: moving a target or deadline needs a typed reason, and the dashboard shows how many times criteria changed.
- Insights: Plan vs Reality, Force map, Adoption strip.
- Connect to Claude through MCP, with export and import of `killswitch.json` and a "what changed" check before saving.
- Export, import, reset and load example in Settings. All data stays in your browser (localStorage). No account, no database.

The verdict rules are in [`src/lib/verdict.ts`](src/lib/verdict.ts), every rule commented. `npm run check:example` proves the example founder gets KILL with 3 reasons.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:4321. `npm run build` type checks and builds.

## AI coach: Gemini connection

The coach is connected to Google Gemini (`gemini-3.8-flash`) through the `/api/coach` server route. The key is read only from the `GEMINI_API_KEY` environment variable on the server (set it in Vercel, see below). It is never in the repo, never sent to the browser and never logged.

Status, checked on 7 December 2026: the team's Google AI Studio key is valid, but Google answers coach requests with 403 *"The Gemini API free tier is not available for this project"* (it asks for billing, which this project does not use). While that holds, and whenever no key is set, coach answers come from the next step, Pollinations (also an AI model, free, no key), and if that is down, from the rule based coach. The user always gets an answer.

## Environment variables

Names only, never commit values. Copy `.env.example` to `.env` for local use.

- `GEMINI_API_KEY`: Google AI Studio API key. Optional: without it the coach uses Pollinations or rules.
- `GEMINI_MODEL`: optional, defaults to `gemini-3.8-flash`. See the [Gemini models page](https://ai.google.dev/gemini-api/docs/models).

## Deploy on Vercel

1. Push this repo to a public GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository. Framework preset: **Astro** (detected). Keep the default build command (`npm run build`) and output settings.
3. In **Settings → Environment Variables**, add `GEMINI_API_KEY` and `GEMINI_MODEL` for Production and Preview, then redeploy.
4. Pages are static; only `/api/coach` runs as a serverless function.

## Deploy on Hostinger (or any Node host)

Outside Vercel the build makes a standalone Node server (`@astrojs/node`), started by `server.mjs`. It also copies the site files to the top of `dist/`, so a host that only publishes `dist/` as static files shows the full site too. In that static mode there is no `/api/coach` route, so the coach gives its rule based answer; run it as a Node app to get AI answers.

- Build command: `npm run build`
- Start command: `npm start` (entry file: `server.mjs`)
- Node 22 or newer. The host's `PORT` is used; `HOST` defaults to `0.0.0.0`.
- Environment variables: the same two as above, both optional.

## Use with Claude

Kill Switch has an MCP server (`mcp/server.ts`). It reads and writes one JSON file in exactly the app's format and uses the same verdict code as the app. It is bundled into one file that the site serves, so nobody needs to clone this repo.

1. In the app, open **Claude → Export for Claude**. This saves `killswitch.json` (keep it in Downloads).
2. Add Kill Switch to Claude.

   **Claude Desktop:** in the app, press **Download killswitch.mcpb** (or get [`public/killswitch.mcpb`](public/killswitch.mcpb)), double-click it, pick your `killswitch.json` when Claude asks, and press Install. Claude Desktop runs it with its own Node, nothing else to install.

   **Claude Code** (Node 20+):

   ```bash
   curl -fsSL https://<your-site>/killswitch-mcp.mjs -o ~/killswitch-mcp.mjs
   ```

   ```bash
   claude mcp add killswitch -e KILLSWITCH_FILE=$HOME/Downloads/killswitch.json -- node ~/killswitch-mcp.mjs
   ```

   The Connect page in the app shows these lines with the site address filled in.

3. Ask Claude:
   - "What is my Kill Switch verdict and why?"
   - "Log that 4 of 10 people I interviewed today said no, they were early majority"
   - "Should I kill this idea? Use the course models."
4. Back in the app, **Claude → Import from Claude**, check what changed, and save.

Tools: `get_status`, `get_logs`, `add_build_log`, `add_market_signal`, `update_criterion`, `run_checkin`, `explain_model`. Resource: `killswitch://status`. Prompt: `kill_or_continue`. Writes are atomic and the server never deletes data.

For developers: `npm run build:mcp` rebuilds `public/killswitch-mcp.mjs` and `public/killswitch.mcpb` from the source; `npm run test:mcp` tests the source and `npm run test:mcp-bundle` tests the bundled file. From a clone you can also run the source directly: `npx tsx mcp/server.ts` with `KILLSWITCH_FILE` set.

## Data

All data in this demo is fake example data. The example founder (StudyBuddy) is made up. No real companies, no real people, no personal data.

## Team

Team TS-LKD, ISM
