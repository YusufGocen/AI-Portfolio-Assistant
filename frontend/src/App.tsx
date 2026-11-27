import { useEffect, useState } from 'react'
import { ChatBrand } from './features/chat/components/ChatBrand'
import { WidgetDemoPage } from './pages/WidgetDemoPage'
import { ChatPage } from './pages/ChatPage'
import './styles/startup.css'

const introDuration = 2500
const motionPreference = '(prefers-reduced-motion: reduce)'

export function App() {
  const [showIntro, setShowIntro] = useState(() => !['/embed', '/widget-demo'].includes(window.location.pathname) && !window.matchMedia?.(motionPreference).matches)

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

  if (window.location.pathname === '/widget-demo') return <WidgetDemoPage />

  if (!showIntro) return <ChatPage embedded={window.location.pathname === '/embed'} />

  return (
    <div role="status" aria-label="Sohbet açılıyor" className="startup-screen" style={{ animationDuration: introDuration + 'ms' }}>
      <div className="startup-orbit">
        <ChatBrand animate />
      </div>
    </div>
  )
}
