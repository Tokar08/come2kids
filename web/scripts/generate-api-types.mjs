#!/usr/bin/env node
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync, renameSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, '..')
const SWAGGER_PATH = resolve(ROOT, '../api/swagger/v1/swagger.yaml')
const OUT_DIR = resolve(ROOT, 'src/api/generated')
const OUT_FILE = resolve(OUT_DIR, 'schema.ts')
const TEMP_FILE = resolve(OUT_DIR, 'schema.ts.tmp')

const STUB = `
export interface paths {}
export interface webhooks {}
export interface components {
  schemas: {};
  responses: {};
  parameters: {};
  requestBodies: {};
}
export interface operations {}
`

mkdirSync(OUT_DIR, { recursive: true })

if (!existsSync(SWAGGER_PATH)) {
  if (!existsSync(OUT_FILE)) {
    console.warn(`[api:types] Swagger not found at ${SWAGGER_PATH}. Writing stub.`)
    writeFileSync(OUT_FILE, STUB, 'utf8')
  } else {
    console.warn(`[api:types] Swagger not found. Keeping existing ${OUT_FILE}`)
  }
  process.exit(1)
}

try {
  execSync(`npx openapi-typescript "${SWAGGER_PATH}" -o "${TEMP_FILE}"`, {
    stdio: 'inherit',
    cwd: ROOT,
  })
  renameSync(TEMP_FILE, OUT_FILE)
  console.log(`[api:types] Generated ${OUT_FILE}`)
} catch (err) {
  console.error('[api:types] openapi-typescript failed. Keeping existing schema.ts')
  if (existsSync(TEMP_FILE)) rmSync(TEMP_FILE)
  process.exit(1)
}
