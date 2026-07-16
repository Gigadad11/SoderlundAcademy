# 🏫 SoderlundAcademy

A self-hosted homeschool curriculum tracker and testing platform for the Soderlund family. Built to run on `soderlund.home` and track each child's progress from birth through age 16.

## Philosophy

- **Start early, move fast.** Children begin learning shapes, colors, numbers, and letters well before kindergarten age.
- **Get ahead, then breathe.** Once the head start is established, shift to curiosity-driven learning at a relaxed pace.
- **Stay accountable.** Annual grade-equivalent testing ensures proficiency in all public school subject areas.

## Features

- 📚 **7 Curriculum Phases** — Birth → Age 16, with 200+ tracked skills
- 🎯 **Skill Assessment Tool** — Guided prompts for each skill (observation / verbal / written / project)
- 📊 **Annual Review System** — Grade-equivalent scoring with year-over-year comparison
- 🌳 **Skill Tree View** — Visual progress tracking per student per subject
- 📅 **Progress Timeline** — Milestone tracking from day one
- 🌙 **Dark Mode** — Because late-night lesson planning is real

## Curriculum Phases

| Phase | Age Range | Equivalent |
|-------|-----------|------------|
| Phase 0 | 0–3 | Early Foundations |
| Phase 1 | 3–5 | Pre-K Accelerated |
| Phase 2 | 4–6 | Kindergarten+ Mastery |
| Phase 3 | 6–9 | 1st–3rd Grade |
| Phase 4 | 9–12 | 4th–6th Grade |
| Phase 5 | 12–14 | 7th–9th Grade |
| Phase 6 | 14–16 | 10th–11th + AP Tracks |

## Setup

### Prerequisites
- Node.js 18+
- npm

### Install & Run

```bash
git clone https://github.com/Gigadad11/SoderlundAcademy.git
cd SoderlundAcademy
npm install
npm run build
npm start
```

App runs on port 3000 by default. Access at `http://soderlund.home:3000`.

### Run as a systemd service

```bash
sudo cp soderlund-academy.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable soderlund-academy
sudo systemctl start soderlund-academy
```

### Development

```bash
npm run dev
```

## Data Storage

All data is stored in a local SQLite database at `./soderlund-academy.db`. No cloud, no external dependencies. Back it up with the rest of the Pi.

## Tech Stack

- [Next.js 16](https://nextjs.org/) — App Router, Server Actions
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) (base-ui)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
