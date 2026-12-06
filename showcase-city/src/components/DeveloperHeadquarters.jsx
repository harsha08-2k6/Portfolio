import { useState } from 'react';

const profileData = {
  name: "Siva Harsha Vardhan Reddy",
  title: "Computer Science Student | Developer",
  bio: "Passionate about building practical software solutions and exploring emerging technologies. Currently in 3rd year (3-1) at KL University, pursuing B.Tech in Computer Science and Engineering with Honours through Experiential Learning. CGPA: 9.22.",
  socialLinks: [
    {
      name: "GitHub",
      url: "https://github.com/harsha08-2k6",
      icon: "https://lucide.dev/icons/github.svg"
    },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/sivaharshavardhanreddy",
      icon: "https://lucide.dev/icons/globe.svg"
    }
  ]
};

export default function DeveloperHeadquarters() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-black h-screen w-full overflow-hidden fixed z-50">
      <div className="flex flex-col items-center justify-center h-full">
        <div className="text-center text-white">
          <h1 className="text-4xl font-bold mb-4">{profileData.name}</h1>
          <p className="text-xl mb-2">{profileData.title}</p>
          <p className="text-gray-400 mb-6">{profileData.bio}</p>

          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {profileData.socialLinks.map((link) => (
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                key={link.name}
                className="flex items-center gap-2 text-white hover:text-[#00d4ff] transition-colors"
              >
                <img
                  src={link.icon}
                  alt={link.name}
                  className="w-8 h-8"
                />
                {link.name}
              </a>
            ))}
          </div>

          <button
            className="bg-[#00d4ff] text-black px-6 py-3 rounded-lg font-bold hover:bg-[#00e5ff] transition-colors"
            onClick={() => setIsOpen(false)}
          >
            Explore My World
          </button>
        </div>
      </div>
    </div>
  );
}