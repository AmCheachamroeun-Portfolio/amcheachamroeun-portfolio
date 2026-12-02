import { AnimatePresence } from 'motion/react'
import { useCallback, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { AppLauncher } from './AppLauncher'
import { CommandPalette } from './CommandPalette'
import { DesktopIcon } from './DesktopIcon'
import { DesktopMenu } from './DesktopMenu'
import { useOSState } from './hooks'
import { TASKBAR_H } from './layout'
import { apps } from './registry'
import { Taskbar } from './Taskbar'
import { Wallpaper } from './Wallpaper'
import { Workspace } from './Workspace'

/** The full desktop (tablet + desktop): wallpaper, icons, the active app's workspace, taskbar. */
export function Desktop() {
  const { t } = useTranslation()
  const { activeApp, launcher, palette } = useOSState()
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null)
  const closeMenu = useCallback(() => setMenu(null), [])

  const onContextMenu = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('[role=dialog], nav, [role=menu], input, textarea')) return
    e.preventDefault()
    setMenu({ x: e.clientX, y: e.clientY })
  }

  return (
    <main aria-label={t('os.desktop.aria')} className="os-chrome fixed inset-0 overflow-hidden" onContextMenu={onContextMenu}>
      <Wallpaper />

      {/* one pane of glass behind the whole icon column: readable on every wallpaper, one blur pass */}
      <div aria-hidden="true" className="glass-rail pointer-events-none absolute left-1.5 top-3 w-[116px] rounded-[22px]" style={{ bottom: TASKBAR_H + 12 }} />
      <div
        data-lang-fade
        className="absolute left-3 top-[18px] z-[5] flex flex-col justify-between gap-1 overflow-y-auto [scrollbar-width:none]"
        style={{ bottom: TASKBAR_H + 18 }}
        role="group"
        aria-label={t('os.desktop.icons')}
      >
        {apps.map((def) => (
          <DesktopIcon key={def.id} def={def} active={activeApp === def.id} />
        ))}
      </div>

      <Workspace />
      <Taskbar />

      <AnimatePresence>{launcher && <AppLauncher key="launcher" />}</AnimatePresence>
      <AnimatePresence>{palette && <CommandPalette key="palette" />}</AnimatePresence>
      {menu && <DesktopMenu x={menu.x} y={menu.y} onClose={closeMenu} />}
    </main>
  )
}
