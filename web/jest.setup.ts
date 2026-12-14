import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'util'

Object.assign(globalThis, { TextEncoder, TextDecoder })

;(globalThis as Record<string, unknown>).__API_BASE_URL__ = ''
