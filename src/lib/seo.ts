import i18n from '../i18n'
import { profile, siteUrl } from '../data/portfolio'
import type { Route } from '../os/routes'
import { NOINDEX_APPS, pathFor } from '../os/routes'

type PageKey = 'about' | 'projects' | 'skills' | 'education' | 'experience' | 'services' | 'monitor' | 'terminal' | 'contact' | 'settings' | 'notFound'

const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', value)
}

const origin = (import.meta.env.VITE_SITE_URL || siteUrl).replace(/\/+$/, '')

/**
 * Keeps the tab title, description, canonical URL and social tags in step with the page being shown.
 * Google runs this too, so it has to agree with the prerendered copies in dist/ (scripts/prerender.mjs).
 */
export function applyRouteMeta(route: Route, projectName?: string) {
  const page: PageKey = route.kind === 'notFound' ? 'notFound' : route.kind === 'home' ? 'about' : route.app
  const t = i18n.t.bind(i18n) as unknown as (k: string, o?: object) => string
  const name = profile.name
  let title = page === 'about' ? t('meta.title', { name }) : `${t(`meta.pages.${page}.title`)} | ${name}`
  let description = page === 'about' ? t('meta.description', { name }) : t(`meta.pages.${page}.description`)
  if (route.kind === 'app' && route.app === 'projects' && route.slug && projectName) {
    title = `${projectName} — ${t('meta.pages.projects.title')} | ${name}`
    description = t(`content.projects.${route.slug}.summary`, { defaultValue: t(`content.projects.${route.slug}.description`) }) // short summary when there is one
  }
  document.title = title
  setMeta('meta[name="description"]', 'name', 'description', description)
  setMeta('meta[property="og:title"]', 'property', 'og:title', title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', description)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)

  // Tool pages, the phone home screen and the 404 stay out of search and name no canonical address.
  const noindex = page === 'notFound' || route.kind === 'home' || (route.kind === 'app' && NOINDEX_APPS.includes(route.app))
  setMeta('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex' : 'index, follow')
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (noindex || route.kind !== 'app') {
    link?.remove()
    document.head.querySelector('meta[property="og:url"]')?.remove()
    return
  }
  // always the one public address, whichever hostname the page was opened on
  const url = origin + (route.app === 'about' ? '/' : pathFor(route.app, route.slug))
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = url
  setMeta('meta[property="og:url"]', 'property', 'og:url', url)
}
