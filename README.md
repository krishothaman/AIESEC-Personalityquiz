# Four of a Kind — An AIESEC Dinner

**Four of a Kind** is the website for an AIESEC dinner where 36 young adults (18+) who don't know each other sit down at tables of 4. Guests register, answer an optional short personality questionnaire, pick three interests, and on the night open the site to see their table and its conversation starters.

- **Live site:** https://aiesec-personalityquiz.vercel.app
- **Backend health check:** https://aiesec-personalityquiz.onrender.com/api/health

> This is a **friendship, networking and cultural exchange** event, not a dating app. The personality "archetypes" are playful conversation starters, never psychological diagnoses.

---

## 1. What a guest does

1. **Signs up** with email and password, then **registers**: name, display name, conversation languages, the 18+ and Code of Conduct checkboxes, optional sharing consents, and optionally the emails of friends they're coming with.
2. **Answers 12 short statements** (optional) about how they are in general, then **social preferences** (lighthearted or deep talk, pace, goals) and **three interests** (Music, Travel, Books…).
3. **Gets a profile card**: their conversation strengths and one of 8 playful archetypes. They can hide or change the archetype, and download the card as an image.
4. **Gets seated** at a table of 4 by the organisers before the event.
5. **On the night**, checks in at the welcome desk, opens the dashboard and taps **Show My Table** to see their table number, tablemates and conversation starters. Afterwards they can opt in to share contacts (only shared when both people opt in) and leave feedback.

Organisers use `/admin` to see registrations, check guests in, add do-not-seat-together rules, generate and publish the tables, print table cards, and read feedback.

---

## 2. How seating works (explained simply)

### A. The personality questionnaire (Mini-IPIP)
Guests who agree to personality profiling answer **12 statements** on a 1–5 scale (`1 = Very inaccurate` to `5 = Very accurate`). They come from the public-domain **Mini-IPIP** (Donnellan et al., 2006) and measure **3 traits**, 4 statements each:
- **Extraversion (E):** social energy, comfort starting conversations.
- **Agreeableness (A):** warmth, interest in others.
- **Intellect / Imagination (O):** curiosity and creativity.

Some statements are worded the other way round (*"Don't talk a lot"*). For those (`Q4, Q5, Q6, Q9, Q10, Q11, Q12`) the score is flipped:
```text
Reverse score = 6 - original answer
```
Each trait (1 to 5) becomes a percentage for the charts:
```text
Normalised score = ((trait score - 1) / 4) × 100
```
Fixed `if/else` rules (no AI, no randomness) then pick one of 8 archetypes: *The Social Butterfly, The Deep Thinker, The Explorer, The Empath, The Observer, The Connector, The Adventurer* or *The Chameleon*.

### B. How well two guests fit (`0` to `100`)
For every two guests the backend adds up four scores:

1. **Shared interests (35%)** — `shared interests / 3`
2. **Conversation preferences (30%)** — depth, pace, who starts talking, and openness to different energy levels.
3. **Personality similarity (20%)** — `1 - ((|E1 - E2| + |A1 - A2| + |O1 - O2|) / 12)`
4. **Meeting goals (15%)** — `1` if both have the same main goal, else `0`.

Guests who skipped the questionnaire still take part: the 20% personality part is dropped and the other three are scaled up to fill 100%. A shared "topic I could talk about for hours" adds a small bonus (up to 10 points).

### C. Building the tables (`backend/app/services/seating.py`)
There is **one round, "Dinner Tables"**, with tables of 4, and guests keep their seat all evening.

1. **Hard rules, never broken.** Two guests never share a table if they share no conversation language, an organiser added a do-not-seat-together rule, or they registered as friends coming together. A guest who can't be seated without breaking a rule is left unseated and named in a warning, so an organiser can seat them by hand. Lock and publish refuse any table that breaks a rule (for example a rule added after the tables were made).
2. **Table sizes.** Guests are split as evenly as possible and no table ever has 1 or 2 people: 36 guests → 9 tables of 4; 37 → one table of 5; 34 → two tables of 3. Other capacities from 3 to 8 work the same way.
3. **Talkers spread out.** "Talkative" means extraversion of at least 3.5 out of 5, or, for guests who skipped the questionnaire, choosing "I usually start conversations". Talkative guests are dealt across tables first, so every table gets at least one when there are enough, and no table is all talkers.
4. **Improve.** The engine swaps guests between tables until no swap raises the total score. It runs in under a second.
5. **Seat before arrival.** Tables can be made before check-in so cards can be printed in advance, but a guest only sees their tablemates in the app after checking in. Set `SEATING_REQUIRES_CHECK_IN=true` to only seat checked-in guests.

