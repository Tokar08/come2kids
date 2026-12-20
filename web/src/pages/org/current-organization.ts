import { createContext, useContext } from 'react'

import type { MyOrganization } from '@/services'

/** Organization the cabinet works on: the first one the user owns or manages. */
export const CurrentOrganizationContext = createContext<MyOrganization['organization'] | null>(null)

export function useCurrentOrganization() {
  const organization = useContext(CurrentOrganizationContext)
  if (!organization) {
    throw new Error('useCurrentOrganization must be used inside OrgFeedbackLayout')
  }
  return organization
}
