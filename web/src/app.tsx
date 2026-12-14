import { BrowserRouter } from 'react-router-dom'
import { AppRouter } from '@/routes'

export default function App() {
  return (
    <BrowserRouter>
      <AppRouter user={null} />
    </BrowserRouter>
  )
}
