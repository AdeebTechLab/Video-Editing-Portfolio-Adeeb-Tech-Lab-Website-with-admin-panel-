import { useEffect, useState } from 'react'

/**
 * The id of the section the visitor is reading: the last of `ids` whose top has passed a line a third of the way
 * down the screen. Null above the first section (for example in the hero) or when none of the sections are on the page.
 * `resetKey` re-checks after a page change.
 */
export function useActiveSection(ids: readonly string[], resetKey?: string) {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('|')

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight / 3
      const present = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
      let current: string | null = null
      for (const el of present) {
        if (el.getBoundingClientRect().top <= line) current = el.id
      }
      // At the very bottom the last section is the one being read, even when it is too short to reach the line.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom && present.length && current) current = present[present.length - 1]!.id
      setActive(current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, resetKey])

  return active
}
