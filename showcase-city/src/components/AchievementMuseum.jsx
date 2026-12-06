import { useState } from 'react';

const achievementsData = [
  {
    title: "KL University - B.Tech CSE Honours",
    subtitle: "Experiential Learning Program",
    description: "Completed with Honours through KL University's Experiential Learning Program",
    date: "2023-2026",
    icon: "https://lucide.dev/icons/academy.svg"
  },
  {
    title: "CGPA 9.22",
    subtitle: "3rd Year (3-1)",
    description: "Maintaining top performance in Computer Science and Engineering program",
    date: "2025",
    icon: "https://lucide.dev/icons/square-checkmark.svg"
  },
  {
    title: "GitHub Contributions",
    subtitle: "Open Source Contributions",
    description: "Active contributor to multiple open-source projects",
    date: "2023-Present",
    icon: "https://lucide.dev/icons/github.svg"
  },
  {
    title: "LeetCode Rating",
    subtitle: "1800+ Problems Solved",
    description: "Consistently solving algorithm problems on LeetCode",
    date: "2023-Present",
    icon: "https://lucide.dev/icons/code.svg"
  },
  {
    title: "Cloud Certification",
    subtitle: "AWS Cloud Practitioner",
    description: "Certified in AWS Cloud Practitioner certification",
    date: "2024",
    icon: "https://lucide.dev/icons/globe.svg"
  }
];

export default function AchievementMuseum() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-black h-screen w-full overflow-hidden fixed z-50">
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-center text-white">
          <h1 className={`text-4xl font-bold mb-4`}>{isOpen ? "Achievement Museum" : "Museum Closed"}</h1>
          <p className={`text-xl mb-6`}>{isOpen ? "Explore my academic and professional milestones" : "This section is currently closed"}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievementsData.map((achievement) => (
              <div key={achievement.title} className="bg-[#1a1a2e] rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                <div className="flex justify-center mb-4">
                  <img
                    src={achievement.icon}
                    alt={achievement.title}
                    className="w-16 h-16 rounded-full"
                  />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">{achievement.title}</h2>
                <p className="text-gray-300 mb-2">{achievement.subtitle}</p>
                <p className="text-gray-400 mb-2">{achievement.description}</p>
                <p className="text-gray-300 italic">{achievement.date}</p>
              </div>
            ))}
          </div>

          <button
            className="bg-[#00d4ff] text-black px-6 py-3 rounded-lg font-bold hover:bg-[#00e5ff] transition-colors mt-8"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "Close Museum" : "Open Museum"}
          </button>
        </div>
      </div>
    </div>
  );
}