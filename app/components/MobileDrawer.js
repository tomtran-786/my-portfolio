'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import useScrollLock from '../hooks/useScrollLock'
import useFocusTrap from '../hooks/useFocusTrap'

// Drawer dùng chung cho cả hai trang, nên nhãn a11y cũng phải theo ngôn ngữ của
// trang: portfolio "/" là tiếng Anh (<html lang="en">), /teaching là tiếng Việt.
const themes = {
  portfolio: {
    bg: 'var(--pf-surface)',
    border: 'var(--pf-border)',
    text: 'var(--pf-ink)',
    accent: 'var(--pf-brand-deep)',
    accentSolid: 'var(--pf-accent)',
    fontFamily: 'var(--font-portfolio)',
    ctaBg: 'var(--pf-brand)',
    ctaColor: 'var(--pf-on-brand)',
    hoverBg: 'var(--pf-brand-soft)',
    menuLabel: 'Menu',
    closeLabel: 'Close menu',
  },
  teaching: {
    bg: 'var(--teach-surface)',
    border: 'var(--teach-border)',
    text: 'var(--teach-ink)',
    accent: 'var(--teach-brand-deep)',
    accentSolid: 'var(--teach-brand)',
    fontFamily: 'var(--font-portfolio)',
    ctaBg: 'var(--teach-brand)',
    ctaColor: 'var(--teach-on-brand)',
    hoverBg: 'var(--teach-brand-soft)',
    menuLabel: 'Menu',
    closeLabel: 'Đóng menu',
  },
}

export default function MobileDrawer({ open, onClose, links, cta, theme = 'portfolio' }) {
  const t = themes[theme]
  const closeBtnRef = useRef(null)
  const pathname = usePathname()
  // Anchors are relative to whichever page they were designed for: "/" for the
  // portfolio nav, "/teaching" for the teaching nav. Off that page, rewrite
  // "#section" to "<basePath>#section" so the link navigates there instead of
  // silently no-op'ing (or, for portfolio, jumping to the wrong page).
  const basePath = theme === 'teaching' ? '/teaching' : '/'
  const isHome = pathname === basePath

  // onClose là arrow tạo mới mỗi lần parent render. Trước đây nó nằm trong dep
  // array của effect khoá cuộn: parent re-render khi drawer đang mở -> effect
  // chạy lại -> lần này prevOverflow đọc được chính là 'hidden' -> đóng drawer
  // khôi phục lại 'hidden' và trang kẹt không cuộn được nữa.
  useScrollLock(open)
  const drawerRef = useFocusTrap(open, closeBtnRef)

  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const resolveHref = (href) => (href?.startsWith('#') && !isHome ? `${basePath}${href}` : href)

  const handleLinkClick = (link) => (e) => {
    if (link.onClick) {
      link.onClick(e)
      onClose?.()
      return
    }
    if (link.href?.startsWith('#') && isHome) {
      e.preventDefault()
      const id = link.href.replace('#', '')
      onClose?.()
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (id === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          } else {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
          }
        })
      })
      return
    }
    onClose?.()
  }

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.55)',
          backdropFilter: open ? 'blur(2px)' : 'none',
          WebkitBackdropFilter: open ? 'blur(2px)' : 'none',
          zIndex: 'var(--z-drawer-backdrop)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          visibility: open ? 'visible' : 'hidden',
          transition: 'opacity 0.25s ease, visibility 0.25s ease',
        }}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.menuLabel}
        aria-hidden={!open}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 'min(84vw, 320px)',
          background: t.bg,
          borderLeft: `0.5px solid ${t.border}`,
          zIndex: 'var(--z-drawer)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-16px 0 48px rgba(0,0,0,0.35)',
          fontFamily: t.fontFamily,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1), visibility 0.35s linear',
          pointerEvents: open ? 'auto' : 'none',
          visibility: open ? 'visible' : 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '1rem 1.25rem',
            borderBottom: `0.5px solid ${t.border}`,
          }}
        >
          <button
            ref={closeBtnRef}
            onClick={onClose}
            aria-label={t.closeLabel}
            style={{
              background: 'transparent',
              border: 'none',
              color: t.text,
              cursor: 'pointer',
              padding: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '0.75rem 0.5rem',
            gap: 2,
            overflowY: 'auto',
          }}
        >
          {links.map((link) => (
            <a
              key={link.href + link.label}
              href={resolveHref(link.href)}
              onClick={handleLinkClick(link)}
              tabIndex={open ? 0 : -1}
              style={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 52,
                padding: '0 1rem',
                color: t.text,
                textDecoration: 'none',
                fontSize: 17,
                fontWeight: 500,
                borderRadius: 'var(--r-md)',
                transition: 'background-color 0.2s, color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = t.hoverBg
                e.currentTarget.style.color = t.accent
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = t.text
              }}
            >
              {link.label}
              {link.suffix ? (
                <>
                  {' '}
                  <span aria-hidden="true">{link.suffix}</span>
                </>
              ) : null}
            </a>
          ))}
        </nav>

        {cta && (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: '1rem 1.25rem 1.5rem',
              borderTop: `0.5px solid ${t.border}`,
            }}
          >
            {[cta].flat().map((item, index) => (
              <a
                key={item.href}
                href={resolveHref(item.href)}
                download={item.download ?? (item.href?.endsWith('.pdf') ? '' : undefined)}
                lang={item.lang}
                onClick={handleLinkClick(item)}
                tabIndex={open ? 0 : -1}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: index === 0 ? t.ctaBg : 'transparent',
                  border: `1px solid ${index === 0 ? 'transparent' : t.border}`,
                  color: index === 0 ? t.ctaColor : t.accent,
                  textDecoration: 'none',
                  padding: '0.9rem 1.25rem',
                  borderRadius: 9999,
                  fontSize: '1rem',
                  fontWeight: 600,
                  boxShadow: index > 0 ? 'none' : theme === 'teaching' ? 'var(--teach-shadow-hover)' : 'var(--pf-shadow-hover)',
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </aside>
    </>
  )
}
