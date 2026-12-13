'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import TiltCard from './TiltCard'
import useScrollLock from '../hooks/useScrollLock'
import useFocusTrap from '../hooks/useFocusTrap'

// Ease-out không vọt quá đích. Bản gốc dùng easing nảy (0.34, 1.56, 0.64, 1),
// Impeccable xếp vào "bounce/elastic easing" nên đã thay.
const ENTER_EASE = [0.22, 1, 0.36, 1]
const MAX_CARD_TAGS = 3

const toolLogos = {
  'Stata': '/logos/stata.svg',
  'Python': '/logos/python.svg',
  'Excel': '/logos/excel.svg',
  'Looker Studio': '/logos/looker.svg',
  'NotebookLM': '/logos/notebooklm.svg',
  'Gemini': '/logos/gemini.svg',
  'Powerpoint': '/logos/powerpoint.svg',
  'Next.js': '/logos/nextjs.svg',
  'React': '/logos/react.svg',
  'Tailwind': '/logos/tailwind.svg',
  'Prisma': '/logos/prisma.svg',
  'Supabase': '/logos/supabase.svg',
  'TypeScript': '/logos/typescript.svg',
}

function evidenceLabel(url) {
  if (!url) return null
  if (url.includes('drive.google.com') || url.includes('docs.google.com') || url.endsWith('.pdf')) return 'Deck'
  if (url.includes('github.com')) return 'GitHub'
  if (url.includes('datastudio.google.com') || url.includes('lookerstudio.google.com')) return 'Dashboard'
  return 'Live site'
}

function evidenceFor(proj) {
  return [...new Set([proj.link, proj.githubLink, proj.dashboardLink].map(evidenceLabel).filter(Boolean))]
}

