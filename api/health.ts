/**
 * OWNER: Zakaria (Person 5 — Save/Load, Stats Storage & Integration/QA)
 * Optional serverless endpoint for Vercel (`/api/health`).
 * Keep lightweight or expand only if the team adds cloud persistence.
 */
export default function handler(_req: unknown, res: { status: (code: number) => { json: (data: unknown) => void } }) {
  res.status(200).json({ status: 'ok', service: 'sudoku-api' });
}
