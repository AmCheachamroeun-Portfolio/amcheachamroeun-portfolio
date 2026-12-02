import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { easeOut } from '../lib/motion'
import { useOSState } from './hooks'
import { TASKBAR_H } from './layout'
import { AppView } from './AppView'

/**
 * The main desktop area: renders the one active app in the empty space beside the icons.
 * No title bar, no window controls — switching apps just cross-fades the content.
 * The left edge clears the icon column (two columns on short screens).
 */
export function Workspace() {
  const { t } = useTranslation()
  const { activeApp, notFound } = useOSState()

  return (
    <section
      aria-label={notFound ? t('os.notFound.title') : t(`os.titles.${activeApp}`)}
      data-workspace
      style={{ bottom: TASKBAR_H + 12 }}
      className="window-edge absolute right-3 top-3 left-[134px] overflow-hidden rounded-[22px] border border-card-border bg-sheet text-fg shadow-window"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={notFound ? '404' : activeApp}
          data-app-view={activeApp}
          data-lang-fade
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: easeOut }}
          className="relative h-full w-full"
        >
          <AppView id={activeApp} />
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