export const projects = [
  {
    id: 1,
    category: 'Investment Analysis',
    featured: true,
    mark: 'Recommended for AGBA 2026 Proceedings',
    title: 'Unpacking the "Black Box": The Multidimensional Impact of Institutional Quality on Bilateral Services Trade',
    desc: 'This paper examines the impact of institutional quality and cultural distance on global services trade within a gravity model framework.',
    image: "/projects/research.png",
    highlights: ['77 countries panel', 'Gravity Model', 'PPML','Finance', 'International Trade'],
    tags: ['Stata', 'Python'],
    link: 'https://drive.google.com/file/d/19NL0Z4VLhkoKpsxZJSJYtplDTQBO8iGA/view?usp=drive_link',
  },
  {
    id: 2,
    category: 'Market Research',
    title: 'Mindflow: Market Analysis',
    desc: 'Competitive landscape study with customer segmentation and growth projections.',
    image: "/projects/mindflow.png",
    highlights: ['Customer segmentation', 'Growth projections', 'Competitive landscape', 'Business Model Analysis', 'Cost-Benefit Analysis'],
    tags: ['NotebookLM', 'Excel', 'Gemini'],
    link: 'https://drive.google.com/file/d/1OwGnORnC7wxXaYlUFP-ephV0sCxtBsXk/view?usp=sharing',
  },
  {
    id: 3,
    category: 'Data Analysis',
    featured: true,
    title: 'Phun Xam Vic',
    desc: 'Automated ETL pipeline pulling live market data into structured dashboards.',
    image: '/projects/phun-xam-vic.png',
    highlights: ['Live market data', 'Automated ETL', 'Structured dashboards'],
    tags: ['Python', 'Excel', 'Looker Studio'],
    link: 'https://github.com/tomtran-786/Phun-Xam-Vic---Data-Analysis/tree/main',
    dashboardLink: 'https://datastudio.google.com/u/0/reporting/19939443-e921-49d9-948d-03b4d663c5da/page/jQvqF',
  },
  {
    id: 4,
    category: 'Market Research',
    title: 'SME Lending and Transactional Data as a moat',
    desc: 'A deep landscape and competitor analysis adopted from a VNG assignment during my job application as a Strategic Finance Intern.',
    image: '/projects/vng.jpg',
    highlights: ['Landscape Analysis', 'Competitor Analysis', 'Credit lending'],
    tags: ['NotebookLM', 'Powerpoint'],
    link: 'https://drive.google.com/file/d/1Vkv03y4sedCX6xB1TBuW9aGCMyBeBEg4/view?usp=sharing'
  },
  {
    id: 5,
    category: 'Consulting Case',
    title: 'Cosmo Launch: Winning Sensory-First Premium',
    desc: 'A data-driven NPD launch plan for Cosmo, a sensory-first premium product in 2026 adopted from a Unilever assignment during my job application as a CSP Planning Intern.',
    image: '/projects/unilever.jpg',
    highlights: ['Landscape Analysis', 'Competitor Analysis', 'Product Launch Strategy'],
    tags: ['NotebookLM', 'Powerpoint'],
    link: 'https://drive.google.com/file/d/14W1O3aFSrPmrmwhGcCrI3XILGVEWKwcp/view?usp=drive_link'
  },
  {
    id: 6,
    category: 'Product Management',
    title: 'Chemistery: Chemistry Course Platform',
    desc: 'An e-learning platform I built end to end for a chemistry instructor preparing students for the national gifted student exam. I designed and set up the database, built the site, and shipped the payment and checkout flow.',
    image: '/projects/chemistery.png',
    highlights: ['Database design', 'Payment & checkout', 'Course catalog', 'Order management'],
    tags: ['Next.js', 'React', 'Tailwind', 'Prisma', 'Supabase', 'Looker Studio'],
    link: 'https://chemisteryacademy.com/courses',
    githubLink: 'https://github.com/trungkt2006/portfolio-app/tree/codex/public-data-solution',
  },
  {
    id: 9,
    category: 'Product Management',
    title: 'HDI Research Center',
    desc: 'A research training and publication platform built end to end for Dr. Cong Tam Trinh. I designed and set up the database, built the site, and delivered the consultation and course enrollment flow.',
    image: '/projects/hdi-research-center.png',
    highlights: ['Database design', 'Payment & checkout', 'Course catalog', 'Order management'],
    tags: ['Next.js', 'React', 'Tailwind', 'Prisma', 'Supabase', 'Looker Studio'],
    link: 'https://hdiresearchcenter.com/',
    githubLink: 'https://github.com/tomtran-786/HDI-web',
  },
  {
    id: 7,
    category: 'Learning',
    title: 'Xom Data Practice Portfolio',
    desc: 'A version-controlled collection of SQL and Python solutions, organized by language and difficulty to document consistent problem-solving practice.',
    image: '/projects/xomdata-practice.svg',
    highlights: ['SQL problem solving', 'Python practice', 'Difficulty-based structure', 'Documented learning progress'],
    tags: ['Python', 'SQL', 'GitHub'],
    link: 'https://github.com/tomtran-786/xomdata-practice',
  },
  {
    id: 8,
    category: 'Consulting Case',
    featured: true,
    title: 'UniSweet FY2024 Performance Review',
    desc: 'An end-to-end Finance Business Partner case that turns raw market, sales, and P&L data into an executive performance review and action plan.',
    image: '/projects/unisweet-performance-review.png',
    highlights: ['Sales & P&L analysis', 'Market diagnostics', 'Financial storytelling', 'Leadership action plan'],
    tags: ['Python', 'Excel', 'Powerpoint'],
    link: 'https://github.com/tomtran-786/Unisweet---Sales-and-Financial-Analysis',
  },
  {
    id: 10,
    category: 'Investment Analysis',
    featured: true,
    title: 'Intel vs AMD: A Walk-through for the Long-Term Investor',
    desc: 'A head-to-head comparison of AMD and Intel from SEC filings (FY2020-25) across growth, margins, efficiency, leverage, returns and valuation, ending in a verdict. Educational analysis, not investment advice.',
    image: '/projects/intel-vs-amd.png',
    highlights: ['SEC EDGAR filings', 'FY2020-25 head-to-head', 'Peer median of 10 chip companies', 'Valuation multiples'],
    tags: ['Python', 'Excel', 'Powerpoint'],
    link: 'https://drive.google.com/file/d/1EQGRDa7ie2LYfg0n_LP1x2-EdStgvHET/view?usp=drive_link',
  },
  {
    id: 11,
    category: 'Investment Analysis',
    featured: true,
    title: 'A Balanced Global Portfolio for a Taiwanese Investor',
    desc: 'A USD 1,000,000, 3-year, moderate-risk mandate built from 7 securities across 4 markets (Global, US, Taiwan, Vietnam). Covers margin trading, ETF vs stock analysis, risk and return, correlation, CAPM and a multifactor check, ending in a final recommendation.',
    image: '/projects/global-portfolio-taiwan.png',
    highlights: ['7 securities, 4 markets', 'CAPM expected return 9.79%', 'Margin-call example', 'Multifactor analysis'],
    tags: ['Python', 'Excel', 'Powerpoint'],
    link: 'https://drive.google.com/file/d/15WtTTL_V16KmT11sF6SFg_27idrxrqQQ/view?usp=drivesdk',
  },
  {
    id: 13,
    category: 'Investment Analysis',
    featured: true,
    title: "Financial Constraints and ESG Performance in Taiwan's Food Industry",
    desc: 'A research project testing whether financial constraints affect the ESG scores of food firms listed on the TWSE over 2016-2025. It builds a firm-year panel from TEJ data, measures constraints with the Hadlock-Pierce SA index, and compares fixed and random effects with robustness checks.',
    image: '/projects/esg-taiwan-food-industry.jpg',
    highlights: ['TWSE food firms, 2016-2025', 'Hadlock-Pierce SA index', 'Fixed vs random effects (Hausman, Mundlak)', 'TEJ panel data'],
    tags: ['Python', 'Excel', 'Powerpoint'],
    link: 'https://drive.google.com/file/d/1glo_uIeAfsk9tESWXjkAVQbHQJD7kkFT/view?usp=drive_link',
    githubLink: 'https://github.com/tomtran-786/ESG-and-TW-Food-Industry',
  },
  {
    id: 12,
    category: 'Learning',
    title: 'Resale Price Assistant: A Chatbot Built on Loss Aversion',
    desc: 'A pricing chatbot for the moment before an item is listed. It asks about a used item from photos and short questions, finds comparable listings, and shows the market median first. The seller then commits to their own price, and the assistant sets it against the market with a suggested price and where to sell.',
    image: '/projects/bias-chatbot.svg',
    highlights: ['Loss aversion (Novemsky & Kahneman, 2005)', 'Live market lookup with verified listings', 'Commit-then-compare price flow', 'Free-tier Gemini model fallback chain'],
    tags: ['Next.js', 'TypeScript', 'React', 'Tailwind', 'Gemini', 'Tavily'],
    link: 'https://bias-chatbot.vercel.app/',
    githubLink: 'https://github.com/tomtran-786/bias-chatbot',
  },
  {
    id: 14,
    category: 'Investment Analysis',
    featured: true,
    title: 'The Collapse of China Evergrande',
    desc: "A five-person group project for an International Asset Management course on how Evergrande's default reached international portfolios. It traces the causes and the spillover into global markets, models a US$100M portfolio, reviews the public warning signs and proposes risk measures.",
    image: '/projects/evergrande-collapse.jpg',
    highlights: ['Credit contagion', 'Illustrative US$100M portfolio', '3333.HK volatility and beta', 'Seven early red flags', 'Country risk'],
    tags: ['Powerpoint'],
    link: '/documents/evergrande-collapse-group4.pdf',
  }
]

