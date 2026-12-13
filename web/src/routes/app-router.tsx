import { Route, Routes } from 'react-router-dom'
import { MainLayout } from '@/layouts/main-layout'
import { HomePage } from '@/pages/home-page'
import { NotFoundPage } from '@/pages/not-found-page'
import { GuestRoute } from '@/routes/guest-route'
import { ModeratorRoute } from '@/routes/moderator-route'
import { ProtectedRoute } from '@/routes/protected-route'
import type { AuthUser } from '@/types/auth'

interface AppRouterProps {
  user: AuthUser | null
}

export function AppRouter({ user }: AppRouterProps) {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events" element={<div>Список подій</div>} />
        <Route path="/events/:id" element={<div>Деталі події</div>} />

        <Route element={<GuestRoute user={user} />}>
          <Route path="/login" element={<div>Вхід</div>} />
          <Route path="/register" element={<div>Реєстрація</div>} />
        </Route>

        <Route element={<ProtectedRoute user={user} />}>
          <Route path="/profile" element={<div>Профіль</div>} />
          <Route path="/tickets" element={<div>Мої квитки</div>} />
          <Route path="/organizations/my" element={<div>Мої організації</div>} />
        </Route>

        <Route element={<ModeratorRoute user={user} />}>
          <Route path="/moderation" element={<div>Панель модерації</div>} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
