import { ArrowUpRight, Check, CheckCircle2, Copy, Download, Mail, Send } from 'lucide-react'
import { useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Avatar } from '../../components/ui/Avatar'
import { mockImages } from '../../data/images'
import { profile, socials } from '../../data/portfolio'
import { sendContact, web3formsKey, type SendResult } from '../../lib/web3forms'
import { GithubIcon, LinkedinIcon, TelegramIcon } from '../../lib/icons'
import { useCvAvailable } from '../../hooks/useCvAvailable'
import { Eyebrow } from './shared'

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error'

const field =
  'w-full rounded-lg border border-card-border bg-sheet px-3 py-2 text-[14px] text-fg outline-none max-md:min-h-11 max-md:text-[16px] transition-colors placeholder:text-faint focus:border-primary'

function Channel({ href, icon, label, value, wrap }: { href: string; icon: ReactNode; label: string; value: string; wrap?: boolean }) {
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      {...(external && { target: '_blank', rel: 'noreferrer' })}
      className="group flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-fg/5"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-graphite text-neon ring-1 ring-neon/30">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium">{label}</span>
        <span className={`block font-mono text-[11px] text-faint ${wrap ? 'break-all' : 'truncate'}`}>{value}</span>
      </span>
      <ArrowUpRight
        size={14}
        className="shrink-0 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
      />
    </a>
  )
}

/** Copies the public email address; the mailto link beside it keeps working as before. */
function CopyEmail() {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(socials.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable: the address is shown in full and can be selected by hand */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      className="mx-2.5 mb-1 inline-flex min-h-8 items-center gap-1.5 self-start rounded-md px-2 text-[12px] font-medium text-muted transition-colors hover:bg-fg/5 hover:text-primary"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      <span aria-live="polite">{copied ? t('os.contact.copied') : t('os.contact.copyEmail')}</span>
    </button>
  )
}

