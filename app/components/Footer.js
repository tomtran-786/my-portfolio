'use client'

// Bố cục phỏng theo footer của "folio" (Ayush Singh) qua bản fork
// MarkPhamm/portfolio_website: lưới 4 cột -> thanh bản quyền.
// Nguồn: https://github.com/ayush013/folio (MIT)
// Copyright (c) 2020-2022 Ayush Singh. Licensed under the MIT License.
//
// Viết lại cho stack của dự án này: inline style thay Tailwind, icon Tabler
// thay bộ /social/*.svg, và bỏ toàn bộ lời gọi analytics (Clarity) của bản gốc.

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const s = {
  heading: {
    fontSize: 'var(--fs-label)',
    fontWeight: 700,
    color: 'var(--pf-ink)',
    marginBottom: '0.75rem',
  },
  link: {
    display: 'block',
    width: 'fit-content',
    fontSize: 'var(--fs-small)',
    color: 'var(--pf-text)',
    textDecoration: 'none',
    padding: '0.3rem 0',
    transition: 'color 0.2s ease',
  },
  body: {
    fontSize: 'var(--fs-small)',
    color: 'var(--pf-text)',
    lineHeight: 1.7,
  },
  muted: {
    fontSize: 'var(--fs-label)',
    color: 'var(--pf-text-secondary)',
    lineHeight: 1.7,
  },
  social: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'var(--pf-brand-soft)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--pf-brand)',
    fontSize: 18,
    textDecoration: 'none',
    transition: 'transform 0.2s ease, background-color 0.2s ease',
  },
}

const EXPLORE = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#projects' },
  { label: 'Activity', href: '#activity' },
  { label: 'Timeline', href: '#experience' },
  { label: 'Education', href: '#education' },
  { label: 'Certifications', href: '#certifications' },
  { label: 'Contact', href: '#contact' },
]

const SOCIALS = [
  { icon: 'ti-brand-linkedin', href: 'https://linkedin.com/in/tran-vo-manh-tuan', label: 'LinkedIn' },
  { icon: 'ti-brand-github', href: 'https://github.com/tomtran-786', label: 'GitHub' },
  { icon: 'ti-mail', href: 'mailto:tomtran.workcontact@gmail.com', label: 'Email' },
]

function scrollToId(e, href, isHome) {
  if (!href.startsWith('#') || !isHome) return
  e.preventDefault()
  document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' })
}

export default function Footer() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const resolveHref = (href) => (href.startsWith('#') && !isHome ? `/${href}` : href)

  return (
    <footer id="footer" style={{ position: 'relative', zIndex: 5 }}>
      <div className="pf-footer-shell">
        <div className="pf-footer-grid">
          {/* 1. Danh tính */}
          <div>
            <div style={{ fontFamily: 'var(--font-portfolio)', fontSize: 20, fontWeight: 700, color: 'var(--pf-brand)', marginBottom: '0.75rem' }}>
              &lt;tomtran/&gt;
            </div>
            <p style={{ ...s.body, maxWidth: '16rem', marginBottom: '0.75rem' }}>
              Turning data into decisions in finance, analytics, and business strategy.
            </p>
            <p style={s.muted}>
              Bachelor of International Business
              <br />
              Foreign Trade University · Ho Chi Minh City
            </p>
          </div>

          {/* 2. Explore */}
          <div>
            <p style={s.heading}>Explore</p>
            {EXPLORE.map((item) => (
              <a
                key={item.label}
                href={resolveHref(item.href)}
                style={s.link}
                onClick={(e) => scrollToId(e, item.href, isHome)}
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* 3. Elsewhere */}
          <div>
            <p style={s.heading}>Elsewhere</p>
            <Link href="/teaching" style={s.link}>
              Teaching
            </Link>
            <a
              href="https://chemisteryacademy.com/courses"
              target="_blank"
              rel="noreferrer"
              style={s.link}
            >
              Chemistery ↗
            </a>
            <a href="https://github.com/tomtran-786" target="_blank" rel="noreferrer" style={s.link}>
              GitHub ↗
            </a>
          </div>

          {/* 4. Connect */}
          <div>
            <p style={s.heading}>Connect with me</p>
            <a
              href="https://calendly.com/tomtran-workcontact"
              target="_blank"
              rel="noreferrer"
              style={s.link}
            >
              Book a coffee chat ↗
            </a>
            <a
              href="/documents/resume-tran-vo-manh-tuan.pdf"
              download="Resume_Tran_Vo_Manh_Tuan.pdf"
              style={s.link}
            >
              Download resume ↓
            </a>
            <a
              href="/documents/resume-tran-vo-manh-tuan-zh.pdf"
              download="Resume_Tran_Vo_Manh_Tuan_ZH.pdf"
              lang="zh-Hant"
              style={{ ...s.link, marginBottom: '0.75rem' }}
            >
              下載中文履歷 ↓
            </a>
            <div style={{ display: 'flex', gap: 10 }}>
              {SOCIALS.map((so) => {
                const isExternal = so.href.startsWith('http')
                return (
                  <a
                    key={so.icon}
                    href={so.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noreferrer' : undefined}
                    aria-label={so.label}
                    className="pf-footer-social"
                    style={s.social}
                  >
                    <i className={`ti ${so.icon}`} aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Thanh bản quyền */}
        <div className="pf-footer-bottom">
          <span>© 2026 Tuan (Tom) Tran</span>
          <span>Built with Next.js &amp; framer-motion</span>
        </div>
      </div>
    </footer>
  )
}
