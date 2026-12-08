# Dependency & Toolchain Version Report (TASK 003)

**Project:** Vietnamese4all (IVS Academy)  
**Date:** 2026-11-30

---

## 1. Pinned Root Toolchain & Dependencies (`package.json` + `pnpm-lock.yaml`)

| Tool / Package | Pinned Version | Role | Notes |
| :--- | :---: | :--- | :--- |
| Node.js (`.nvmrc` & `engines`) | `22.16.0` (`>=22.0.0 <23.0.0`) | Runtime baseline (`F-11`) | Available via `nvm`; system default shell is still `v24.14.0` (triggers pnpm engine warning until `nvm use 22.16.0` is run in an elevated shell). |
| `pnpm` (`packageManager`) | `10.28.1` | Monorepo manager | Deterministic lockfile (`pnpm-lock.yaml`) generated. |
| `typescript` | `5.8.3` | Compiler & typecheck | Strict mode across all packages. |
| `zod` | `3.24.4` | Runtime schema validation | Pinned identically across `@v4a/schemas`, `@v4a/api-contracts`, `@v4a/ai-contracts`. |
| `vitest` | `3.1.4` | Unit test runner | `esbuild` build script approved via `onlyBuiltDependencies`. |
| `eslint` / `@eslint/js` / `typescript-eslint` | `9.27.0` / `9.27.0` / `8.32.1` | Linting & boundary enforcement | Blocks React/Next/RN/Expo and Node built-in imports in `packages/*`. |
| `prettier` | `3.5.3` | Formatting | Pinned devDependency. |
| `supabase` | `2.22.12` | Local Supabase CLI | Pinned in `package.json` + `onlyBuiltDependencies: [esbuild, supabase]`; rebuild needed once Docker is started for Track B. |

## 2. Acyclic Package Dependency Graph (Verified)
`@v4a/config` ← `@v4a/shared-types` ← (`@v4a/constants`, `@v4a/utils`, `@v4a/api-contracts`, `@v4a/ai-contracts`) ← `@v4a/schemas` ← `@v4a/content-engine`. **Zero circular dependencies.**
