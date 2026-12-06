import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer } from 'lucide-react';

function getConstructionPhaseLabel(progress) {
  if (progress < 0.22) return 'Shaping terrain, roads & coastal waters';
  if (progress < 0.68) return 'Assembling city architecture floor by floor';
  if (progress < 0.85) return 'Planting parks, piers & streetlights';
  return 'Launching vehicles, boats & city life';
}

function ConstructionProgressHUD({ registerProgressListener }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!registerProgressListener) return;
    registerProgressListener((p) => {
      setProgress(p);
    });
    return () => registerProgressListener(null);
  }, [registerProgressListener]);

  const pct = Math.min(100, Math.max(0, Math.round(progress * 100)));

  return (
    <motion.div
      key="construction-hud"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12, transition: { duration: 0.35 } }}
      className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4"
    >
      <div className="pointer-events-auto w-full max-w-sm sm:max-w-md rounded-2xl border border-[#cfe3da]/20 bg-[#0d261c]/88 px-5 py-3.5 text-[#eef6f2] shadow-2xl shadow-black/50 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-3 text-xs font-medium">
          <span className="flex items-center gap-2 truncate text-[#7ee8c7]">
            <Hammer className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{getConstructionPhaseLabel(progress)}</span>
          </span>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-[#cfe3da]/90">
            {pct}%
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#062B20]">
          <div
            className="h-full rounded-full bg-[#7ee8c7] transition-[width] duration-150 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default function IntroOverlay({
  cityPhase = 'constructing',
  registerProgressListener,
}) {
  return (
    <AnimatePresence>
      {cityPhase === 'constructing' && (
        <ConstructionProgressHUD
          registerProgressListener={registerProgressListener}
        />
      )}
    </AnimatePresence>
  );
}