// Featured là cờ chọn tay (project.featured), không phải category.
const FEATURED = 'Featured'
const categoryList = [FEATURED,'Investment Analysis', 'Market Research', 'Data Analysis', 'Consulting Case', 'Product Management', 'Learning']

// Tag công cụ: dùng primitive .tag chung (một sắc xanh), giữ logo nhỏ nếu có.
function ToolTag({ tag }) {
  const logo = toolLogos[tag]
  return (
    <span className="tag">
      {logo && <Image src={logo} alt="" width={14} height={14} style={{ objectFit: 'contain' }} />}
      {tag}
    </span>
  )
}

// Nhãn thành tựu của dự án (project.mark), chỉ hiện khi dự án có.
function ProjectMark({ mark }) {
  return (
    <span className="tag pf-project-mark">
      <i className="ti ti-award" aria-hidden="true" />
      {mark}
    </span>
  )
}

// Card với hover state nội bộ
function ProjectCard({ proj, index, onClick }) {
  const [hovered, setHovered] = useState(false)
  const evidence = evidenceFor(proj)

  return (
    <TiltCard style={{ height: '100%' }}>
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: ENTER_EASE }}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick()
        }
      }}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={`View details for ${proj.title}${proj.mark ? `. ${proj.mark}` : ''}`}
      className="pf-project-card"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      // `y` phải nằm ở whileHover chứ không phải animate: whileInView ở trên đã
      // khoá y:0 và nó ưu tiên cao hơn animate, nên animate={{y:-8}} bị nuốt —
      // card chưa bao giờ nhấc lên. boxShadow thì chạy vì whileInView không đụng tới.
      whileHover={{ y: -8 }}
      animate={{
        boxShadow: hovered
          ? 'var(--pf-shadow-hover)'
          : '0 0 0 rgba(23,38,54,0)',
      }}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--pf-surface)',
        border: hovered
          ? '1px solid var(--pf-border-strong)'
          : '1px solid var(--pf-border)',
        borderRadius: 'var(--r-md)', overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color 0.2s',
      }}
    >
      {/* Cover image */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: 'var(--pf-surface-muted)', overflow: 'hidden' }}>
        <Image
          src={proj.image}
          alt={proj.title}
          fill
          // .pf-card-grid sập về 1 cột ở <=768px nên card rộng ~100vw; để nguyên
          // 33vw thì trình duyệt tải bản nhỏ hơn 3 lần khung thật -> ảnh mờ.
          sizes="(max-width: 768px) 100vw, 33vw"
          style={{ objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', top: 12, left: 12,
          background: 'var(--pf-brand)', color: 'var(--pf-on-brand)',
          fontSize: 'var(--fs-label)', fontWeight: 600, padding: '2px 10px', borderRadius: 'var(--r-sm)',
        }}>
          {proj.category}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1rem 1.2rem 1.2rem', display: 'flex', flex: 1, flexDirection: 'column' }}>
        {proj.mark && <ProjectMark mark={proj.mark} />}

        {/* Title đổi màu xanh brand khi hover */}
        <h3 style={{
          fontSize: 'var(--fs-h3)', fontWeight: 700,
          color: hovered ? 'var(--pf-brand)' : 'var(--pf-ink)',
          marginBottom: '0.5rem',
          lineHeight: 1.4,
          transition: 'color 0.2s ease',
        }}>
          {proj.title}
        </h3>

        <p style={{ fontSize: 'var(--fs-small)', color: 'var(--pf-text-secondary)', lineHeight: 1.6, marginBottom: '0.6rem' }}>
          {proj.desc}
        </p>

        {evidence.length > 0 && (
          <p className="pf-project-evidence">
            <i className="ti ti-file-check" aria-hidden="true" />
            <span>{evidence.join(' · ')}</span>
          </p>
        )}

        {/* Tags với primitive .tag */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto' }}>
          {proj.tags.slice(0, MAX_CARD_TAGS).map(tag => <ToolTag key={tag} tag={tag} />)}
          {proj.tags.length > MAX_CARD_TAGS && (
            <span className="tag">
              +{proj.tags.length - MAX_CARD_TAGS}
            </span>
          )}
        </div>
      </div>

    </motion.div>
    </TiltCard>
  )
}