/** Contact → a Messages app: channels on the side, a conversation, and the real contact form. */
export default function ContactApp() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<Status>('idle')
  const id = useId()
  const hasCv = useCvAvailable()

  /** Replace the browser's built-in validation bubble text with the current language. */
  const validation = {
    onInvalid: (e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const el = e.currentTarget
      el.setCustomValidity(el.validity.typeMismatch ? t('contact.validation.email') : t('contact.validation.required'))
    },
    onInput: (e: FormEvent<HTMLInputElement | HTMLTextAreaElement>) => e.currentTarget.setCustomValidity(''),
  }

  const configured = web3formsKey !== ''
  const busy = useRef(false)
  const [reason, setReason] = useState<Extract<SendResult, { ok: false }>['reason']>('server')

  const formRef = useRef<HTMLFormElement>(null)
  const openEmailApp = (data: Record<string, string>) => {
    const subject = data.subject?.trim() || t('contact.mailSubject', { name: data.name })
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name} (${data.email})`)
    window.location.href = `mailto:${socials.email}?subject=${encodeURIComponent(subject)}&body=${body}`
  }
  /** After a failed send: hand the same, still-filled-in message to the visitor's email app. */
  const sendByEmailInstead = () => {
    if (formRef.current) openEmailApp(Object.fromEntries(new FormData(formRef.current)) as Record<string, string>)
  }

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy.current) return // a second click or Enter press while sending is ignored
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    // "required" accepts a field that holds only spaces; treat that as empty
    for (const field of ['name', 'message'] as const) {
      if (data[field].trim() === '') {
        const el = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement
        el.setCustomValidity(t('contact.validation.required'))
        el.reportValidity()
        return
      }
    }
    const subject = data.subject?.trim() || t('contact.mailSubject', { name: data.name })
    if (!configured) {
      // Not configured: hand the message to the visitor's email app.
      openEmailApp(data)
      // we cannot know whether the visitor's email app opened or the mail was sent — so this is never shown as "sent"
      setStatus('mailto')
      return
    }
    busy.current = true
    setStatus('sending')
    const result = await sendContact(
      { name: data.name.trim(), email: data.email.trim(), subject, message: data.message.trim(), botcheck: data.botcheck },
      web3formsKey,
    )
    busy.current = false
    if (result.ok) {
      form.reset() // cleared only after the service confirmed delivery
      setStatus('sent')
    } else {
      setReason(result.reason) // the form keeps what the visitor typed
      setStatus('error')
    }
  }

  return (
    <div className="@container h-full">
      <div className="h-full overflow-y-auto @2xl:grid @2xl:grid-cols-[250px_1fr] @2xl:overflow-hidden">
        <aside className="sidebar-material border-b border-card-border p-3 @2xl:overflow-y-auto @2xl:border-b-0 @2xl:border-r">
          <div className="mb-2 flex items-center gap-3 px-2.5 py-2">
            <Avatar className="h-10 w-10 shrink-0 ring-1 ring-neon/40" />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold">{profile.name}</p>
              <p className="flex items-center gap-1.5 text-[11.5px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_6px_var(--accent)]" />
                {t('os.contact.online')}
              </p>
            </div>
          </div>
          <Eyebrow className="px-2.5 pb-1 pt-2">{t('os.contact.channels')}</Eyebrow>
          <Channel href={`mailto:${socials.email}`} icon={<Mail size={15} />} label={t('contact.email')} value={socials.email} wrap />
          <CopyEmail />
          <Channel href={socials.linkedin.url} icon={<LinkedinIcon size={15} />} label={t('contact.linkedin')} value={socials.linkedin.label} />
          <Channel href={socials.github.url} icon={<GithubIcon size={15} />} label={t('contact.github')} value={socials.github.label} />
          <Channel href={socials.telegram.url} icon={<TelegramIcon size={15} />} label={t('contact.telegram')} value={socials.telegram.label} />
          {hasCv && (
            <a
              href={profile.cvUrl}
              download={profile.cvFilename}
              className="mx-2.5 mt-3 inline-flex items-center gap-2 rounded-lg border border-card-border bg-sheet px-3 py-2 text-[12.5px] font-semibold transition-colors hover:border-primary hover:text-primary"
            >
              <Download size={14} />
              {t('contact.cv')}
            </a>
          )}
        </aside>

        <div className="flex min-h-0 flex-col @2xl:overflow-hidden">
          <div className="flex-1 space-y-4 p-4 @2xl:overflow-y-auto @2xl:p-5">
            <Eyebrow className="text-center">{t('os.contact.thread')}</Eyebrow>
            <div className="flex items-end gap-2.5">
              <Avatar className="h-8 w-8 shrink-0" />
              <div className="max-w-[min(34rem,90%)] rounded-2xl rounded-bl-md border border-card-border bg-bg-subtle px-4 py-3 text-[14px] leading-6 text-fg">
                {t('content.profile.availability')}
              </div>
            </div>
            <img
              src={mockImages.contact}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="mx-auto hidden h-28 w-auto opacity-90 @2xl:block"
            />
          </div>

          <form
            ref={formRef}
            onSubmit={onSubmit}
            aria-label={t('os.contact.composeAria')}
            className="shrink-0 space-y-3 border-t border-card-border bg-bg-subtle/60 p-4 @2xl:p-5"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
              {t('os.contact.compose')} · {t('os.contact.to')}: <span className="text-primary">{profile.name}</span>
            </p>
            <div className="grid gap-3 @lg:grid-cols-2">
              <div>
                <label htmlFor={`${id}-name`} className="mb-1 block text-[12px] font-medium text-muted">
                  {t('contact.placeholders.name')}
                </label>
                <input
                  id={`${id}-name`}
                  name="name"
                  type="text"
                  required
                  maxLength={80}
                  autoComplete="name"
                  placeholder={t('contact.placeholders.name')}
                  className={field}
                  {...validation}
                />
              </div>
              <div>
                <label htmlFor={`${id}-email`} className="mb-1 block text-[12px] font-medium text-muted">
                  {t('contact.email')}
                </label>
                <input
                  id={`${id}-email`}
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  placeholder={t('contact.placeholders.email')}
                  className={field}
                  {...validation}
                />
              </div>
            </div>
            <div>
              <label htmlFor={`${id}-subject`} className="mb-1 block text-[12px] font-medium text-muted">
                {t('contact.labels.subject')}
              </label>
              <input
                id={`${id}-subject`}
                name="subject"
                type="text"
                maxLength={120}
                autoComplete="off"
                placeholder={t('contact.placeholders.subject')}
                className={field}
              />
            </div>
            <div>
              <label htmlFor={`${id}-message`} className="mb-1 block text-[12px] font-medium text-muted">
                {t('contact.labels.message')}
              </label>
              <textarea
                id={`${id}-message`}
                name="message"
                required
                maxLength={5000}
                rows={4}
                placeholder={t('contact.placeholders.message')}
                {...validation}
                className={`${field} resize-none leading-6`}
              />
            </div>
            {/* honeypot: hidden from people and screen readers; bots that fill it are dropped */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this empty
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex items-center gap-2 rounded-lg bg-cta px-5 py-2.5 text-[13px] font-semibold text-on-cta transition-colors hover:bg-cta-hover disabled:opacity-70"
              >
                {status === 'sent' ? <CheckCircle2 size={15} /> : configured ? <Send size={15} /> : <Mail size={15} />}
                {status === 'sending' ? t('contact.sending') : status === 'sent' ? t('contact.sent') : configured ? t('contact.submit') : t('contact.submitMail')}
              </button>
              <p role="status" aria-live="polite" className={`min-h-4 text-[12px] ${status === 'error' ? 'text-red-400' : 'text-faint'}`}>
                {status === 'sent' && t('contact.sentNote')}
                {status === 'error' && t(`contact.errors.${reason}`, { email: socials.email })}
                {status === 'mailto' && t('contact.mailtoHint', { email: socials.email })}
              </p>
              {status === 'error' && reason !== 'spam' && (
                <button type="button" onClick={sendByEmailInstead} className="basis-full text-left text-[12px] font-medium text-primary underline-offset-2 hover:underline">
                  {t('contact.errorFallback')}
                </button>
              )}
              {configured && <p id={`${id}-privacy`} className="basis-full text-[11.5px] leading-5 text-faint">{t('contact.privacy')}</p>}
              {!configured && status === 'idle' && <p className="basis-full text-[12px] text-faint">{t('contact.fallbackNote')}</p>}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
