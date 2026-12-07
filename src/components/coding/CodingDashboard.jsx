import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  RefreshCw,
  Trash2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Upload,
  X,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from 'lucide-react'
import {
  loadTrackerState,
  saveTrackerState,
  clearTrackerCache,
  isOwnerAdminMode,
  exportSnapshotJson,
} from '../../../showcase-city/src/services/coding/storageService.js'
import { aggregateCodingState } from '../../../showcase-city/src/services/coding/aggregationService.js'
import {
  refreshAllPlatforms,
  syncSinglePlatform,
  parseManualImport,
} from '../../../showcase-city/src/services/coding/codingApi.js'
import { formatLastSynced } from '../../../showcase-city/src/services/coding/timeFormat.js'
import { PLATFORM_MAP } from '../../../showcase-city/src/services/coding/platformRegistry.js'
import './CodingDashboard.css'

const STATUS_LABELS = {
  connected: { label: 'Connected', cls: 'fresh' },
  syncing: { label: 'Syncing', cls: '' },
  failed: { label: 'Unavailable', cls: 'failed' },
  not_connected: { label: 'Not Connected', cls: '' },
  manual_import_available: { label: 'Synced', cls: 'fresh' },
  manual_imported: { label: 'Connected', cls: 'fresh' },
  stale: { label: 'Synced', cls: 'fresh' },
  rate_limited: { label: 'Rate Limited', cls: 'failed' },
}

const PREVIEW_LIMIT = 5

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

