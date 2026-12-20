import { renderHook } from '@testing-library/react'

import { ToastProvider, useToast } from '@/components'

describe('useToast', () => {
  it('throws a helpful error outside ToastProvider', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useToast())).toThrow(
      'useToast must be used within a <ToastProvider>',
    )

    consoleError.mockRestore()
  })

  it('returns toast and dismiss inside ToastProvider', () => {
    const { result } = renderHook(() => useToast(), {
      wrapper: ({ children }) => <ToastProvider closeLabel="Закрити">{children}</ToastProvider>,
    })

    expect(result.current.toast).toEqual(expect.any(Function))
    expect(result.current.dismiss).toEqual(expect.any(Function))
  })
})
