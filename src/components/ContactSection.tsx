import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Download, FileText, Mail } from 'lucide-react';
import { PROFILE_CONFIG } from '../config/profile.ts';
import { getCopy } from '../i18n/translations.ts';
import type { ContactResponse, ContactStatus, Language } from '../types/portfolio.ts';
import { MagneticButton } from './MagneticButton.tsx';
import { EditorialReveal } from './Reveal.tsx';

interface ContactSectionProps {
  lang: Language;
  onOpenCv: () => void;
}

export function ContactSection({ lang, onOpenCv }: ContactSectionProps) {
  const t = getCopy(lang);
  const [copied, setCopied] = useState(false);

  const [serverMailConfigured, setServerMailConfigured] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState<string>(PROFILE_CONFIG.contact.email);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [responseState, setResponseState] = useState<ContactResponse | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/contact/status')
      .then((res) => (res.ok ? (res.json() as Promise<ContactStatus>) : null))
      .then((status) => {
        if (!active || !status) return;
        setServerMailConfigured(Boolean(status.configured));
        if (status.recipientEmail) {
          setRecipientEmail(status.recipientEmail);
        }
      })
      .catch(() => {
        if (active) setServerMailConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(recipientEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const buildMailtoUrl = (values: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    const cleanSubject = encodeURIComponent(
      values.subject.trim() || `[Portfolio] Contact — ${values.name.trim()}`,
    );
    const bodyText = [
      `${lang === 'fr' ? 'Nom' : 'Name'} : ${values.name.trim()}`,
      `Email : ${values.email.trim()}`,
      '',
      values.message.trim(),
    ].join('\n');
    return `mailto:${recipientEmail}?subject=${cleanSubject}&body=${encodeURIComponent(bodyText)}`;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResponseState(null);

    if (website.trim().length > 0) {
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (
      cleanName.length < 2 ||
      cleanName.length > 120 ||
      !emailPattern.test(cleanEmail) ||
      cleanEmail.length > 160 ||
      cleanSubject.length < 2 ||
      cleanSubject.length > 160 ||
      cleanMessage.length < 10 ||
      cleanMessage.length > 4000
    ) {
      setResponseState({
        ok: false,
        code: 'validation_error',
        message: t.contact.validationError,
      });
      return;
    }

    if (!serverMailConfigured) {
      const mailtoUrl = buildMailtoUrl({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      window.location.href = mailtoUrl;
      setResponseState({
        ok: false,
        code: 'mailto_ready',
        message: t.contact.mailtoOpenedBody,
        mailtoFallback: mailtoUrl,
      });
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          website,
        }),
      });
      const data = (await res.json()) as ContactResponse;
      setResponseState(data);

      if (res.ok && data.ok) {
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      const mailtoUrl = buildMailtoUrl({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      setResponseState({
        ok: false,
        code: 'send_failed',
        message:
          lang === 'fr'
            ? 'Impossible de joindre le serveur. Utilisez votre client email ci-dessous.'
            : 'Unable to reach the server. Please use your email client below.',
        mailtoFallback: mailtoUrl,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 bg-[#141414] text-[#F5F4EF] py-14 md:py-20 border-b border-[#F5F4EF]/15"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-14">
        <EditorialReveal>
          <div className="pb-10 border-b border-[#F5F4EF]/15">
            <p className="font-mono text-xs uppercase tracking-widest text-[#D2F65A] mb-4 tabular-nums">
              {t.contact.index}. Contact
            </p>
            <h2 className="font-display font-extrabold tracking-[-0.04em] leading-[0.9] text-[clamp(2.85rem,7.5vw,6.25rem)] text-[#F5F4EF]">
              <span className="block">{t.contact.headlineLine1}</span>
              <span className="block text-[#D2F65A]">{t.contact.headlineLine2}</span>
            </h2>
            <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-[#E4E4DC]/85">
              {t.contact.intro}
            </p>
          </div>
        </EditorialReveal>

        <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Left Column: Direct Channels & CV */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-7">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-2">
                  {t.contact.emailLabel}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${recipientEmail}`}
                    className="font-display text-xl md:text-2xl font-semibold text-[#F5F4EF] hover:text-[#D2F65A] transition-colors break-all"
                  >
                    {recipientEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 border border-[#F5F4EF]/25 text-xs font-mono text-[#F5F4EF] hover:border-[#D2F65A] hover:text-[#D2F65A] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D2F65A]" aria-hidden="true" />
                        <span>{t.contact.copiedEmail}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.contact.copyEmail}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-2">
                  {t.contact.locationLabel}
                </p>
                <p className="text-base text-[#F5F4EF]">{PROFILE_CONFIG.location.label[lang]}</p>
              </div>

              {PROFILE_CONFIG.contact.phone.visible && PROFILE_CONFIG.contact.phone.number && (
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-2">
                    {t.contact.phoneLabel}
                  </p>
                  <a
                    href={`tel:${PROFILE_CONFIG.contact.phone.number}`}
                    className="font-mono text-sm text-[#F5F4EF] hover:text-[#D2F65A]"
                  >
                    {PROFILE_CONFIG.contact.phone.number}
                  </a>
                </div>
              )}

              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#858580] mb-3">
                  {t.contact.linksLabel}
                </p>
                <div className="flex flex-col gap-2.5 text-sm">
                  <a
                    href={PROFILE_CONFIG.contact.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between py-2.5 border-b border-[#F5F4EF]/15 hover:border-[#D2F65A] hover:text-[#D2F65A] transition-colors"
                  >
                    <span>GitHub — {PROFILE_CONFIG.contact.githubUsername}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>

                  {PROFILE_CONFIG.contact.linkedinUrl && (
                    <a
                      href={PROFILE_CONFIG.contact.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between py-2.5 border-b border-[#F5F4EF]/15 hover:border-[#D2F65A] hover:text-[#D2F65A] transition-colors"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <MagneticButton
                href={`/api/cv.pdf?lang=${lang}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 bg-[#D2F65A] text-[#141414] hover:bg-[#F5F4EF] font-medium text-sm transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t.contact.downloadCv}</span>
              </MagneticButton>

              <button
                type="button"
                onClick={onOpenCv}
                className="inline-flex items-center gap-2 min-h-[46px] px-5 py-3 border border-[#F5F4EF]/30 text-[#F5F4EF] hover:border-[#D2F65A] hover:text-[#D2F65A] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>{t.contact.previewCv}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Verified Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="p-6 md:p-9 border border-[#F5F4EF]/15 bg-[#1B1B1A] space-y-6"
              noValidate
            >
              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#E4E4DC]/80 mb-2"
                  >
                    {t.contact.formName}
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contact.formNamePlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#141414] border border-[#F5F4EF]/20 text-sm text-[#F5F4EF] placeholder:text-[#858580] focus:outline-none focus:border-[#D2F65A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-wider text-[#E4E4DC]/80 mb-2"
                  >
                    {t.contact.formEmail}
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contact.formEmailPlaceholder}
                    className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#141414] border border-[#F5F4EF]/20 text-sm text-[#F5F4EF] placeholder:text-[#858580] focus:outline-none focus:border-[#D2F65A]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#E4E4DC]/80 mb-2"
                >
                  {t.contact.formSubject}
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={t.contact.formSubjectPlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-[#141414] border border-[#F5F4EF]/20 text-sm text-[#F5F4EF] placeholder:text-[#858580] focus:outline-none focus:border-[#D2F65A]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-wider text-[#E4E4DC]/80 mb-2"
                >
                  {t.contact.formMessage}
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  minLength={10}
                  maxLength={4000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.formMessagePlaceholder}
                  className="w-full px-3.5 py-3 bg-[#141414] border border-[#F5F4EF]/20 text-sm text-[#F5F4EF] placeholder:text-[#858580] focus:outline-none focus:border-[#D2F65A] resize-y"
                />
              </div>

              {responseState && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-4 border text-sm space-y-2 ${
                    responseState.ok || responseState.code === 'mailto_ready'
                      ? 'border-[#D2F65A] bg-[#D2F65A]/10 text-[#F5F4EF]'
                      : 'border-[#F5F4EF]/30 bg-[#141414] text-[#F5F4EF]'
                  }`}
                >
                  {responseState.code === 'mailto_ready' && (
                    <p className="font-mono text-xs uppercase tracking-wider text-[#D2F65A]">
                      {t.contact.mailtoOpenedTitle}
                    </p>
                  )}
                  <p className="font-medium">
                    {responseState.ok ? t.contact.sentTitle : responseState.message}
                  </p>
                  {!responseState.ok && responseState.mailtoFallback && (
                    <a
                      href={responseState.mailtoFallback}
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D2F65A] hover:underline underline-offset-4"
                    >
                      <span>{t.contact.openMailto}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-3 bg-[#F5F4EF] text-[#141414] hover:bg-[#D2F65A] text-sm font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {!serverMailConfigured && <Mail className="w-4 h-4" aria-hidden="true" />}
                    <span>
                      {submitting
                        ? t.contact.submitting
                        : serverMailConfigured
                          ? t.contact.submit
                          : t.contact.submitMailto}
                    </span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {!serverMailConfigured && (
                  <p className="font-mono text-[11px] leading-relaxed text-[#E4E4DC]/65">
                    {t.contact.mailtoHint}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
