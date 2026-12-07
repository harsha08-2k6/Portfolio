import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, X, Code2, Link2 } from 'lucide-react';
import {
  loadTrackerState,
  saveTrackerState,
  clearTrackerCache,
  isOwnerAdminMode,
  exportSnapshotJson,
} from '../../services/coding/storageService';
import { aggregateCodingState } from '../../services/coding/aggregationService';
import { refreshAllPlatforms, syncSinglePlatform } from '../../services/coding/codingApi';
import { makeRecordKey } from '../../services/coding/deduplicationService';
import CodingStats from './CodingStats';
import SyncStatus from './SyncStatus';
import PlatformBreakdown from './PlatformBreakdown';
import CodingActivity from './CodingActivity';
import ManualImportModal from './ManualImportModal';

export default function CodingDashboard({ isOpen, onClose }) {
  const isAdmin = isOwnerAdminMode();
  const [trackerState, setTrackerState] = useState(() => loadTrackerState());
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(false);
  const [syncingIds, setSyncingIds] = useState([]);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const [importPlatformId, setImportPlatformId] = useState(null);
  const hasAutoSyncedRef = useRef(false);

  const summary = useMemo(() => aggregateCodingState(trackerState), [trackerState]);

  const updateAndPersist = useCallback((nextState) => {
    setTrackerState(nextState);
    saveTrackerState(nextState);
  }, []);

  const handleRefreshAll = useCallback(async () => {
    setSyncingIds(['all']);
    setSyncFeedback(null);
    const result = await refreshAllPlatforms(trackerState, (id, status) => {
      if (status === 'syncing') {
        setSyncingIds((prev) => [...new Set([...prev, id])]);
      } else {
        setSyncingIds((prev) => prev.filter((x) => x !== id));
      }
    });
    if (result.succeededIds.length > 0) {
      updateAndPersist(result.nextState);
    }
    setSyncingIds([]);
    if (result.outcome === 'failed') {
      setSyncFeedback({ type: 'failed', text: 'Sync failed — showing cached data' });
    }
  }, [trackerState, updateAndPersist]);

  const handleRefreshPlatform = useCallback(
    async (platformId) => {
      setSyncingIds((prev) => [...new Set([...prev, platformId])]);
      const res = await syncSinglePlatform(platformId, trackerState);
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
        });
      } else {
        updateAndPersist({
          ...trackerState,
          platformMeta: {
            ...trackerState.platformMeta,
            [platformId]: res.platformMeta,
          },
        });
      }
      setSyncingIds((prev) => prev.filter((x) => x !== platformId));
    },
    [trackerState, updateAndPersist]
  );

  // Sync automatically once when Coding Arena opens if never synced or stale
  useEffect(() => {
    if (!isOpen || hasAutoSyncedRef.current) return;
    hasAutoSyncedRef.current = true;
    if (summary.freshness === 'never' || summary.freshness === 'stale') {
      const timer = setTimeout(() => {
        handleRefreshAll();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, summary.freshness, handleRefreshAll]);

  const handleClearCache = useCallback(() => {
    const fresh = clearTrackerCache();
    setTrackerState(fresh);
  }, []);

  const handleConfirmImport = useCallback(
    (platformId, acceptedRecords, replaceExisting) => {
      const existing = replaceExisting
        ? []
        : trackerState.manualRecords?.[platformId] || [];
      const next = {
        ...trackerState,
        manualRecords: {
          ...trackerState.manualRecords,
          [platformId]: [...existing, ...acceptedRecords],
        },
      };
      updateAndPersist(next);
    },
    [trackerState, updateAndPersist]
  );

  const handleClearManual = useCallback(
    (platformId) => {
      const nextManual = { ...trackerState.manualRecords };
      delete nextManual[platformId];
      updateAndPersist({
        ...trackerState,
        manualRecords: nextManual,
      });
    },
    [trackerState, updateAndPersist]
  );

  const handleConfirmDuplicatePair = useCallback(
    (recA, recB) => {
      const pair = [makeRecordKey(recA), makeRecordKey(recB)];
      updateAndPersist({
        ...trackerState,
        confirmedMatches: [...(trackerState.confirmedMatches || []), pair],
      });
    },
    [trackerState, updateAndPersist]
  );

  const existingRecordsForImport = useMemo(() => {
    if (!importPlatformId) return [];
    return [
      ...(trackerState.syncedRecords?.[importPlatformId] || []),
      ...(trackerState.manualRecords?.[importPlatformId] || []),
    ];
  }, [importPlatformId, trackerState]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#04140e]/80 p-3 sm:p-6 backdrop-blur-md"
          role="dialog"
          aria-label="Coding Arena Problem Solving Dashboard"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#cfe3da]/20 bg-[#0d261c]/95 text-[#eef6f2] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#cfe3da]/15 px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#7ee8c7]/30 bg-[#7ee8c7]/15 text-[#7ee8c7]">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-[#eef6f2]">
                    Coding Arena · Problem Solving
                  </h2>
                  <p className="text-[11px] text-[#cfe3da]/70">
                    Unified frontend tracker across 5 competitive &amp; coding platforms
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#7ee8c7]/30 bg-[#062B20] px-3 py-1.5 text-xs font-medium text-[#7ee8c7] transition-colors hover:bg-[#113d2e]"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span>Back to City</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20] p-1.5 text-[#cfe3da]/80 hover:text-white"
                  aria-label="Close Coding Arena"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6">
              <CodingStats summary={summary} />

              <SyncStatus
                lastSuccessfulSync={summary.lastSuccessfulSync}
                freshness={summary.freshness}
                isSyncing={syncingIds.length > 0}
                syncFeedback={syncFeedback}
                connectedCount={summary.connectedCount}
                totalPlatforms={summary.totalPlatforms}
                isAdmin={isAdmin}
                onRefreshAll={handleRefreshAll}
                onClearCache={handleClearCache}
                onExportSnapshot={() => exportSnapshotJson(trackerState)}
              />

              {summary.uncertainMatches.length > 0 && (
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs">
                  <div className="mb-1.5 flex items-center gap-1.5 font-semibold text-amber-200">
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Potential Cross-Platform Duplicates Detected</span>
                  </div>
                  <div className="space-y-1.5">
                    {summary.uncertainMatches.slice(0, 3).map((m) => (
                      <div key={m.normalizedTitle} className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#dcebe4]">
                        <span>
                          &ldquo;{m.records[0].problemName}&rdquo; appears on{' '}
                          {m.records.map((r) => r.platform).join(' & ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleConfirmDuplicatePair(m.records[0], m.records[1])}
                          className="rounded-md border border-amber-300/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-medium text-amber-200 hover:bg-amber-400/25"
                        >
                          Confirm Same Problem
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <CodingActivity
                monthlyCounts={summary.monthlyCounts}
                recentProblems={summary.recentProblems}
              />

              <PlatformBreakdown
                platforms={summary.platformRows}
                isExpanded={isBreakdownExpanded}
                onToggleExpand={() => setIsBreakdownExpanded((p) => !p)}
                syncingPlatformIds={syncingIds}
                isAdmin={isAdmin}
                onRefreshPlatform={handleRefreshPlatform}
                onOpenImport={(id) => setImportPlatformId(id)}
                onClearManual={handleClearManual}
              />
            </div>
          </motion.div>

          {importPlatformId && (
            <ManualImportModal
              platformId={importPlatformId}
              existingRecords={existingRecordsForImport}
              onConfirmImport={handleConfirmImport}
              onClose={() => setImportPlatformId(null)}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
