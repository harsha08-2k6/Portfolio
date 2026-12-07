import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ExternalLink, RefreshCw } from 'lucide-react'
import {
  loadTrackerState,
  saveTrackerState,
} from '../../../showcase-city/src/services/coding/storageService.js'
import { aggregateCodingState } from '../../../showcase-city/src/services/coding/aggregationService.js'
import { refreshAllPlatforms } from '../../../showcase-city/src/services/coding/codingApi.js'
import { PLATFORM_MAP } from '../../../showcase-city/src/services/coding/platformRegistry.js'
import './CodingDashboard.css'

const PAGE_SIZE = 15

function formatDate(iso) {
  if (!iso) return '--'
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return '--'
  }
}

export default function AllProblems({ onBack, navigateToSection }) {
  const [trackerState, setTrackerState] = useState(() => loadTrackerState())
  const [isSyncing, setIsSyncing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [sortBy, setSortBy] = useState('date_desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const summary = useMemo(() => aggregateCodingState(trackerState), [trackerState])

  const handleRefresh = useCallback(async () => {
    setIsSyncing(true)
    const result = await refreshAllPlatforms(trackerState)
    if (result.succeededIds.length > 0) {
      setTrackerState(result.nextState)
      saveTrackerState(result.nextState)
    }
    setIsSyncing(false)
  }, [trackerState])

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = (summary.uniqueProblems || []).filter((p) => {
      if (platformFilter !== 'all' && !(p.platforms || [p.platform]).includes(platformFilter)) {
        return false
      }
      if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) {
        return false
      }
      if (q) {
        const hay = `${p.problemName} ${p.problemId}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    const diffRank = { Easy: 1, Medium: 2, Hard: 3, Unknown: 4 }
    return [...list].sort((a, b) => {
      if (sortBy === 'name_asc') {
        return String(a.problemName).localeCompare(String(b.problemName))
      }
      if (sortBy === 'diff_asc') {
        return (diffRank[a.difficulty] || 4) - (diffRank[b.difficulty] || 4)
      }
      if (sortBy === 'diff_desc') {
        return (diffRank[b.difficulty] || 4) - (diffRank[a.difficulty] || 4)
      }
      const da = a.solvedAt ? Date.parse(a.solvedAt) : 0
      const db = b.solvedAt ? Date.parse(b.solvedAt) : 0
      return sortBy === 'date_asc' ? da - db : db - da
    })
  }, [summary.uniqueProblems, searchQuery, platformFilter, difficultyFilter, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visibleProblems = filteredProblems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  )

  return (
    <div className="all-projects-page">
      <div className="section-inner">
        {/* Breadcrumbs */}
        <div className="details-breadcrumbs">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              if (navigateToSection) navigateToSection('hero')
              else onBack()
            }}
          >
            // Home
          </a>
          <span>//</span>
          <span style={{ color: 'var(--white)' }}>All Problems</span>
        </div>

        {/* Header */}
        <div className="projects-header-grid" style={{ marginBottom: '3rem' }}>
          <div className="projects-header-left slash-reveal reveal-left visible">
            <span className="slash-prefix">//</span>
            <span className="reveal-text-wrap">
              <span className="reveal-text-content">Coding Arena</span>
            </span>
          </div>
          <div className="projects-header-right reveal-up visible">
            <h2>All Solved<br />Problems</h2>
          </div>
        </div>

        <div className="projects-divider reveal-left visible" style={{ marginBottom: '2.5rem' }}>
          &lt;/
          <span className="projects-divider-line" />
          &gt;
        </div>

        {/* Toolbar Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', marginBottom: '1.25rem' }}>
          <button
            type="button"
            className="coding-btn primary"
            onClick={handleRefresh}
            disabled={isSyncing}
          >
            <RefreshCw size={13} className={isSyncing ? 'coding-spin' : ''} />
            {isSyncing ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" className="coding-btn" onClick={onBack}>
            <ArrowLeft size={13} />
            Back
          </button>
        </div>

        <div className="coding-table-card">
          <div className="coding-table-toolbar">
            <span className="coding-table-title">
              Showing {filteredProblems.length} of {summary.totalUniqueSolved ?? 0} Unique Problems
            </span>
            <div className="coding-table-controls">
              <input
                type="text"
                className="coding-input"
                placeholder="Search problem or ID..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setPage(1)
                }}
              />
              <select
                className="coding-select"
                value={platformFilter}
                onChange={(e) => {
                  setPlatformFilter(e.target.value)
                  setPage(1)
                }}
                aria-label="Filter by platform"
              >
                <option value="all">All Platforms</option>
                {summary.platformRows.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.solvedCount ?? 0})
                  </option>
                ))}
              </select>
              <select
                className="coding-select"
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value)
                  setPage(1)
                }}
                aria-label="Filter by difficulty"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Unknown">Unknown</option>
              </select>
              <select
                className="coding-select"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPage(1)
                }}
                aria-label="Sort problems"
              >
                <option value="date_desc">Newest First</option>
                <option value="date_asc">Oldest First</option>
                <option value="diff_asc">Difficulty (Easy → Hard)</option>
                <option value="diff_desc">Difficulty (Hard → Easy)</option>
                <option value="name_asc">Name (A → Z)</option>
              </select>
            </div>
          </div>

          <div className="coding-table-scroll">
            <table className="coding-table">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th>Platform</th>
                  <th>Difficulty</th>
                  <th>Solved Date</th>
                </tr>
              </thead>
              <tbody>
                {visibleProblems.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--w50)', padding: '2rem' }}>
                      No matching problems found.
                    </td>
                  </tr>
                ) : (
                  visibleProblems.map((prob) => {
                    const diffClass = String(prob.difficulty || 'Unknown').toLowerCase()
                    const platforms = prob.platforms || [prob.platform]
                    return (
                      <tr key={`${prob.platform}-${prob.problemId}`}>
                        <td>
                          {prob.problemUrl ? (
                            <a
                              href={prob.problemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="coding-problem-link"
                            >
                              <span>{prob.problemName}</span>
                              <ExternalLink size={12} />
                            </a>
                          ) : (
                            <span style={{ color: 'var(--white)', fontWeight: 500 }}>
                              {prob.problemName}
                            </span>
                          )}
                        </td>
                        <td>{platforms.map((pid) => PLATFORM_MAP[pid]?.name || pid).join(', ')}</td>
                        <td>
                          <span className={`diff-pill ${diffClass}`}>
                            {prob.difficulty}
                            {prob.difficultyEstimated ? ' (Est.)' : ''}
                          </span>
                        </td>
                        <td>{formatDate(prob.solvedAt)}</td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          {filteredProblems.length > PAGE_SIZE && (
            <div className="coding-table-footer">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="coding-actions">
                <button
                  type="button"
                  className="coding-btn"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="coding-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
