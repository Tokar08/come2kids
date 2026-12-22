import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useCategories } from '@/api/categories/use-categories'
import { apiRequest } from '@/services/api-client'

jest.mock('@/services/api-client', () => ({
  apiRequest: jest.fn(),
}))

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
}

describe('useCategories', () => {
  const mockCategories = [
    { id: 1, name: 'Music', slug: 'music' },
    { id: 2, name: 'Art', slug: 'art' },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('fetches categories', async () => {
    mockedApiRequest.mockResolvedValueOnce(mockCategories)

    const { result } = renderHook(() => useCategories(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(result.current.data).toEqual(mockCategories)
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/categories',
      expect.objectContaining({
        params: undefined,
      }),
    )
  })

  it('passes locale param', async () => {
    mockedApiRequest.mockResolvedValueOnce(mockCategories)

    const { result } = renderHook(() => useCategories({ locale: 'en' }), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/categories',
      expect.objectContaining({
        params: { locale: 'en' },
      }),
    )
  })

  it('does not fetch when enabled is false', () => {
    const { result } = renderHook(() => useCategories({ enabled: false }), {
      wrapper: createWrapper(),
    })

    expect(result.current.fetchStatus).toBe('idle')
    expect(mockedApiRequest).not.toHaveBeenCalled()
  })
})
