import { useState } from 'react';

const creativeWorks = [
  {
    title: "Digital Portraits",
    subtitle: "Creative Photography",
    description: "A collection of artistic portraits and creative photography projects.",
    image: "/assets/images/creative/portraits.jpg",
    date: "2023-2025",
    type: "photography",
  },
  {
    title: "Travel Diaries",
    subtitle: "Visual Travel Stories",
    description: "Capturing moments from my travels across different regions.",
    image: "/assets/images/creative/travel.jpg",
    date: "2022-2024",
    type: "travel",
  },
  {
    title: "Digital Art",
    subtitle: "Visual Media Projects",
    description: "Experimental digital media and creative visual projects.",
    image: "/assets/images/creative/art.jpg",
    date: "2023-2025",
    type: "visual",
  },
  {
    title: "Video Production",
    subtitle: "Creative Media",
    description: "Short films and video content creation.",
    image: "/assets/images/creative/video.jpg",
    date: "2023-2025",
    type: "media",
  },
];

export default function CreativeStudio() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-black h-screen w-full overflow-hidden fixed z-50">
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-4">{isOpen ? 'Creative Studio' : 'Studio Closed'}</h1>
          <p className="text-xl mb-6">{isOpen ? 'Explore my creative works and visual media' : 'This section is currently closed'}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {creativeWorks.map((work) => (
              <div key={work.title} className="bg-[#1a1a2e] rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <img
                  src={work.image}
                  alt={work.title}
                  className="w-full h-48 object-cover mb-4 rounded-lg"
                />
                <h2 className="text-xl font-bold text-white mb-2">{work.title}</h2>
                <p className="text-gray-300 mb-2">{work.subtitle}</p>
                <p className="text-gray-400">{work.description}</p>
                <p className="text-gray-300 italic">{work.date}</p>
              </div>
            ))}
          </div>

          <button
            className="bg-[#00d4ff] text-black px-6 py-3 rounded-lg font-bold hover:bg-[#00e5ff] transition-colors mt-8"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "Close Studio" : "Open Studio"}
          </button>
        </div>
      </div>
    </div>
  );
}