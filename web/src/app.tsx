import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/routes/app-router'

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter user={null} />
    </BrowserRouter>
  )
}
