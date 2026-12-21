import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'util'

Object.assign(globalThis, { TextEncoder, TextDecoder })

;(globalThis as Record<string, unknown>).__API_BASE_URL__ = ''

beforeAll(() => {
  Element.prototype.getClientRects = function () {
    return [
      {
        width: 100,
        height: 100,
        top: 0,
        left: 0,
        bottom: 100,
        right: 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      },
    ] as unknown as DOMRectList
  }
})
