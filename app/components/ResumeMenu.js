'use client'

import { motion } from 'framer-motion'
import { useEffect, useId, useRef, useState } from 'react'

// Nguồn duy nhất cho hai bản CV: đổi file hoặc tên tải về thì sửa ở đây.
export const RESUMES = [
  {
    lang: 'en',
    href: '/documents/resume-tran-vo-manh-tuan.pdf',
    download: 'Resume_Tran_Vo_Manh_Tuan.pdf',
    menuLabel: 'English',
    label: 'Download resume (English)',
  },
  {
    lang: 'zh-Hant',
    href: '/documents/resume-tran-vo-manh-tuan-zh.pdf',
    download: 'Resume_Tran_Vo_Manh_Tuan_ZH.pdf',
    menuLabel: '中文（繁體）',
    label: '下載中文履歷',
  },
]

// Nút tải CV: bấm vào thì chọn ngôn ngữ. Là disclosure (nút + danh sách link),
// không phải role="menu", nên Tab đi qua các link như bình thường.
export default function ResumeMenu({ label, triggerClassName, ...motionProps }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      className="pf-resume-menu"
      ref={rootRef}
      onBlur={(e) => {
        // relatedTarget rỗng khi Safari bấm chuột vào link: để pointerdown lo
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <motion.button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        {...motionProps}
      >
        <i className="ti ti-download" aria-hidden="true" /> {label}
        <i className="ti ti-chevron-down" aria-hidden="true" />
      </motion.button>
      <ul id={listId} className="pf-resume-menu-list" hidden={!open}>
        {RESUMES.map((resume) => (
          <li key={resume.lang}>
            <a
              href={resume.href}
              download={resume.download}
              lang={resume.lang}
              onClick={() => setOpen(false)}
            >
              {resume.menuLabel}
              <span aria-hidden="true">PDF</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
