import { useState } from 'react';

export default function WelcomeScreen({ onEnter }) {
  const [isEntering, setIsEntering] = useState(false);

  const handleClick = () => {
    setIsEntering(true);
    onEnter();
  };

  return (
    <div className="bg-black h-screen w-full overflow-hidden flex flex-col items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-4xl font-bold mb-4">Welcome to My Digital Universe</h1>
        <p className="text-xl mb-8">
          Explore my world of development, technology, and creativity.
        </p>
        <button
          className="bg-[#00d4ff] text-black px-6 py-3 rounded-lg font-bold hover:bg-[#00e5ff] transition-colors"
          onClick={handleClick}
        >
          Enter Universe
        </button>
      </div>
    </div>
  );
}