export default function CodingDashboard({ onViewAllProblems }) {
  const isAdmin = isOwnerAdminMode()
  const [trackerState, setTrackerState] = useState(() => loadTrackerState())
  const [syncingIds, setSyncingIds] = useState([])
  const [syncFeedback, setSyncFeedback] = useState(null)
  const [, setTimeTick] = useState(0)
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(false)
  const [importPlatformId, setImportPlatformId] = useState(null)
  const [importPreview, setImportPreview] = useState(null)
  const [importFileName, setImportFileName] = useState('')
  const [importError, setImportError] = useState('')
  const [replaceExisting, setReplaceExisting] = useState(false)
  const hasAutoSyncedRef = useRef(false)

  const summary = useMemo(() => aggregateCodingState(trackerState), [trackerState])

  const updateAndPersist = useCallback((next) => {
    setTrackerState(next)
    saveTrackerState(next)
  }, [])

  const handleRefreshAll = useCallback(async () => {
    setSyncingIds(['all'])
    setSyncFeedback(null)
    const result = await refreshAllPlatforms(trackerState, (id, status) => {
      if (status === 'syncing') {
        setSyncingIds((prev) => [...new Set([...prev, id])])
      } else {
        setSyncingIds((prev) => prev.filter((x) => x !== id))
      }
    })
    if (result.succeededIds.length > 0) {
      updateAndPersist(result.nextState)
    }
    setSyncingIds([])
    if (result.outcome === 'failed') {
      setSyncFeedback({ type: 'failed', text: 'Sync failed — showing cached data' })
    }
  }, [trackerState, updateAndPersist])

  const handleRefreshPlatform = useCallback(
    async (platformId) => {
      setSyncingIds((prev) => [...new Set([...prev, platformId])])
      const res = await syncSinglePlatform(platformId, trackerState)
      if (res.ok) {
        updateAndPersist({
          ...trackerState,
          syncedRecords: {
            ...trackerState.syncedRecords,
            [platformId]: res.syncedRecords,
          },
          platformMeta: {
            ...trackerState.platformMeta,
            [platformId]: res.platformMeta,
          },
        })
      } else {
        updateAndPersist({
          ...trackerState,
          platformMeta: {
            ...trackerState.platformMeta,
            [platformId]: res.platformMeta,
          },
        })
      }
      setSyncingIds((prev) => prev.filter((x) => x !== platformId))
    },
    [trackerState, updateAndPersist]
  )

  useEffect(() => {
    const interval = setInterval(() => setTimeTick((t) => t + 1), 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (hasAutoSyncedRef.current) return
    hasAutoSyncedRef.current = true
    if (summary.freshness === 'never' || summary.freshness === 'stale') {
      const t = setTimeout(() => {
        handleRefreshAll()
      }, 0)
      return () => clearTimeout(t)
    }
  }, [summary.freshness, handleRefreshAll])

  const handleClearCache = useCallback(() => {
    const fresh = clearTrackerCache()
    setTrackerState(fresh)
  }, [])

  const handleClearManual = useCallback(
    (platformId) => {
      const nextManual = { ...trackerState.manualRecords }
      delete nextManual[platformId]
      updateAndPersist({
        ...trackerState,
        manualRecords: nextManual,
      })
    },
    [trackerState, updateAndPersist]
  )

  const sortedProblems = useMemo(() => {
    return [...(summary.uniqueProblems || [])].sort((a, b) => {
      const da = a.solvedAt ? Date.parse(a.solvedAt) : 0
      const db = b.solvedAt ? Date.parse(b.solvedAt) : 0
      return db - da
    })
  }, [summary.uniqueProblems])

  const visibleProblems = sortedProblems.slice(0, PREVIEW_LIMIT)

  const fmt = (v) => (v === null || v === undefined ? '--' : v)
  const total = summary.totalUniqueSolved || 0
  const easyPct = total > 0 ? Math.round(((summary.easy || 0) / total) * 100) : 0
  const medPct = total > 0 ? Math.round(((summary.medium || 0) / total) * 100) : 0
  const hardPct = total > 0 ? Math.round(((summary.hard || 0) / total) * 100) : 0
  const unknownPct = Math.max(0, 100 - easyPct - medPct - hardPct)

  const handleFileChange = async (e) => {
    setImportError('')
    setImportPreview(null)
    const file = e.target.files?.[0]
    if (!file || !importPlatformId) return
    if (file.size > 2 * 1024 * 1024) {
      setImportError('File exceeds 2 MB limit.')
      return
    }
    const lower = file.name.toLowerCase()
    if (!lower.endsWith('.csv') && !lower.endsWith('.json')) {
      setImportError('Only .csv or .json files are accepted.')
      return
    }
    try {
      const text = await file.text()
      const existing = replaceExisting
        ? []
        : [
            ...(trackerState.syncedRecords?.[importPlatformId] || []),
            ...(trackerState.manualRecords?.[importPlatformId] || []),
          ]
      const res = parseManualImport(text, file.name, importPlatformId, existing)
      if (res.error) {
        setImportError(res.error)
        return
      }
      setImportFileName(file.name)
      setImportPreview(res)
    } catch {
      setImportError('Unable to read the selected file.')
    }
  }

  const handleConfirmImport = () => {
    if (!importPlatformId || !importPreview?.accepted?.length) return
    const existing = replaceExisting
      ? []
      : trackerState.manualRecords?.[importPlatformId] || []
    updateAndPersist({
      ...trackerState,
      manualRecords: {
        ...trackerState.manualRecords,
        [importPlatformId]: [...existing, ...importPreview.accepted],
      },
    })
    setImportPlatformId(null)
    setImportPreview(null)
    setImportFileName('')
    setImportError('')
  }

  const freshnessBadge =
    summary.freshness === 'fresh'
      ? { label: 'Fresh', cls: 'fresh', Icon: CheckCircle2 }
      : summary.freshness === 'stale'
      ? { label: 'Stale Data', cls: 'stale', Icon: AlertTriangle }
      : { label: 'Not Synced', cls: '', Icon: Clock }
  const FreshIcon = freshnessBadge.Icon

  return (
    <section className="coding-section" id="coding-arena">
      <div className="section-inner">
        {/* Section Header */}
        <div className="projects-header-grid">
          <div className="projects-header-left slash-reveal reveal-left">
            <span className="slash-prefix">//</span>
            <span className="reveal-text-wrap">
              <span className="reveal-text-content">Coding Arena</span>
            </span>
          </div>
          <div className="projects-header-right reveal-up">
            <h2>Problem<br />Solving</h2>
          </div>
        </div>

        <div className="projects-divider reveal-left" style={{ marginBottom: '3rem' }}>
          &lt;/
          <span className="projects-divider-line" />
          &gt;
        </div>

        <div className="coding-shell reveal-up">
          {/* 4 Prominent Statistics */}
          <div className="coding-stats-grid">
            <div className="coding-stat-card primary">
              <div className="coding-stat-label">Total Unique Solved</div>
              <div className="coding-stat-value mint">{fmt(summary.totalUniqueSolved)}</div>
            </div>
            <div className="coding-stat-card">
              <div className="coding-stat-label">Easy</div>
              <div className="coding-stat-value easy">{fmt(summary.easy)}</div>
            </div>
            <div className="coding-stat-card">
              <div className="coding-stat-label">Medium</div>
              <div className="coding-stat-value medium">{fmt(summary.medium)}</div>
            </div>
            <div className="coding-stat-card">
              <div className="coding-stat-label">Hard</div>
              <div className="coding-stat-value hard">{fmt(summary.hard)}</div>
            </div>
          </div>

          {/* Progress & Sync Status */}
          <div className="coding-meta-card">
            <div className="coding-progress-head">
              <span>Overall Difficulty Distribution</span>
              <span>
                {total > 0
                  ? `${summary.easy || 0} Easy · ${summary.medium || 0} Medium · ${summary.hard || 0} Hard${
                      summary.unknown > 0 ? ` · ${summary.unknown} Unrated` : ''
                    }`
                  : 'Sync or import problems to view distribution'}
              </span>
            </div>
            <div className="coding-progress-track">
              {total > 0 && (
                <>
                  {easyPct > 0 && <div className="coding-progress-seg easy" style={{ width: `${easyPct}%` }} />}
                  {medPct > 0 && <div className="coding-progress-seg medium" style={{ width: `${medPct}%` }} />}
                  {hardPct > 0 && <div className="coding-progress-seg hard" style={{ width: `${hardPct}%` }} />}
                  {unknownPct > 0 && <div className="coding-progress-seg unknown" style={{ width: `${unknownPct}%` }} />}
                </>
              )}
            </div>

            <div className="coding-sync-bar">
              <div className="coding-sync-info">
                <span className={`coding-badge ${freshnessBadge.cls}`}>
                  <FreshIcon size={12} />
                  {freshnessBadge.label}
                </span>
                <span>
                  Last synced:{' '}
                  <strong style={{ color: 'var(--white)' }}>
                    {formatLastSynced(summary.lastSuccessfulSync)}
                  </strong>
                </span>
                <span>
                  ({summary.connectedCount}/{summary.totalPlatforms} active)
                </span>
                {syncFeedback && (
                  <span className={`coding-badge ${syncFeedback.type}`}>
                    {syncFeedback.text}
                  </span>
                )}
              </div>

              <div className="coding-actions">
                <button
                  type="button"
                  className="coding-btn primary"
                  onClick={handleRefreshAll}
                  disabled={syncingIds.length > 0}
                >
                  <RefreshCw size={13} className={syncingIds.length > 0 ? 'coding-spin' : ''} />
                  {syncingIds.length > 0 ? 'Refreshing...' : 'Refresh'}
                </button>
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      className="coding-btn"
                      onClick={() => exportSnapshotJson(trackerState)}
                      disabled={syncingIds.length > 0}
                    >
                      Export Snapshot
                    </button>
                    <button
                      type="button"
                      className="coding-btn"
                      onClick={handleClearCache}
                      disabled={syncingIds.length > 0}
                    >
                      <Trash2 size={13} />
                      Clear Cache
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Compact Recent Solved Problems Table (max 5 rows) */}
          <div className="coding-table-card">
            <div className="coding-table-toolbar">
              <span className="coding-table-title">
                Recent Solved Problems ({Math.min(PREVIEW_LIMIT, sortedProblems.length)} of {sortedProblems.length})
              </span>
              {onViewAllProblems && sortedProblems.length > 0 && (
                <button
                  type="button"
                  className="coding-btn primary"
                  onClick={onViewAllProblems}
                >
                  View All Problems ({sortedProblems.length}) →
                </button>
              )}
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
                        No problems found. Click Refresh to sync.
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
                          <td>
                            {platforms.map((pid) => PLATFORM_MAP[pid]?.name || pid).join(', ')}
                          </td>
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

            {onViewAllProblems && sortedProblems.length > PREVIEW_LIMIT && (
              <div className="coding-table-footer">
                <span>
                  Showing latest {PREVIEW_LIMIT} of {sortedProblems.length} solved problems
                </span>
                <button
                  type="button"
                  className="coding-btn primary"
                  onClick={onViewAllProblems}
                >
                  Explore Full Problem Table &amp; Filters →
                </button>
              </div>
            )}
          </div>

          {/* Expandable Platform Breakdown */}
          <div className="coding-breakdown-card">
            <button
              type="button"
              className="coding-breakdown-toggle"
              onClick={() => setIsBreakdownExpanded((p) => !p)}
              aria-expanded={isBreakdownExpanded}
            >
              <span>View Platform Breakdown ({summary.platformRows.length} Platforms)</span>
              {isBreakdownExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {isBreakdownExpanded && (
              <div className="coding-platforms-list">
                {summary.platformRows.map((p) => {
                  const isSyncing = syncingIds.includes(p.id)
                  const badge = STATUS_LABELS[isSyncing ? 'syncing' : p.status] || STATUS_LABELS.not_connected
                  return (
                    <div className="coding-platform-item" key={p.id}>
                      <div className="coding-platform-top">
                        <div className="coding-platform-id">
                          <span
                            className="coding-platform-logo"
                            style={{ backgroundColor: `${p.color}30`, border: `1px solid ${p.color}66` }}
                          >
                            {p.shortCode}
                          </span>
                          <div>
                            <div className="coding-platform-name">{p.name}</div>
                            <div className="coding-platform-user">@{p.username} · {p.sourceLabel}</div>
                          </div>
                        </div>

                        <div className="coding-actions">
                          {p.supportsAutoSync && (
                            <button
                              type="button"
                              className="coding-btn"
                              onClick={() => handleRefreshPlatform(p.id)}
                              disabled={isSyncing}
                              title={`Refresh ${p.name}`}
                            >
                              <RefreshCw size={12} />
                            </button>
                          )}
                          {isAdmin && (
                            <button
                              type="button"
                              className="coding-btn"
                              onClick={() => {
                                setImportPlatformId(p.id)
                                setImportPreview(null)
                                setImportFileName('')
                                setImportError('')
                              }}
                            >
                              <Upload size={12} />
                              Import
                            </button>
                          )}
                          {isAdmin && p.manualCount > 0 && (
                            <button
                              type="button"
                              className="coding-btn"
                              onClick={() => handleClearManual(p.id)}
                              title={`Clear manual data for ${p.name}`}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                          <a
                            href={p.profileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="coding-btn"
                            title={`Open ${p.name} profile`}
                          >
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>

                      <div className="coding-platform-bottom">
                        <span>
                          Solved:{' '}
                          <strong style={{ color: 'var(--mint)' }}>
                            {p.solvedCount !== null ? p.solvedCount : '--'}
                          </strong>
                          {p.solvedCount !== null && ` (E:${p.easy} M:${p.medium} H:${p.hard})`}
                        </span>
                        <span className={`coding-badge ${badge.cls}`}>{badge.label}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Manual Import Modal */}
      {importPlatformId && (
        <div className="coding-modal-backdrop" role="dialog" aria-label="Manual Problem Import">
          <div className="coding-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 600 }}>
                Manual Import — {PLATFORM_MAP[importPlatformId]?.name}
              </h3>
              <button
                type="button"
                className="coding-btn"
                onClick={() => setImportPlatformId(null)}
                aria-label="Close modal"
              >
                <X size={14} />
              </button>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--w50)', marginBottom: '0.9rem' }}>
              Upload a <code>.csv</code> or <code>.json</code> file with fields: <code>problemId, problemName, difficulty, solvedAt, problemUrl</code>.
            </p>
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleFileChange}
              style={{ fontSize: '12px', marginBottom: '0.75rem', width: '100%' }}
            />
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '12px', color: 'var(--w80)', marginBottom: '0.9rem' }}>
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => {
                  setReplaceExisting(e.target.checked)
                  setImportPreview(null)
                }}
              />
              Replace existing manual records for this platform
            </label>

            {importError && (
              <div style={{ color: '#fb7185', fontSize: '12px', marginBottom: '0.75rem' }}>
                {importError}
              </div>
            )}

            {importPreview && (
              <div style={{ fontSize: '12px', color: 'var(--w80)', marginBottom: '0.9rem', padding: '0.75rem', border: '1px solid var(--card-border)', borderRadius: '8px' }}>
                <div>File: <strong>{importFileName}</strong></div>
                <div style={{ marginTop: '0.35rem' }}>
                  Accepted: <strong style={{ color: '#34d399' }}>{importPreview.accepted.length}</strong> · Duplicates: <strong style={{ color: '#fbbf24' }}>{importPreview.duplicates.length}</strong> · Rejected: <strong style={{ color: '#fb7185' }}>{importPreview.rejected.length}</strong>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button type="button" className="coding-btn" onClick={() => setImportPlatformId(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="coding-btn primary"
                disabled={!importPreview || importPreview.accepted.length === 0}
                onClick={handleConfirmImport}
              >
                Confirm Import
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
