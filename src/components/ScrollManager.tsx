import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router'

/**
 * Scrolls to the section in the address (for example /#work) when a link is clicked, the page is opened from a
 * bookmark or shared link, or Back/Forward is used. Other page changes start at the top.
 */
export function ScrollManager() {
  const location = useLocation()
  const navType = useNavigationType()

  useEffect(() => {
    const target = location.hash ? decodeURIComponent(location.hash.slice(1)) : ''
    if (target) {
      // Clicked links glide to the section; opening a link or going Back/Forward jumps straight there.
      const behavior: ScrollBehavior = navType === 'POP' ? 'instant' : 'smooth'
      let tries = 0
      let timer = 0
      const attempt = () => {
        const el = document.getElementById(target)
        if (el) {
          el.scrollIntoView({ behavior, block: 'start' })
        } else if (tries++ < 20) {
          timer = window.setTimeout(attempt, 50)
        }
      }
      // Wait a moment so layout changes (like the mobile menu closing) settle first
      timer = window.setTimeout(attempt, 80)
      return () => clearTimeout(timer)
    }
    if (navType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.key, location.pathname, location.hash, navType])

  return null
}
