import { describe, expect, it } from 'vitest'
import { gifUrl, mediaUrl } from '../lib/cloudinary'
import en from '../i18n/locales/en.json'
import km from '../i18n/locales/km.json'
import zh from '../i18n/locales/zh-CN.json'
import { getProjectMedia } from './projectMedia'
import { backendShowcases, fullstackShowcases } from './showcases'

describe('Cloudinary URLs', () => {
  it('builds versionless, optimised image URLs from a public ID', () => {
    expect(mediaUrl('cashcompass-desktop-01-landing-page', 'image', 960)).toBe(
      'https://res.cloudinary.com/df3cyznc/image/upload/f_auto,q_auto,c_limit,w_960/cashcompass-desktop-01-landing-page',
    )
  })
  it('builds a video URL without a size', () => {
    expect(mediaUrl('cashcompass-demo', 'video')).toBe('https://res.cloudinary.com/df3cyznc/video/upload/f_auto,q_auto/cashcompass-demo')
  })
  it('delivers GIFs untransformed', () => {
    expect(gifUrl('cashcompass-demo')).toBe('https://res.cloudinary.com/df3cyznc/image/upload/cashcompass-demo.gif')
  })
  it('never turns placeholders or unsafe IDs into URLs', () => {
    for (const v of ['', undefined, 'TODO_CLOUDINARY_x', '[x]', '../x', 'a?b']) expect(mediaUrl(v)).toBeUndefined()
  })
})

describe('project media', () => {
  it('has 15 + 5 CashCompass and 13 + 4 ResumeCraft screenshots', () => {
    const cc = getProjectMedia('cashcompass')
    const rc = getProjectMedia('resumecraft')
    expect([cc?.desktop.length, cc?.mobile.length]).toEqual([15, 5])
    expect([rc?.desktop.length, rc?.mobile.length]).toEqual([13, 4])
  })
  it('has unique image URLs', () => {
    for (const slug of ['cashcompass', 'resumecraft']) {
      const m = getProjectMedia(slug)!
      const urls = [...m.desktop, ...m.mobile].map((s) => s.remote.full.src)
      expect(new Set(urls).size).toBe(urls.length)
    }
  })
  it('keeps covers and posters local', () => {
    for (const slug of ['cashcompass', 'resumecraft']) {
      const m = getProjectMedia(slug)!
      for (const u of [m.coverDark, m.coverLight, m.poster]) expect(u && !u.includes('cloudinary')).toBeTruthy()
    }
  })
})

describe('School Management System media', () => {
  const slug = 'school-management-system'
  const m = getProjectMedia(slug)!
  const shots = m.groups.flatMap((g) => g.items)

  it('has 8 diagrams and 12 images in six role groups, and no web or phone screenshots', () => {
    expect([m.diagrams.length, shots.length]).toEqual([8, 12])
    expect(m.groups.map((g) => g.id)).toEqual(['admin', 'teacher', 'student', 'parent', 'api', 'engineering'])
    expect([m.desktop.length, m.mobile.length]).toEqual([0, 0])
  })
  it('never builds URLs for missing images and leaves out the ones held back', () => {
    const urls = [...m.diagrams, ...shots].map((s) => s.remote.full.src).join(' ')
    expect(urls).not.toMatch(/TODO|swagger|postman|docker|actuator/)
    expect(urls).not.toMatch(/teacher-02|parent-03|engineering-01|student-03/)
  })
  it('delivers the untransformed upload to the zoom view', () => {
    expect(m.diagrams[0].zoom).toEqual({ src: `https://res.cloudinary.com/df3cyznc/image/upload/${slug}-diagram-01-architecture`, width: 4888, height: 1486 })
  })
  it('keeps the cover and poster local, with no GIF', () => {
    for (const u of [m.coverLight, m.poster]) expect(u && !u.includes('cloudinary')).toBeTruthy()
    expect(m.gif).toBeUndefined()
  })
  it.each([
    ['en', en],
    ['km', km],
    ['zh-CN', zh],
  ] as const)('has a caption and alt text for every picture in %s', (_lang, locale) => {
    const text = locale.content.projects[slug]
    for (const s of [...m.diagrams, ...shots]) {
      expect(text.media).toHaveProperty([s.id])
      expect(text.mediaAlt).toHaveProperty([s.id])
    }
  })
  it('draws every diagram the showcase asks for', () => {
    const d = backendShowcases[slug].diagrams
    const ids = new Set(m.diagrams.map((x) => x.id))
    for (const id of [d.architecture, d.erdOverview, d.erdFull, d.authentication, ...d.workflows.map((w) => w.diagram)]) expect(ids.has(id)).toBe(true)
  })
})

