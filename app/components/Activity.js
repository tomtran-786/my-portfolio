'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import chineseProgress from '../../data/chinese-progress.json'

const GITHUB_USERNAME = 'tomtran-786'
const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`
const XOMDATA_REPO_URL = `${GITHUB_URL}/xomdata-practice`
const XOMDATA_README_URL =
  'https://raw.githubusercontent.com/tomtran-786/xomdata-practice/main/README.md'

const FALLBACK_PRACTICE_STATS = {
  total: 64,
  python: 37,
  sql: 27,
  easy: 47,
  medium: 17,
  updatedAt: '2026-08-17',
}

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.16 },
  transition: { duration: 0.5, ease: 'easeOut' },
}

function parsePracticeStats(readme) {
  const total = Number(readme.match(/\*\*(\d+)\*\* problems solved/)?.[1])
  const python = readme.match(/\| Python \|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|/)
  const sql = readme.match(/\| SQL \|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*(\d+)\s*\|/)
  const updatedAt = readme.match(/last update (\d{4}-\d{2}-\d{2})/)?.[1]

  if (!total || !python || !sql) return FALLBACK_PRACTICE_STATS

  return {
    total,
    python: Number(python[3]),
    sql: Number(sql[3]),
    easy: Number(python[1]) + Number(sql[1]),
    medium: Number(python[2]) + Number(sql[2]),
    updatedAt: updatedAt || FALLBACK_PRACTICE_STATS.updatedAt,
  }
}

const CHINESE_STAT_META = [
  { key: 'currentStreak', icon: 'ti-flame', label: 'Current streak' },
  { key: 'longestStreak', icon: 'ti-trophy', label: 'Longest streak' },
  { key: 'totalReviews', icon: 'ti-repeat', label: 'Total reviews' },
]

function formatSyncDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function GitHubPanel() {
  const [chartError, setChartError] = useState(false)

  return (
    <motion.article className="pf-activity-panel" {...fadeUp}>
      <div className="pf-activity-panel-header">
        <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="pf-activity-identity">
          <i className="ti ti-brand-github" aria-hidden="true" />
          <span>
            <strong>GitHub stats</strong>
            <small>@{GITHUB_USERNAME}</small>
          </span>
        </a>
        <span className="pf-live-badge">
          <span aria-hidden="true" /> Live data
        </span>
      </div>

      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noreferrer"
        className="pf-contribution-panel"
      >
        <div className="pf-subpanel-heading">
          <h3>Contribution activity</h3>
          <i className="ti ti-arrow-up-right" aria-hidden="true" />
        </div>
        {chartError ? (
          <p className="pf-activity-fallback">
            Contribution calendar is temporarily unavailable. View profile on GitHub.
          </p>
        ) : (
          <div className="pf-contribution-scroll">
            {/* The chart is a public SVG generated from GitHub's contribution data. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://ghchart.rshah.org/0c498f/${GITHUB_USERNAME}`}
              alt={`${GITHUB_USERNAME}'s GitHub contribution calendar for the last year`}
              width="828"
              height="128"
              loading="lazy"
              className="pf-contribution-image"
              onError={() => setChartError(true)}
            />
          </div>
        )}
      </a>
    </motion.article>
  )
}

function PracticePanel() {
  const [practiceStats, setPracticeStats] = useState(FALLBACK_PRACTICE_STATS)
  const [isLive, setIsLive] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetch(XOMDATA_README_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('README request failed')
        return response.text()
      })
      .then((readme) => {
        setPracticeStats(parsePracticeStats(readme))
        setIsLive(true)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setIsLive(false)
      })

    return () => controller.abort()
  }, [])

  const solvedBreakdown = useMemo(
    () => [
      { name: 'Python', value: practiceStats.python, color: '#3572a5' },
      { name: 'SQL', value: practiceStats.sql, color: '#e38c00' },
    ],
    [practiceStats],
  )

  return (
    <motion.article className="pf-activity-panel pf-practice-panel" {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.08 }}>
      <div className="pf-activity-panel-header">
        <a href={XOMDATA_REPO_URL} target="_blank" rel="noreferrer" className="pf-activity-identity">
          <i className="ti ti-terminal-2" aria-hidden="true" />
          <span>
            <strong>Xom Data practice</strong>
            <small>SQL &amp; Python problem solving</small>
          </span>
        </a>
        <span className="pf-live-badge">
          <span aria-hidden="true" /> {isLive ? 'Synced from repo' : 'Latest snapshot'}
        </span>
      </div>

      <div className="pf-practice-layout">
        <div className="pf-practice-total">
          <span className="pf-practice-number">{practiceStats.total}</span>
          <strong>Problems solved</strong>
          <small>Last updated {practiceStats.updatedAt}</small>
        </div>

        <div className="pf-practice-breakdown">
          {solvedBreakdown.map((item) => (
            <div className="pf-practice-language" key={item.name}>
              <div>
                <span style={{ background: item.color }} aria-hidden="true" />
                <strong>{item.name}</strong>
              </div>
              <span>{item.value} solutions</span>
            </div>
          ))}
          <div className="pf-practice-levels">
            <span><strong>{practiceStats.easy}</strong> Easy</span>
            <span><strong>{practiceStats.medium}</strong> Medium</span>
          </div>
        </div>

        <a href={XOMDATA_REPO_URL} target="_blank" rel="noreferrer" className="pf-activity-cta">
          Explore solutions <i className="ti ti-arrow-up-right" aria-hidden="true" />
        </a>
      </div>
    </motion.article>
  )
}

function ChineseLearningPanel() {
  const { stats, lastUpdated } = chineseProgress

  return (
    <motion.article className="pf-activity-panel" {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.16 }}>
      <div className="pf-activity-panel-header">
        <div className="pf-activity-identity">
          <i className="ti ti-cards" aria-hidden="true" />
          <span>
            <strong>Chinese learning</strong>
            <small>Anki flashcard progress</small>
          </span>
        </div>
        <span className="pf-live-badge">
          <span aria-hidden="true" /> Synced {formatSyncDate(lastUpdated)}
        </span>
      </div>

      <div className="pf-activity-stat-grid">
        {CHINESE_STAT_META.map((item) => (
          <div className="pf-activity-stat" key={item.key}>
            <i className={`ti ${item.icon}`} aria-hidden="true" />
            <strong>{stats[item.key].toLocaleString()}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </motion.article>
  )
}

export default function Activity() {
  return (
    <section id="activity" className="pf-section" style={{ position: 'relative', zIndex: 5 }}>
      <div className="pf-section-heading">
        <h2 className="pf-section-title">
          My activity
        </h2>
        <p className="pf-section-subtitle pf-section-context">
          Coding stats, contributions, and daily learning streaks
        </p>
      </div>

      <div className="pf-activity-row">
        <GitHubPanel />
        <PracticePanel />
        <ChineseLearningPanel />
      </div>
    </section>
  )
}