export default function Projects() {
  const [active, setActive] = useState(FEATURED)
  const [selected, setSelected] = useState(null)
  const [portalTarget, setPortalTarget] = useState(null)

  // Chỉ lấy document.body sau khi hydrate. Modal được portal ra ngoài
  // section#projects để --z-modal không bị kẹt trong stacking context z-index: 5.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPortalTarget(document.body))
    return () => cancelAnimationFrame(frame)
  }, [])

  useScrollLock(Boolean(selected))
  const modalRef = useFocusTrap(Boolean(selected))

  // Đóng modal khi click nav hoặc nhấn Escape.
  // KHÔNG đóng theo sự kiện scroll: trên iOS Safari lớp phủ không chặn được
  // thao tác chạm, nên cú vuốt đầu tiên để đọc tiếp nội dung modal lại làm trang
  // nền cuộn -> scroll bắn -> modal tự biến mất giữa chừng.
  useEffect(() => {
    if (!selected) return
    const handleNavClick = (e) => { if (e.target.closest('nav')) setSelected(null) }
    const handleKeyDown = (e) => { if (e.key === 'Escape') setSelected(null) }
    document.addEventListener('click', handleNavClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('click', handleNavClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [selected])

  const matches = (cat) => (p) => cat === FEATURED ? Boolean(p.featured) : p.category === cat
  const filtered = projects.filter(matches(active))

  // Đếm số project theo tab
  const countFor = (cat) => projects.filter(matches(cat)).length

  return (
    <section id="projects" className="pf-section" style={{ position: 'relative', zIndex: 5 }}>
      <style>{`
        .pf-project-card:focus-visible {
          outline: 3px solid var(--pf-accent);
          outline-offset: 4px;
        }
      `}</style>

      {/* Header */}
      <div className="pf-section-heading">
        <h2 className="pf-section-title">
          My work
        </h2>
        <p className="pf-section-subtitle pf-section-context">
          Investment analysis, market research, and data projects, each with its deck, dashboard, or code
        </p>
      </div>

      {/* Filter tabs với bộ đếm */}
      <div className="pf-filter-row" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: '2.5rem' }}>
        {categoryList.map(cat => {
          const count = countFor(cat)
          const isActive = active === cat
          return (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              aria-pressed={isActive}
              style={{
                minHeight: 40, padding: '0 16px', borderRadius: 'var(--r-pill)', fontSize: 'var(--fs-label)', fontWeight: 600,
                cursor: 'pointer', border: isActive ? '1px solid var(--pf-brand)' : '1px solid transparent',
                background: isActive ? 'var(--pf-brand)' : 'var(--pf-bg-soft)',
                color: isActive ? 'var(--pf-on-brand)' : 'var(--pf-brand)',
                transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}
            >
              {cat}
              <span style={{ fontWeight: 500, opacity: 0.75, fontVariantNumeric: 'tabular-nums' }}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Grid */}
      <div className="pf-card-grid">
        {filtered.map((proj, i) => (
          <ProjectCard
            key={proj.id}
            proj={proj}
            index={i}
            onClick={() => setSelected(proj)}
          />
        ))}
      </div>

      {/* Portal giữ AnimatePresence mounted để exit animation vẫn chạy khi đóng. */}
      {portalTarget && createPortal(
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              style={{
                position: 'fixed', inset: 0, background: 'var(--pf-overlay)',
                display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                zIndex: 'var(--z-modal)', padding: '2rem', overflowY: 'auto',
              }}
            >
              <motion.div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-label={selected.title}
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.25 }}
                onClick={e => e.stopPropagation()}
                style={{
                  background: 'var(--pf-surface)', borderRadius: 'var(--r-lg)', overflow: 'hidden',
                  maxWidth: 680, width: '100%',
                  margin: 'auto 0',
                  border: '1px solid var(--pf-border)',
                  boxShadow: 'var(--pf-modal-shadow)',
                  fontFamily: 'var(--font-portfolio)',
                }}
              >
              {/* Modal image */}
              <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: 'var(--pf-surface-muted)' }}>
                <Image src={selected.image} alt={selected.title} fill sizes="680px" style={{ objectFit: 'cover' }} />
              </div>

              {/* Modal content */}
              <div style={{ padding: '1.5rem 2rem 2rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: '0.8rem' }}>
                  <div style={{
                    background: 'var(--pf-brand)', color: 'var(--pf-on-brand)',
                    fontSize: 'var(--fs-label)', fontWeight: 600, padding: '2px 10px',
                    borderRadius: 'var(--r-sm)',
                  }}>
                    {selected.category}
                  </div>
                  {selected.mark && <ProjectMark mark={selected.mark} />}
                </div>

                <h3 style={{ fontSize: 'var(--fs-modal-title)', fontWeight: 700, color: 'var(--pf-ink)', marginBottom: '0.6rem', lineHeight: 1.4 }}>
                  {selected.title}
                </h3>
                <p style={{ fontSize: 'var(--fs-body)', color: 'var(--pf-text)', lineHeight: 1.65, marginBottom: '1.5rem' }}>
                  {selected.desc}
                </p>

                {/* Key highlights */}
                <div style={{ marginBottom: '1.2rem' }}>
                  <h4 style={{ fontSize: 'var(--fs-label)', fontWeight: 700, color: 'var(--pf-ink)', marginBottom: '0.6rem' }}>
                    Key highlights
                  </h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {selected.highlights.map(h => (
                      <span key={h} style={{
                        fontSize: 'var(--fs-label)', fontWeight: 600, color: 'var(--pf-ink)',
                        background: 'var(--pf-bg-soft)',
                        borderRadius: 'var(--r-sm)', padding: '4px 10px',
                      }}>{h}</span>
                    ))}
                  </div>
                </div>

                {/* Tech stack với màu */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: 'var(--fs-label)', fontWeight: 700, color: 'var(--pf-ink)', marginBottom: '0.6rem' }}>
                    Tech stack
                  </h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {selected.tags.map(tag => <ToolTag key={tag} tag={tag} />)}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <a
                    href={selected.link}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary"
                  >
                    {selected.link?.includes('github.com') ? (
                      <>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
                        View on GitHub
                      </>
                    ) : (
                      <>View project <i className="ti ti-external-link" aria-hidden="true" /></>
                    )}
                  </a>
                  {selected.dashboardLink && (
                    <a
                      href={selected.dashboardLink}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--secondary"
                    >
                      View dashboard <i className="ti ti-chart-bar" aria-hidden="true" />
                    </a>
                  )}
                  {selected.githubLink && (
                    <a
                      href={selected.githubLink}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn--secondary"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/></svg>
                      View on GitHub
                    </a>
                  )}
                  <button
                    onClick={() => setSelected(null)}
                    className="btn"
                    style={{ background: 'transparent', color: 'var(--pf-text-secondary)', marginLeft: 'auto' }}
                  >
                    Close
                  </button>
                </div>
              </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        portalTarget
      )}
    </section>
  )
}
