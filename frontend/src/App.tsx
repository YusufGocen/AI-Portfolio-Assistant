import { useEffect, useState } from 'react'
import { ChatBrand } from './features/chat/components/ChatBrand'
import { ChatPage } from './pages/ChatPage'
import './styles/startup.css'

const introDuration = 2500
const motionPreference = '(prefers-reduced-motion: reduce)'

export function App() {
  const [showIntro, setShowIntro] = useState(() => window.location.pathname !== '/embed' && !window.matchMedia?.(motionPreference).matches)

  useEffect(() => {
    if (!showIntro) return
    const preference = window.matchMedia?.(motionPreference)
    const finish = () => setShowIntro(false)
    const timer = window.setTimeout(finish, introDuration)
    const onMotionChange = () => { if (preference?.matches) finish() }
    preference?.addEventListener('change', onMotionChange)
    return () => {
      window.clearTimeout(timer)
      preference?.removeEventListener('change', onMotionChange)
    }
  }, [showIntro])

  if (!showIntro) return <ChatPage embedded={window.location.pathname === '/embed'} />

  return (
    <div role="status" aria-label="Sohbet açılıyor" className="startup-screen" style={{ animationDuration: introDuration + 'ms' }}>
      <div className="startup-orbit">
        <ChatBrand animate />
      </div>
    </div>
  )
}
