# محاكي ما قبل القرار | Pre-Decision Reality Simulator

**Developed by Anubisland** · Live: https://decision.elwazir.org/

A production-ready, bilingual (**Arabic RTL default** & **English LTR**) Progressive Web App (PWA) designed to protect users from costly regrets by simulating real-world risks, uncovering hidden blind spots, and generating sharp interrogation questions **before** signing contracts, paying money, or making life-changing commitments.

---

## Key Features

- **Quick-Start Decision Hub:** Hero input with text + **Web Speech API voice-to-text** (Arabic & English), Country/Jurisdiction selector (Egypt, Saudi Arabia, UAE, USA, UK, General), and **8 specialized decision categories** with tailored prompts and sample scenarios.
- **Rapid Context Scanner (60 Seconds):** 3–4 tailored multiple-choice diagnostic questions per category that calibrate the Risk Score.
- **The Reality Dashboard (4 Soft-Pastel Cards):**
  1. **Risk Score & Reality Meter** (0–100% visual gauge + 2-sentence executive verdict + local jurisdiction notes)
  2. **The 5 Black Holes** (realistic worst-case scenarios & hidden costs)
  3. **The Interrogation Checklist** (5 sharp questions with **Green Flag** and **Red Flag** answers)
  4. **The Smart Alternative** (practical negotiation tweaks & safety clauses)
- **Live Negotiation / Consultation Co-Pilot (مرافق ما بعد اللقاء):** Paste or dictate the other party's actual replies after a meeting to detect evasion, pressure tactics, or refusal to document, dynamically updating your Risk Score.
- **Decision Archive & Side-by-Side Comparison:** Saves simulations privately in `localStorage` and lets users compare any two options head-to-head.
- **Privacy-Safe Shareable Risk Card:** Export a clean summary card (omitting personal details) as a **PNG image**, **PDF / Print**, or copied text.
- **Installable PWA:** Works offline and installs cleanly on Mobile Home Screens and Desktop (Windows/macOS/Android/iOS) with custom app icons.

---

## Custom Icons Included (`public/icons/`)

Both custom designs have been separated, trimmed with transparent rounded corners, and exported in all required sizes:

| File | Usage |
| --- | --- |
| `public/icons/header-logo.png` & `header-logo-sm.png` | Wide banner logo displayed in the app Header |
| `public/icons/app-icon-512.png` & `app-icon-192.png` | External PWA app icon (Home Screen / Desktop) |
| `public/icons/app-icon-maskable-512.png` | Android adaptive maskable icon |
| `public/icons/apple-touch-icon.png` | iOS Home Screen icon (180×180) |
| `public/icons/favicon-64.png` & `favicon-32.png` | Browser tab favicons |

---

## Local Setup & Running

### Prerequisites
- Node.js 18+ (tested on Node 22)

### 1. Install dependencies
```bash
npm ci
```

### 2. Run in development mode
```bash
npm run dev
```

### 3. Build for production
```bash
npm test
npm run build
npm run preview
```

---

## Connecting a Live AI API (Optional)

The app works **immediately out-of-the-box** using its built-in bilingual reality engine (`src/services/simulatorEngine.js`).

To connect a live LLM (Gemini or Claude via proxy):

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Point `VITE_AI_PROXY_URL` to your secure backend/Cloudflare Worker proxy, which holds the API key server-side. **Never put an API key in a `VITE_` variable**: Vite bundles every `VITE_` value into the public JavaScript.
     ```env
     VITE_AI_PROVIDER=claude
     VITE_AI_PROXY_URL=https://your-proxy.example.com/api/simulate
     ```

---

## Deploying to GitHub Pages (Anubisland)

This repository includes a ready-to-use GitHub Actions workflow at `.github/workflows/deploy.yml` and relative asset paths (`base: './'` in `vite.config.js`).

1. Initialize Git (if not already) and push to your **Anubisland** GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial release: Pre-Decision Reality Simulator by Anubisland"
   git branch -M main
   git remote add origin https://github.com/Anubisland/<your-repo-name>.git
   git push -u origin main
   ```
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Every push to `main` automatically builds and publishes your PWA to GitHub Pages!

---

## Project Structure

```text
├── .github/workflows/deploy.yml   # Automated GitHub Pages deployment
├── public/
│   ├── icons/                     # Separated header banner & multi-size PWA icons
│   ├── manifest.json              # PWA manifest (AR/RTL + installable icons)
│   └── sw.js                      # Offline caching service worker
├── src/
│   ├── components/
│   │   ├── Header.jsx             # Custom header banner, AR/EN toggle, PWA install
│   │   ├── CategoryGrid.jsx       # 8 pastel category cards
│   │   ├── ContextScanner.jsx     # 60-second diagnostic questions
│   │   ├── RealityDashboard.jsx   # 4 pastel reality cards + gauge + tabs
│   │   ├── NegotiationCopilot.jsx # Post-meeting voice/text answer analyzer
│   │   ├── ShareableRiskCard.jsx  # Privacy-safe PNG/PDF export card
│   │   └── DecisionCompare.jsx    # Local archive & side-by-side comparison
│   ├── data/
│   │   ├── translations.js        # Bilingual UI copy & jurisdictions
│   │   ├── categories.js          # 8 categories & diagnostic questions
│   │   └── simulationTemplates.js # Rich bilingual domain simulations
│   ├── hooks/
│   │   └── useVoiceInput.js       # Web Speech API hook (AR & EN)
│   ├── services/
│   │   └── simulatorEngine.js     # AI integration + built-in reality engine
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Hosting

Primary URL: https://decision.elwazir.org (self-hosted static site behind Cloudflare). Deploy with `scripts/deploy_elwazir.sh` (builds, then rsyncs `dist/` over Cloudflare Access SSH). GitHub Pages deploy is unchanged.
