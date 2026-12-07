import { ChevronDown, ChevronUp } from 'lucide-react';
import PlatformCard from './PlatformCard';

export default function PlatformBreakdown({
  platforms,
  isExpanded,
  onToggleExpand,
  syncingPlatformIds,
  isAdmin = false,
  onRefreshPlatform,
  onOpenImport,
  onClearManual,
}) {
  return (
    <div className="rounded-xl border border-[#cfe3da]/15 bg-[#062B20]/40 overflow-hidden">
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-[#eef6f2] transition-colors hover:bg-[#093629]/70"
      >
        <span>
          View Platform Breakdown ({platforms.length} Platforms)
        </span>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-[#7ee8c7]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#7ee8c7]" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-2.5 border-t border-[#cfe3da]/12 p-3">
          {platforms.map((p) => (
            <PlatformCard
              key={p.id}
              platform={p}
              isSyncingPlatform={syncingPlatformIds.includes(p.id)}
              isAdmin={isAdmin}
              onRefreshPlatform={onRefreshPlatform}
              onOpenImport={onOpenImport}
              onClearManual={onClearManual}
            />
          ))}
        </div>
      )}
    </div>
  );
}
