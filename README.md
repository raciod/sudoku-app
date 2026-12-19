# Sudoku Web App (Angular + TypeScript + Node.js)

A collaborative web-based Sudoku application built with **Angular**, **TypeScript**, and **Node.js** serverless API routes (`/api`), structured for team development and deployment on **Vercel**.

---

## Tech Stack & Hosting

- **Frontend:** Angular (TypeScript, standalone components, Angular Router, CSS)
- **Backend / API:** Node.js / TypeScript functions under `api/` (configured via `vercel.json`)
- **Hosting:** Vercel (static SPA build + `/api/*` routes + PR preview deployments)

---

## Project Structure & Code Organization

```text
sudoku-app/
├── api/
│   └── health.ts
├── src/
│   └── app/
│       ├── core/
│       │   ├── models/
│       │   │   └── sudoku.models.ts
│       │   └── services/
│       │       ├── sudoku-generator.service.ts
│       │       ├── sudoku-engine.service.ts
│       │       └── storage.service.ts
│       └── features/
│           ├── home/
│           │   └── home-menu.component.ts
│           ├── game/
│           │   └── game-board.component.ts
│           ├── load-game/
│           │   └── load-game.component.ts
│           └── stats/
│               └── stats-dashboard.component.ts
├── CONTRIBUTING.md
├── README.md
└── vercel.json
```

## Development

This project is built with Angular.
