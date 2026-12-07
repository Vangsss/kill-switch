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
- AI coach: a blunt but fair investor that reads your logs (Gemini, then Pollinations, then a rule based answer, so it always works).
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

## Environment variables

Names only, never commit values. Copy `.env.example` to `.env` for local use.

- `GEMINI_API_KEY`: Google AI Studio API key (free tier). Optional: without it the coach uses Pollinations or rules.
- `GEMINI_MODEL`: the current free Gemini Flash model id, see the [Gemini models page](https://ai.google.dev/gemini-api/docs/models).

## Deploy on Vercel

1. Push this repo to a public GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository. Framework preset: **Astro** (detected). Keep the default build command (`npm run build`) and output settings.
3. In **Settings → Environment Variables**, add `GEMINI_API_KEY` and `GEMINI_MODEL` for Production and Preview, then redeploy.
4. Pages are static; only `/api/coach` runs as a serverless function.

## Use with Claude

Kill Switch has an MCP server (`mcp/server.ts`, stdio). It reads and writes one JSON file in exactly the app's format and uses the same verdict code as the app.

1. In the app, open **Claude → Export for Claude** and save `killswitch.json`, for example in your home folder.
2. Clone this repo and run `npm install`.
3. Add the server.

   Claude Code:

   ```bash
   claude mcp add killswitch -e KILLSWITCH_FILE=/full/path/to/killswitch.json -- npx tsx /full/path/to/repo/mcp/server.ts
   ```

   Claude Desktop, in `claude_desktop_config.json`:

   ```json
   {
     "mcpServers": {
       "killswitch": {
         "command": "npx",
         "args": ["tsx", "/full/path/to/repo/mcp/server.ts"],
         "env": { "KILLSWITCH_FILE": "/full/path/to/killswitch.json" }
       }
     }
   }
   ```

4. Ask Claude:
   - "What is my Kill Switch verdict and why?"
   - "Log that 4 of 10 people I interviewed today said no, they were early majority"
   - "Should I kill this idea? Use the course models."
5. Back in the app, **Claude → Import from Claude**, check what changed, and save.

Tools: `get_status`, `get_logs`, `add_build_log`, `add_market_signal`, `update_criterion`, `run_checkin`, `explain_model`. Resource: `killswitch://status`. Prompt: `kill_or_continue`. Writes are atomic and the server never deletes data. `KILLSWITCH_FILE` defaults to `./killswitch.json`.

## Data

All data in this demo is fake example data. The example founder (StudyBuddy) is made up. No real companies, no real people, no personal data.

## Team

Team TS-LKD, ISM
