import { useEffect } from 'react';

export default function LoadingScreen({ onComplete }) {
  useEffect(() => {
    const interval = setTimeout(onComplete, 1800);
    return () => clearTimeout(interval);
  }, [onComplete]);

  return (
    <div className="bg-black h-screen w-full overflow-hidden flex flex-col items-center justify-center">
      <div className="text-center text-white">
        <div className="relative w-48 h-1 mb-8">
          <div
            className="absolute top-0 left-0 h-full bg-[#00d4ff] rounded-full animate-pulse"
            style={{ width: '0%' }}
          />
          <div
            className="absolute top-0 left-0 h-full bg-[#00e5ff] rounded-full transition-all duration-1800 ease-out"
            style={{ width: '100%' }}
          />
        </div>
        <h1 className="text-3xl font-bold mb-4">Loading Digital Universe...</h1>
        <p className="text-sm text-[#00d4ff]">Initializing 3D environment...</p>
      </div>
    </div>
  );
}