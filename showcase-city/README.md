# Showcase City — Interactive 3D Developer Portfolio (`/city`)

A futuristic digital city portfolio built with React 18, Three.js, and React Three Fiber. Explore projects, districts, interactive attractions, coastline beaches, and creative work in an interactive 3D WebGL environment mounted at `/city`.

## Tech Stack

- **React 18** (`^18.3.1`) — UI framework
- **Vite 5** (`^5.4.2`) — Build tool & dev server (`base: '/city/'`)
- **Three.js** (`^0.171.0`) — 3D rendering engine
- **@react-three/fiber** (`^8.16.2`) — React renderer for Three.js
- **@react-three/drei** (`^9.107.2`) — Helpers & abstractions for R3F
- **Tailwind CSS** (`^3.4.13`) — Utility-first styling
- **Framer Motion** (`^11.2.10`) — UI & panel animations
- **Lucide React** (`^0.428.0`) — Icons

## Project Structure

```text
showcase-city/
├── public/
│   └── audio/                         # Ambient city soundtracks (.mp3)
├── src/
│   ├── audio/
│   │   └── AudioManager.js            # Soundscape & audio playback manager
│   ├── city/
│   │   ├── attractions/               # Interactive city districts & attractions
│   │   │   ├── AmusementPark.jsx
│   │   │   ├── CityLandmarks.jsx
│   │   │   ├── ShoppingStreet.jsx
│   │   │   ├── WaterfrontDining.jsx
│   │   │   └── index.js
│   │   ├── buildings/                 # Modular 3D building geometries & assemblies
│   │   │   ├── CylindricalTower.jsx
│   │   │   ├── Landmarks.jsx
│   │   │   ├── MidRiseOffice.jsx
│   │   │   ├── ObservatoryDome.jsx
│   │   │   ├── Skyscraper.jsx
│   │   │   ├── SmallStudio.jsx
│   │   │   ├── assembly.js
│   │   │   ├── sharedAssets.js
│   │   │   └── index.js
│   │   ├── AmbientMotion.jsx          # Ambient scene animations
│   │   ├── BuildingWrapper.jsx        # Interactive building hover/click wrapper
│   │   ├── CameraRig.jsx              # Smooth camera navigation & focus transitions
│   │   ├── CityEnvironment.jsx        # Lighting, sky, and city environment
│   │   ├── CoastlineBeaches.jsx       # Coastal terrain & beaches
│   │   ├── DedicatedCharacter.jsx     # Interactive character controller
│   │   ├── FootballMatch.jsx          # Animated stadium/pitch match
│   │   ├── PortfolioCityCanvas.jsx    # Root R3F Canvas & scene composition
│   │   ├── WaterShader.js             # Custom GLSL water shader
│   │   └── palette.js                 # City color palette constants
│   ├── components/
│   │   ├── AchievementMuseum.jsx      # Achievements display
│   │   ├── Building.jsx               # Base building component
│   │   ├── CityHUD.jsx                # Floating HUD controls & navigation
│   │   ├── CreativeStudio.jsx         # Creative works showcase
│   │   ├── DeveloperHeadquarters.jsx  # About / profile section
│   │   ├── InfoPanel.jsx              # District / building info drawer
│   │   ├── IntroOverlay.jsx           # Intro overlay prompt
│   │   ├── LoadingScreen.jsx          # 3D asset loading screen
│   │   ├── ProjectDetailsPanel.jsx    # Project inspection panel
│   │   ├── UniverseScene.jsx          # Scene wrapper
│   │   ├── WelcomeScreen.jsx          # Landing screen
│   │   └── WorldEnvironment.jsx       # World atmosphere & skybox
│   ├── data/
│   │   ├── portfolioData.js           # City districts, profile & content data
│   │   └── projects.json              # Editable project metadata
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## Quick Start

### 1. Install Dependencies

```bash
cd showcase-city
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open `http://localhost:3000/city/` (or run `npm run dev` from the root `portfolio-react` directory, which proxies `/city` automatically).

### 3. Build for Production

```bash
npm run build
```

When building from the root repository (`npm run build` in `portfolio-react`), `postbuild.js` automatically builds `showcase-city` and copies the output into `dist/city/`.

### 4. Preview Production Build

```bash
npm run preview
```

## Customization

### Editing Projects & City Content

- Project metadata lives in `src/data/projects.json`.
- City districts, profile details, and building mappings live in `src/data/portfolioData.js`.

### Styling

Theme colors and utilities are configured in `tailwind.config.js`, `src/index.css`, and `src/city/palette.js`.

## Mobile Responsive & Performance

- Simplified HUD and touch-friendly controls on mobile devices
- Shared geometries and instanced assets in `src/city/buildings/sharedAssets.js`
- Optimized shadows, lighting, and custom GLSL water shaders

## License

MIT — Feel free to use this for your own portfolio.