describe('StackBoard media', () => {
  const slug = 'stack-board'
  const m = getProjectMedia(slug)!
  const all = [...m.desktop, ...m.mobile, ...m.diagrams]

  it('has 24 desktop screenshots, 6 mobile screenshots and 4 diagrams', () => {
    expect([m.desktop.length, m.mobile.length, m.diagrams.length]).toEqual([24, 6, 4])
  })
  it('has unique image URLs and no GIF', () => {
    const urls = all.map((s) => s.remote.full.src)
    expect(new Set(urls).size).toBe(urls.length)
    expect(m.gif).toBeUndefined()
  })
  it('keeps the cover and poster local, and plays the Cloudinary video', () => {
    for (const u of [m.coverLight, m.poster]) expect(u && !u.includes('cloudinary')).toBeTruthy()
    expect(m.video).toBe('https://res.cloudinary.com/df3cyznc/video/upload/f_auto,q_auto/stack-board-product-demo')
  })
  it('delivers the diagrams as the untransformed vector, and screenshots as optimised images', () => {
    for (const d of m.diagrams) {
      expect(d.remote.full.src).toBe(`https://res.cloudinary.com/df3cyznc/image/upload/${slug}-${d.id}`)
      expect(d.zoom).toBeDefined()
    }
    for (const s of [...m.desktop, ...m.mobile]) expect(s.remote.full.src).toContain('f_auto,q_auto,c_limit')
  })
  it('numbers the screenshots without a double prefix', () => {
    expect(m.desktop[0].id).toBe('01-dashboard')
    expect(m.mobile[0].id).toBe('mobile-01-dashboard')
    expect(m.diagrams.map((d) => d.id)).toEqual(['architecture', 'database-architecture', 'realtime-flow', 'auth-security'])
  })
  it('places every screenshot once: featured, then the grouped gallery', () => {
    const f = fullstackShowcases[slug]
    const used = [...f.featured, ...f.gallery.flatMap((g) => g.shots)]
    expect(new Set(used).size).toBe(used.length)
    expect([...used].sort()).toEqual(m.desktop.map((s) => s.id).sort())
    expect(f.featured.length).toBeGreaterThanOrEqual(6)
    expect(f.featured.length).toBeLessThanOrEqual(8)
    expect([...f.mobile].sort()).toEqual(m.mobile.map((s) => s.id).sort())
    const ids = new Set(m.diagrams.map((d) => d.id))
    for (const id of Object.values(f.diagrams)) expect(ids.has(id)).toBe(true)
  })
  it('keeps the test suites separate: no summed or combined figure', () => {
    const stats = fullstackShowcases[slug].testStats
    expect(stats.map((x) => x.id)).toEqual(['unit', 'integration', 'pgtap', 'migrations', 'rollback', 'browser'])
    expect(stats.some((x) => /total|combined/i.test(x.id))).toBe(false)
  })
  it.each([
    ['en', en],
    ['km', km],
    ['zh-CN', zh],
  ] as const)('has a caption and alt text for every picture, and complete showcase text, in %s', (_lang, locale) => {
    const text = locale.content.projects[slug]
    for (const s of all) {
      expect(text.media).toHaveProperty([s.id])
      expect(text.mediaAlt).toHaveProperty([s.id])
    }
    const f = fullstackShowcases[slug]
    const sc = text.showcase
    expect(Object.keys(sc.features.categories)).toEqual([...f.featureCategories])
    expect(sc.engineering.items).toHaveLength(f.engineering)
    expect(sc.challenges.items).toHaveLength(f.challenges)
    expect(Object.keys(sc.testing.stats)).toEqual(f.testStats.map((x) => x.id))
    expect(Object.keys(sc.architecture.diagrams)).toEqual(['architecture', 'database', 'realtime', 'auth'])
    expect(Object.keys(sc.gallery.groups)).toEqual(f.gallery.map((g) => g.id))
  })
})
