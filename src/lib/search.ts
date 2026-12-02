/** Ranking for the command palette. Small on purpose: a few dozen items, no index and no dependency. */
export type Searchable = { group: string; label: string; keywords: string }

const words = (s: string) => s.split(/[\s./·\-—–_,:()（）]+/).filter(Boolean)
const tokensOf = (query: string) => query.trim().toLowerCase().split(/\s+/).filter(Boolean)
// one Latin letter or digit matches too much to be searched for in the middle of words (one Chinese or Khmer character does not)
const tooShort = (token: string) => /^[a-z0-9]$/.test(token)

function tokenScore(label: string, keywords: string, token: string) {
  if (label.startsWith(token)) return 5
  if (words(label).some((w) => w.startsWith(token))) return 4
  if (!tooShort(token) && label.includes(token)) return 2.5
  if (words(keywords).some((w) => w.startsWith(token))) return 2
  if (!tooShort(token) && keywords.includes(token)) return 1
  return 0
}

/** Higher is better; -1 = no match. Every word typed has to be found, in any order. */
export function scoreMatch(item: Pick<Searchable, 'label' | 'keywords'>, query: string) {
  const tokens = tokensOf(query)
  if (!tokens.length) return -1
  const label = item.label.toLowerCase()
  const keywords = item.keywords.toLowerCase()
  let total = 0
  for (const token of tokens) {
    const s = tokenScore(label, keywords, token)
    if (!s) return -1
    total += s
  }
  const whole = tokens.join(' ')
  return total / tokens.length + (label === whole ? 10 : label.startsWith(whole) ? 4 : 0)
}

/** Matching items, kept together by group; the group holding the best match comes first. */
export function rank<T extends Searchable>(items: T[], query: string, groupOrder: readonly T['group'][]): T[] {
  const matched = items.map((item) => ({ item, score: scoreMatch(item, query) })).filter((m) => m.score > 0)
  const best = new Map<string, number>()
  for (const m of matched) best.set(m.item.group, Math.max(best.get(m.item.group) ?? 0, m.score))
  return matched
    .sort((a, b) => best.get(b.item.group)! - best.get(a.item.group)! || groupOrder.indexOf(a.item.group) - groupOrder.indexOf(b.item.group) || b.score - a.score)
    .map((m) => m.item)
}

/** The label cut into plain and matching pieces, for highlighting. */
export function highlight(label: string, query: string): { text: string; hit: boolean }[] {
  const lower = label.toLowerCase()
  if (lower.length !== label.length) return [{ text: label, hit: false }]
  const marked = Array<boolean>(label.length).fill(false)
  for (const token of tokensOf(query)) {
    // prefer the start of a word over a match buried inside one
    let at = -1
    for (let i = lower.indexOf(token); i >= 0; i = lower.indexOf(token, i + 1)) {
      if (i === 0 || /[\s./·\-—–_,:()（）]/.test(lower[i - 1])) {
        at = i
        break
      }
      if (at < 0 && !tooShort(token)) at = i
    }
    if (at >= 0) marked.fill(true, at, at + token.length)
  }
  const out: { text: string; hit: boolean }[] = []
  for (let i = 0; i < label.length; i++) {
    const last = out[out.length - 1]
    if (last && last.hit === marked[i]) last.text += label[i]
    else out.push({ text: label[i], hit: marked[i] })
  }
  return out
}
