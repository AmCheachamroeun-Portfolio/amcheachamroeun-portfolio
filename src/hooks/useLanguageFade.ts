import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { isReducedMotion } from '../lib/settings'

/** Changing language swaps every label at once; a short fade on the areas marked `data-lang-fade` softens it. */
export function useLanguageFade() {
  const { i18n } = useTranslation()
  useEffect(() => {
    const fade = () => {
      if (isReducedMotion()) return
      requestAnimationFrame(() => {
        for (const el of document.querySelectorAll<HTMLElement>('[data-lang-fade]')) el.animate?.([{ opacity: 0.25 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' })
      })
    }
    i18n.on('languageChanged', fade)
    return () => i18n.off('languageChanged', fade)
  }, [i18n])
}
