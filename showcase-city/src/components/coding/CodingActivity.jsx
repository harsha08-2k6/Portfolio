export default function CodingActivity({ monthlyCounts, recentProblems }) {
  if ((!monthlyCounts || monthlyCounts.length === 0) && (!recentProblems || recentProblems.length === 0)) {
    return null;
  }

  const maxMonthly = Math.max(1, ...(monthlyCounts || []).map(([, count]) => count));

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {monthlyCounts.length > 0 && (
        <div className="rounded-xl border border-[#cfe3da]/12 bg-[#062B20]/50 p-3.5">
          <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#cfe3da]/70">
            Monthly Solved (Verified Timestamps)
          </h4>
          <div className="flex items-end gap-2 h-24">
            {monthlyCounts.map(([month, count]) => {
              const heightPct = Math.max(12, Math.round((count / maxMonthly) * 100));
              return (
                <div key={month} className="flex flex-1 flex-col items-center gap-1">
                  <span className="font-mono text-[10px] text-[#7ee8c7]">{count}</span>
                  <div className="flex w-full items-end justify-center h-14">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[28px] rounded-t-md bg-[#7ee8c7]/75 transition-all"
                    />
                  </div>
                  <span className="font-mono text-[9px] text-[#cfe3da]/60">{month.slice(2)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {recentProblems.length > 0 && (
        <div className="rounded-xl border border-[#cfe3da]/12 bg-[#062B20]/50 p-3.5">
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#cfe3da]/70">
            Recent Solved Problems
          </h4>
          <ul className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
            {recentProblems.map((prob) => (
              <li
                key={`${prob.platform}-${prob.problemId}`}
                className="flex items-center justify-between gap-2 text-[11px]"
              >
                <span className="truncate text-[#eef6f2]">{prob.problemName}</span>
                <span className="shrink-0 font-mono text-[10px] text-[#cfe3da]/70">
                  {prob.difficulty}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
