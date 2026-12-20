import { useQuery } from '@tanstack/react-query'
import { apiRequest } from '@/services/api-client'
import { queryKeys } from '@/api/query/keys'

// TODO: Replace with ResponseOf<'/api/v1/categories', 'get'> once rswag specs
// describe the response body. Track: https://github.com/UA-5382-Ruby/come2kids/issues/109
export interface Category {
  id: number
  name: string
  slug: string
  description?: string | null
}

export interface UseCategoriesOptions {
  locale?: string
  enabled?: boolean
}

export function useCategories(options: UseCategoriesOptions = {}) {
  const { locale, enabled = true } = options

  return useQuery({
    queryKey: queryKeys.categories.list({ locale }),
    queryFn: ({ signal }) =>
      apiRequest<Category[]>('/api/v1/categories', {
        params: locale ? { locale } : undefined,
        signal,
      }),
    enabled,
  })
}
