import { describe, expect, it } from 'vitest'
import { highlight, rank, scoreMatch } from './search'

const item = (group: string, label: string, keywords = '') => ({ group, label, keywords })
const order = ['apps', 'projects', 'skills', 'actions']
const items = [
  item('apps', 'Projects', 'projects my work'),
  item('apps', 'Contact', 'contact message'),
  item('projects', 'CashCompass', 'cashcompass nuxt supabase typescript'),
  item('skills', 'React', 'frontend'),
  item('skills', 'REST APIs', 'backend'),
  item('actions', 'Download CV', 'cv resume pdf'),
  item('actions', 'View CV', 'cv resume pdf open'),
]
const labels = (q: string) => rank(items, q, order).map((i) => i.label)

describe('command palette search', () => {
  it('needs every word, in any order', () => {
    expect(labels('cv download')).toEqual(['Download CV'])
    expect(labels('cv zebra')).toEqual([])
  })

  it('puts the group with the best match first', () => {
    expect(labels('react')[0]).toBe('React')
    expect(labels('view')[0]).toBe('View CV')
    expect(labels('supabase')).toEqual(['CashCompass'])
  })

  it('does not match a single letter in the middle of a word', () => {
    expect(scoreMatch(item('apps', 'Projects'), 'o')).toBe(-1)
    expect(scoreMatch(item('apps', 'Projects'), 'p')).toBeGreaterThan(0)
    expect(scoreMatch(item('apps', '工作经历'), '经')).toBeGreaterThan(0)
  })

  it('marks what matched', () => {
    expect(highlight('Download CV', 'cv down')).toEqual([
      { text: 'Down', hit: true },
      { text: 'load ', hit: false },
      { text: 'CV', hit: true },
    ])
    expect(highlight('React', 'zzz')).toEqual([{ text: 'React', hit: false }])
  })
})
