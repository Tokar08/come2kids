import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEvents } from '@/api/events/use-events'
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

describe('useEvents', () => {
  const mockResponse = {
    data: [{ id: 1, title: 'Event 1' }],
    pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('fetches events with default params', async () => {
    mockedApiRequest.mockResolvedValueOnce(mockResponse)

    const { result } = renderHook(() => useEvents(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/events',
      expect.objectContaining({
        params: {},
      }),
    )
  })

  it('passes filters', async () => {
    mockedApiRequest.mockResolvedValueOnce(mockResponse)

    const filters = {
      page: 2,
      pageSize: 10,
      category_id: 5,
      city: 'Kyiv',
    }

    const { result } = renderHook(() => useEvents(filters), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/events',
      expect.objectContaining({
        params: filters,
      }),
    )
  })

  it('does not fetch when enabled is false', () => {
    const { result } = renderHook(() => useEvents({ enabled: false }), { wrapper: createWrapper() })

    expect(result.current.fetchStatus).toBe('idle')
    expect(mockedApiRequest).not.toHaveBeenCalled()
  })
})
