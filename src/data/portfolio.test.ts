import { describe, expect, it } from 'vitest'
import { projects, featuredProject, profile } from './portfolio'
import { getProjectMedia } from './projectMedia'
import { backendShowcases, fullstackShowcases } from './showcases'
import { publicLiveUrl } from '../lib/url'

describe('CV configuration', () => {
  it('uses the public/documents URL and the download file name', () => {
    expect(profile.cvUrl).toBe('/documents/am-cheachamroeun-cv.pdf')
    expect(profile.cvFilename).toBe('Am-Cheachamroeun-CV.pdf')
  })
  it('is not duplicated inside src/assets (the e2e suite checks the served file)', () => {
    expect(Object.keys(import.meta.glob('../assets/**/*.pdf'))).toEqual([])
  })
})

describe('projects', () => {
  const all = [featuredProject, ...projects]
  it('have unique slugs', () => {
    expect(new Set(all.map((p) => p.slug)).size).toBe(all.length)
  })
  const web = all.filter((p) => !backendShowcases[p.slug])
  const backend = all.filter((p) => backendShowcases[p.slug])
  it.each(web.map((p) => [p.slug, p] as const))('%s has a public live URL and an organisation repo', (_slug, p) => {
    expect(publicLiveUrl(p.liveUrl)).toBeTruthy()
    expect(p.repoUrl).toMatch(/^https:\/\/github\.com\/AmCheachamroeun-Portfolio\//)
  })
  it.each(backend.map((p) => [p.slug, p] as const))('%s is backend only: a repository, no live demo', (_slug, p) => {
    expect(p.liveUrl).toBeUndefined()
    expect(p.repoUrl).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+$/)
  })
  it.each(backend.map((p) => [p.slug] as const))('%s has diagrams, grouped images and a demo video', (slug) => {
    const m = getProjectMedia(slug)
    expect(m?.diagrams.length).toBeGreaterThan(0)
    expect(m?.groups.length).toBeGreaterThan(0)
    expect(m?.video).toContain('/video/upload/')
  })
  it.each(web.map((p) => [p.slug] as const))('%s has media configured', (slug) => {
    const m = getProjectMedia(slug)
    expect(m?.desktop.length).toBeGreaterThan(0)
    expect(m?.video).toContain('/video/upload/')
    // an animated GIF preview is optional: StackBoard has none, and plays its video behind a poster instead
    if (m?.gif) expect(m.gif).toMatch(/\/image\/upload\/[^/]+\.gif$/)
    else expect(fullstackShowcases[slug]).toBeDefined()
  })
})
