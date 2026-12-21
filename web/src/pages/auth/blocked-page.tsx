import { useLocation } from 'react-router-dom'

export interface BlockedLocationState {
  appealToken?: string
  appealTokenExpiresIn?: number
  blockReason?: string
}

export function BlockedPage() {
  const location = useLocation()
  const state = (location.state as BlockedLocationState | null) ?? null

  return (
    <section className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold text-slate-900">Акаунт заблоковано</h1>
      {state?.blockReason && <p className="mt-2 text-slate-700">{state.blockReason}</p>}
    </section>
  )
}
