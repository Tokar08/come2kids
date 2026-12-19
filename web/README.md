# Come2Kids Web

React + Vite + TypeScript, styling with Tailwind CSS, unit tests with Jest.

## Requirements

Node.js 22+ and npm.

## Setup

    npm install
    cp .env.example .env.local
    npm run dev

Dev server: http://localhost:5173. Requests to `/api` and `/up` are proxied to the
Rails API (default http://localhost:3000), so no CORS setup is needed locally.

## Scripts

| Command                 | Purpose                              |
| ----------------------- | ------------------------------------ |
| `npm run dev`           | dev server                           |
| `npm run build`         | type-check + production build        |
| `npm run preview`       | serve the built bundle               |
| `npm run lint`          | ESLint                               |
| `npm run format`        | Prettier (write)                     |
| `npm run format:check`  | Prettier (check)                     |
| `npm run typecheck`     | TypeScript without emit              |
| `npm test`              | Jest                                 |
| `npm run test:watch`    | Jest in watch mode                   |
| `npm run test:coverage` | Jest with coverage                   |
| `npm run check`         | format + lint + format check + tests |
| `npm run lint:css`      | Stylelint (CSS)                      |
| `npm run lint:css:fix`  | Stylelint with autofix               |

## Structure

    src/
      components/  reusable UI
      pages/       page-level components
      services/    API access
      types/       shared TypeScript types
      utils/       pure helpers
      config/      runtime configuration (env)
      test/        unit tests

- Imports use the `@/` alias for `src/` (vite.config.ts, tsconfig.app.json, jest.config.cjs).
- File and folder names inside `src/` must be kebab-case (enforced by
  `eslint-plugin-check-file`). Component identifiers stay PascalCase — the rule
  checks file names only.

## API client

`src/services/api-client.ts` exports the axios instance `apiClient` and the typed
`apiRequest<T>` helper. The request interceptor adds `Authorization: Bearer <token>`
from `localStorage` (`access_token`) when a token is present; public calls go without
the header. The response interceptor converts failures into `ApiRequestError` (status,
backend `code` and `details`); on 401 it clears the token and redirects to `/login`.
`baseURL` comes from `config/env.ts`.

## Environment variables

Only variables prefixed with `VITE_` reach the browser; they are injected at build
time through Vite `define` (see `__API_BASE_URL__`). `.env.example` is committed,
`.env.local` is gitignored. Never put secrets in `VITE_*` variables — they are public.

## Tests

Jest + ts-jest + jsdom + Testing Library. `jest.setup.ts` provides the injected
`__API_BASE_URL__` global and jest-dom matchers.

## Git Hooks & Commit Convention (`web/`)

Frontend hooks are managed with Husky and installed automatically when running `npm install` inside `web/`. Both hooks run **only** for commits that modify files under `web/` and do not affect backend (`api/`) commits:

- **`pre-commit`** (`lint-staged`): runs ESLint, Stylelint, and Prettier on staged files in `web/`.
- **`commit-msg`** (`commitlint`): enforces [Conventional Commits](https://www.conventionalcommits.org/) (`@commitlint/config-conventional`):
  - Format: `<type>(<optional-scope>): <lowercase subject>` (max 100 characters, no trailing period)
  - Allowed types: `feat`, `fix`, `chore`, `ci`, `refactor`, `test`, `docs`, `style`, `perf`, `build`, `revert`
  - Example: `feat(web): add footer`, `fix(select): set empty defaultValue for placeholder`
