import { RefreshCw, Trash2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { formatLastSynced } from '../../services/coding/timeFormat.js';

export default function SyncStatus({
  lastSuccessfulSync,
  freshness,
  isSyncing,
  syncFeedback = null,
  connectedCount,
  totalPlatforms,
  isAdmin = false,
  onRefreshAll,
  onClearCache,
  onExportSnapshot,
}) {
  const freshnessMeta =
    freshness === 'fresh'
      ? { label: 'Fresh', cls: 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10', Icon: CheckCircle2 }
      : freshness === 'stale'
      ? { label: 'Stale Data', cls: 'text-amber-300 border-amber-400/30 bg-amber-400/10', Icon: AlertTriangle }
      : { label: 'Not Synced', cls: 'text-[#cfe3da]/70 border-[#cfe3da]/20 bg-[#041810]/60', Icon: Clock };

  const FreshIcon = freshnessMeta.Icon;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#cfe3da]/12 bg-[#062B20]/50 px-3.5 py-2.5 text-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${freshnessMeta.cls}`}>
          <FreshIcon className="h-3 w-3" />
          {freshnessMeta.label}
        </span>

        <span className="text-[#cfe3da]/80">
          Last synced: <strong className="font-medium text-[#eef6f2]">{formatLastSynced(lastSuccessfulSync)}</strong>
        </span>

        <span className="text-[#cfe3da]/60">
          ({connectedCount}/{totalPlatforms} active)
        </span>

        {syncFeedback && (
          <span
            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
              syncFeedback.type === 'failed'
                ? 'border-rose-400/35 bg-rose-400/10 text-rose-300'
                : 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300'
            }`}
          >
            {syncFeedback.text}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onRefreshAll}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#7ee8c7]/35 bg-[#7ee8c7]/15 px-3 py-1.5 text-[11px] font-semibold text-[#7ee8c7] transition-colors hover:bg-[#7ee8c7]/25 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Refreshing…' : 'Refresh'}
        </button>

        {isAdmin && (
          <>
            <button
              type="button"
              onClick={onExportSnapshot}
              disabled={isSyncing}
              className="inline-flex items-center gap-1 rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] px-2.5 py-1.5 text-[11px] text-[#cfe3da]/80 transition-colors hover:border-[#7ee8c7]/40 hover:text-[#7ee8c7] disabled:opacity-50"
            >
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={onClearCache}
              disabled={isSyncing}
              title="Clear cached sync & imported data"
              className="inline-flex items-center gap-1 rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] px-2.5 py-1.5 text-[11px] text-[#cfe3da]/80 transition-colors hover:border-rose-400/40 hover:text-rose-300 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Clear Cache</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