On 36 synthetic guests (10 runs), the worst table scored 49–59, and every table had a talkative guest except in the one run with only 7 talkers for 9 tables.

---

## 3. Look and feel

The site uses one visual style, shared by every page:

- **Background:** a fixed photo of a dusky wildflower meadow (`frontend/public/img/meadow.jpg`, plus a smaller `meadow-sm.jpg` for phones), darkened in CSS so it reads gloomy. On first load it starts blurred and sharpens, like fog lifting. Photo from [Unsplash](https://unsplash.com/photos/purple-loosestrife-and-wildflowers-4IqTki_q8KI) (free Unsplash licence), credited in the footer.
- **Pages:** pale paper panels with thin lines and small "+" marks at the corners, laid over the photo. The landing page and the dashboard's **Show My Table** panel open "windows" onto the meadow.
- **Type:** Geist for text and headings, Geist Mono for buttons and small labels. Both are self-hosted in `frontend/public/fonts/`, so no Google Fonts request.
- **Colours** (in `frontend/tailwind.config.ts`): `ink` (near-black), `paper`, `mist`, `line`, `bloom` (the dusty pink of the flowers) and `moss` (green).
- **Buttons:** `btn-primary` (solid black) and `btn-ghost` (four corner brackets), defined in `frontend/src/index.css`.
- **Logo:** four petals in a black square, one for each person at a table (`frontend/src/components/brand/Brand.tsx`, also `frontend/public/favicon.svg`).

To swap the photo, replace the two files in `frontend/public/img/` with the same names (about 2400 px and 1100 px wide).

---

## 4. Tech stack & folder map

- **Frontend (`frontend/`):** React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide icons, Recharts
- **Backend (`backend/`):** Python FastAPI, Pydantic, NetworkX, Pandas, PyJWT, SlowAPI
- **Database & login (`supabase/`):** Supabase Postgres (with Row Level Security) and Supabase Auth

```text
AIESEC/
├── README.md                    # You are here
├── supabase/
│   ├── migrations/              # SQL files 001–006, run in order
│   └── seed_synthetic_60.py     # Makes 60 fake guests for testing
├── backend/
│   ├── app/                     # FastAPI server, scoring, seating, CSV exports
│   ├── tests/                   # Backend tests (pytest)
│   ├── render.yaml              # Render deploy settings
│   └── .env.example             # Template for backend settings
└── frontend/
    ├── src/components/brand/    # Logo, corner marks, meadow background
    ├── src/pages/               # Guest pages and organiser (admin) pages
    ├── public/img, public/fonts # Meadow photo and fonts
    ├── tests/e2e/               # Browser tests (Playwright)
    └── .env.example             # Template for frontend settings
```

The event's internal ID (slug) is still `beyond-the-bio`, the project's old name. The backend finds the event by it (`DEFAULT_EVENT_SLUG`), so leave it as is.

---

## 5. Run it on your laptop (no cloud account needed)

You need **Python 3.11+** ([python.org](https://www.python.org/downloads/); on Windows tick **"Add Python to PATH"**) and **Node.js 20+** ([nodejs.org](https://nodejs.org/)).

**1. Backend packages.** In `backend/`:
```bash
pip install -r requirements-dev.txt
```

**2. Backend settings.** Copy `backend/.env.example` to `backend/.env` (`Copy-Item .env.example .env` on Windows, `cp .env.example .env` on Mac/Linux) and set:
```env
APP_ENV=development
DATABASE_BACKEND=sqlite
SQLITE_PATH=./local_dev.sqlite3
SUPABASE_JWT_SECRET=local-dev-secret-key-please-change-me-12345
ALLOWED_ORIGINS=http://localhost:5173
RAW_RESPONSE_RETENTION_DAYS=30
```

**3. Fake guests (optional).** From the `AIESEC/` folder:
```bash
python supabase/seed_synthetic_60.py --sqlite backend/local_dev.sqlite3
```

**4. Start the backend.** In `backend/`:
```bash
python -m uvicorn app.main:app --reload --port 8000
```
http://localhost:8000/api/health should show `{"status":"ok", ...}`. Keep this window open.

**5. Start the frontend.** In a second window, in `frontend/`: run `npm install`, copy `.env.example` to `.env`, set
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_DEV_LOCAL_AUTH=true
```
then run `npm run dev` and open **http://localhost:5173**. The sign-in page shows **Quick Participant Sign-in** and **Organiser Sign-in** buttons that only exist in this local mode.

---

## 6. Put it online (Supabase + Render + Vercel)

### 1. Supabase (database and login)
1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run the files in `supabase/migrations/` **in order**:
   1. `001_initial_schema.sql`
   2. `002_rls_policies.sql`
   3. `003_seed_reference_data.sql`
   4. `004_fixed_dinner_tables.sql` (one "Dinner Tables" round; guests can only change their record through the backend)
   5. `005_service_role_grants.sql` (without it, new projects give "permission denied for table events")
   6. `006_rename_four_of_a_kind.sql` (names the event Four of a Kind)
3. From **Project Settings**, copy the **Project URL**, the **anon public** key (frontend), the **service_role** key (backend only, never share it) and the **legacy JWT secret** (backend).
4. In **Authentication → URL Configuration**, set **Site URL** to your Vercel address and add redirect URLs `https://your-app.vercel.app/**` and `http://localhost:5173/**`.
5. In **Authentication → Sign In / Providers → Email**, turn **Confirm email** off. Supabase's built-in email sender only manages a couple of emails an hour, so guests should use **Create account** (email and password), not **Magic link**.

### 2. Make yourself an organiser
Sign up once on the website, then run this in the Supabase SQL Editor:
```sql
INSERT INTO public.user_roles (user_id, role)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'organiser@yourdomain.org' LIMIT 1),
  'organiser'
)
ON CONFLICT (user_id) DO UPDATE SET role = 'organiser';
```
The **Organiser** link then appears in the menu. Organisers don't need to fill in the guest registration unless they're also sitting at a table.

### 3. Backend on Render
1. Create a **Web Service** from the repo (Render must be able to see the GitHub repo, so use a repo you own or fork it). `backend/render.yaml` has the settings: root directory `backend`, build `pip install -r requirements.txt`, health check `/api/health`.
2. The start command must include `--forwarded-allow-ips="*"` (it's in `render.yaml`). Without it, the rate limiter sees every guest as the same visitor behind Render's proxy.
3. Environment variables: `APP_ENV=production`, `DATABASE_BACKEND=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWT_SECRET`, `ALLOWED_ORIGINS=https://your-app.vercel.app,http://localhost:5173`.
4. The free plan **falls asleep** after about 15 minutes idle, and the first visit then waits 20–50 seconds. Until it wakes, the landing page shows placeholder date and venue text. Open the site a few minutes before you share it or before guests arrive, or upgrade for the event month.

### 4. Frontend on Vercel
1. Import the repo, set **Root Directory** to `frontend`, and set the production branch to the branch you deploy.
2. Add these as normal variables (not "Sensitive": Vercel blocks sensitive `VITE_` variables, because they end up in the browser anyway):
   - `VITE_API_BASE_URL=https://your-backend.onrender.com`
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_DEV_LOCAL_AUTH=false`
3. `VITE_` values are baked in when the site is built, so **redeploy after changing them**. `frontend/vercel.json` already handles page links.

Pushing to the deployed branch redeploys both Render and Vercel automatically.

---

## 7. Tests

**Backend (48 tests).** From `AIESEC/`:
```bash
python -m pytest backend/tests -q
```
They cover the questionnaire scoring, fit scores, table sizes and talker spreading, hard rules, companions, organiser-only access, CSV injection protection and the 30-day data purge.

**Frontend type check and unit tests.** In `frontend/`:
```bash
npx tsc -b
npx vitest run src
```
Use `vitest run src`: plain `npm test` also picks up the Playwright file and reports it as a failed suite.

**Full guest night in a real browser (Playwright).** Start the local backend and frontend first (section 5, with `VITE_DEV_LOCAL_AUTH=true`), then in `frontend/`:
```bash
npx playwright install chromium
npx playwright test
```
This walks one guest from the landing page through registration, the questionnaire, the profile card, check-in, **Show My Table**, contact opt-in, a help request, feedback and data deletion, on a desktop and a phone screen.

---

## 8. Event-day checklist for organisers

1. **Before the day:** in **Overview & Config**, fill in the real date, venue and address (the landing page shows them). In **Matching Control**, check the weights add up to 100%, click **Preview Matches**, then **Generate Matches**, then **Lock Matches** and **Publish to Participants**. Print table cards from **Print Cards & Tables**.
2. **An hour before:** open the site once so the Render server is awake.
3. **At the welcome desk:** ask for each guest's `AIE###` code and click **Check In** in **Participants & Exclusions**. Checked-in guests can then tap **Show My Table**.
4. **During dinner:** guests can send a private **Ask for Help or a Different Table** request, which shows on the overview page. A guest the engine couldn't seat appears in a warning; use **Approve Group of 3** or seat them by hand.
5. **After the event:** read feedback in **Feedback & Audit**. After 30 days, click **Purge Expired Raw Responses** to delete the raw questionnaire answers.
