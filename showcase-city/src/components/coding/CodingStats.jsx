export default function CodingStats({ summary }) {
  const fmt = (val) => (val === null || val === undefined ? '--' : val);

  const cards = [
    {
      label: 'Total Unique Solved',
      value: fmt(summary.totalUniqueSolved),
      accent: 'text-[#7ee8c7]',
      border: 'border-[#7ee8c7]/30',
      sub:
        summary.totalPlatformSolves !== null &&
        summary.totalUniqueSolved !== null &&
        summary.totalPlatformSolves !== summary.totalUniqueSolved
          ? `${summary.totalPlatformSolves} platform solves`
          : null,
    },
    {
      label: 'Easy',
      value: fmt(summary.easy),
      accent: 'text-emerald-400',
      border: 'border-emerald-400/20',
    },
    {
      label: 'Medium',
      value: fmt(summary.medium),
      accent: 'text-amber-400',
      border: 'border-amber-400/20',
    },
    {
      label: 'Hard',
      value: fmt(summary.hard),
      accent: 'text-rose-400',
      border: 'border-rose-400/20',
    },
  ];

  const total = summary.totalUniqueSolved || 0;
  const easyPct = total > 0 ? Math.round(((summary.easy || 0) / total) * 100) : 0;
  const medPct = total > 0 ? Math.round(((summary.medium || 0) / total) * 100) : 0;
  const hardPct = total > 0 ? Math.round(((summary.hard || 0) / total) * 100) : 0;
  const unknownPct = Math.max(0, 100 - easyPct - medPct - hardPct);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`rounded-xl border ${c.border} bg-[#062B20]/70 px-3.5 py-3 text-center transition-colors hover:bg-[#093629]/80`}
          >
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#cfe3da]/70">
              {c.label}
            </div>
            <div className={`mt-1.5 font-mono text-2xl font-bold sm:text-3xl ${c.accent}`}>
              {c.value}
            </div>
            {c.sub && (
              <div className="mt-1 text-[10px] text-[#cfe3da]/60">{c.sub}</div>
            )}
          </div>
        ))}
      </div>

      {/* Overall progress / difficulty distribution bar */}
      <div className="rounded-xl border border-[#cfe3da]/12 bg-[#062B20]/50 px-3.5 py-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#cfe3da]/75">
          <span>Difficulty Distribution</span>
          <span>
            {total > 0
              ? `${summary.easy || 0} Easy · ${summary.medium || 0} Med · ${summary.hard || 0} Hard${
                  summary.unknown > 0 ? ` · ${summary.unknown} Unrated` : ''
                }`
              : 'Sync or import problems to view distribution'}
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-[#041810]">
          {total > 0 && (
            <>
              {easyPct > 0 && <div style={{ width: `${easyPct}%` }} className="bg-emerald-400 transition-all duration-300" />}
              {medPct > 0 && <div style={{ width: `${medPct}%` }} className="bg-amber-400 transition-all duration-300" />}
              {hardPct > 0 && <div style={{ width: `${hardPct}%` }} className="bg-rose-400 transition-all duration-300" />}
              {unknownPct > 0 && <div style={{ width: `${unknownPct}%` }} className="bg-slate-500 transition-all duration-300" />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
