import { ExternalLink, RefreshCw, Upload, Trash2 } from 'lucide-react';

const STATUS_BADGES = {
  connected: { label: 'Connected', cls: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300' },
  syncing: { label: 'Syncing', cls: 'border-sky-400/35 bg-sky-400/10 text-sky-300' },
  failed: { label: 'Unavailable', cls: 'border-rose-400/35 bg-rose-400/10 text-rose-300' },
  not_connected: { label: 'Not Connected', cls: 'border-[#cfe3da]/20 bg-[#041810]/60 text-[#cfe3da]/70' },
  manual_import_available: {
    label: 'Connected',
    cls: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
  },
  manual_imported: {
    label: 'Connected',
    cls: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
  },
  stale: { label: 'Synced', cls: 'border-emerald-400/35 bg-emerald-400/10 text-emerald-300' },
  rate_limited: { label: 'Rate Limited', cls: 'border-rose-400/35 bg-rose-400/10 text-rose-300' },
};

export default function PlatformCard({
  platform,
  isSyncingPlatform,
  isAdmin = false,
  onRefreshPlatform,
  onOpenImport,
  onClearManual,
}) {
  const effectiveStatus = isSyncingPlatform ? 'syncing' : platform.status;
  const badge = STATUS_BADGES[effectiveStatus] || STATUS_BADGES.not_connected;

  return (
    <div className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/60 p-3 transition-colors hover:border-[#cfe3da]/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-[11px] font-bold text-white"
            style={{ backgroundColor: `${platform.color}28`, borderColor: `${platform.color}55` }}
          >
            {platform.shortCode}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-semibold text-[#eef6f2]">
                {platform.name}
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.cls}`}>
                {badge.label}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#cfe3da]/70">
              <span className="font-mono">@{platform.username}</span>
              <span>·</span>
              <span>{platform.sourceLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {platform.supportsAutoSync && (
            <button
              type="button"
              onClick={() => onRefreshPlatform(platform.id)}
              disabled={isSyncingPlatform}
              title={`Refresh ${platform.name}`}
              className="rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] p-1.5 text-[#cfe3da]/80 transition-colors hover:border-[#7ee8c7]/40 hover:text-[#7ee8c7] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncingPlatform ? 'animate-spin' : ''}`} />
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => onOpenImport(platform.id)}
              title={`Import CSV/JSON for ${platform.name}`}
              className="inline-flex items-center gap-1 rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] px-2 py-1 text-[11px] text-[#cfe3da]/85 transition-colors hover:border-[#7ee8c7]/40 hover:text-[#7ee8c7]"
            >
              <Upload className="h-3 w-3" />
              <span>Import</span>
            </button>
          )}

          {isAdmin && platform.manualCount > 0 && (
            <button
              type="button"
              onClick={() => onClearManual(platform.id)}
              title={`Remove manual data for ${platform.name}`}
              className="rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] p-1.5 text-[#cfe3da]/70 transition-colors hover:border-rose-400/40 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          <a
            href={platform.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Open ${platform.name} profile`}
            className="rounded-lg border border-[#cfe3da]/15 bg-[#0d261c] p-1.5 text-[#cfe3da]/80 transition-colors hover:border-[#7ee8c7]/40 hover:text-[#7ee8c7]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Metrics & Sync Footer */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#cfe3da]/10 pt-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-3 text-[#dcebe4]">
          <span>
            Solved:{' '}
            <strong className="font-mono text-[#7ee8c7]">
              {platform.solvedCount !== null ? platform.solvedCount : '--'}
            </strong>
          </span>
          {platform.solvedCount !== null && (
            <span className="text-[#cfe3da]/75">
              E: {platform.easy} · M: {platform.medium} · H: {platform.hard}
              {platform.unknown > 0 ? ` · U: ${platform.unknown}` : ''}
            </span>
          )}
          {platform.profileMeta?.rating != null && (
            <span className="text-sky-300">
              Rating: {platform.profileMeta.rating}
            </span>
          )}
        </div>

        <div className="text-[10px] text-[#cfe3da]/60">
          {platform.lastSuccessfulSync
            ? `Synced ${new Date(platform.lastSuccessfulSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : 'Profile Ready'}
        </div>
      </div>
    </div>
  );
}
