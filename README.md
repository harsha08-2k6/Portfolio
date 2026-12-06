# Siva Harsha Vardhan Reddy: Interactive Developer Portfolio & Creative Showcase

[![Live Demo](https://img.shields.io/badge/Live_Demo-sivaharshavardhanreddys--portfolio.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://sivaharshavardhanreddys-portfolio.vercel.app/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-harsha08--2k6%2FPortfolio-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/harsha08-2k6/Portfolio)

[![Frontend](https://img.shields.io/badge/Frontend-React_19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Bundler](https://img.shields.io/badge/Bundler-Vite_8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Headless CMS](https://img.shields.io/badge/CMS-Sanity_v3-F03E2F?logo=sanity&logoColor=white)](https://www.sanity.io)
[![Physics Engine](https://img.shields.io/badge/Physics-Matter.js_0.20-4B5563)](https://brm.io/matter-js/)
[![Motion](https://img.shields.io/badge/Motion-Framer_Motion_14-0055FF?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![Animations](https://img.shields.io/badge/Animations-GSAP_3.15-88CE02?logo=greensock&logoColor=white)](https://greensock.com/gsap/)
[![Email Service](https://img.shields.io/badge/Email-EmailJS_Browser-FF9900)](https://www.emailjs.com/)
[![PWA](https://img.shields.io/badge/PWA-Offline_Ready-5A0FC8)](https://web.dev/progressive-web-apps/)
[![3D WebGL](https://img.shields.io/badge/3D-Three.js_%2B_R3F-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Edge-Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Deployment](https://img.shields.io/badge/Vercel-Deployed-000000?logo=vercel&logoColor=white)](https://sivaharshavardhanreddys-portfolio.vercel.app/)

**Live Application:** [https://sivaharshavardhanreddys-portfolio.vercel.app/](https://sivaharshavardhanreddys-portfolio.vercel.app/)  
**Content Studio:** [https://sivaharshavardhanreddys-portfolio.vercel.app/studio](https://sivaharshavardhanreddys-portfolio.vercel.app/studio)  
**GitHub Repository:** [https://github.com/harsha08-2k6/Portfolio](https://github.com/harsha08-2k6/Portfolio)

---

**Siva Harsha's Portfolio** is a high-performance, full-stack personal portfolio, creative showcase, and headless CMS content platform built for **Tamlampudi Siva Harsha Vardhan Reddy** — Full Stack Developer, Video Editor, and Cybersecurity Enthusiast.

Unlike conventional static resume pages, this portfolio functions as an interactive web experience. It combines 2D rigid-body physics simulations (`matter-js`), cursor-tracking spring mechanics (`framer-motion`), procedural canvas character animations (`gsap`), an explorable **3D WebGL Portfolio City** (`three` / `@react-three/fiber` at `/city`), background ambient audio with real-time animated waveform visualizers, dynamic headless content management via embedded **Sanity Studio v3**, and offline-first Progressive Web App (PWA) resilience with automated build-time cache manifest generation.

---

## 🏛️ System Architecture

The application is structured into a React single-page frontend with micro-animations and physics layers, a standalone **3D Portfolio City** WebGL app mounted at `/city`, an embedded Sanity Studio v3 dashboard running under `/studio`, cloud-based Sanity Content Lake storage with GROQ querying, and a serverless EmailJS dispatch pipeline.

```mermaid
flowchart TD
    User([Visitor / Browser])

    subgraph Client["React 19 + Vite Frontend SPA"]
        Navbar["Floating Capsule Navbar (Framer Motion)"]
        Hero["Hero & Word-by-Word Reveal (TextBoxReveal)"]
        CityCTA["Explore 3D City CTA (ExploreCityButton)"]
        Audio["Ambient Audio & Waveform Equalizer (MusicToggleButton)"]
        Matrix["System Core Technical Arsenal"]
        Showcase["Featured Projects (Top 3) & Spring Card (Skiper80)"]
        Physics["FolderFloat 2D Rigid Physics (Matter.js)"]
        Reels["Hover Video Showreels & Media Lightbox"]
        Details["Case Studies, PhishGuard Research & Code Trees"]
        ContactForm["Start Project Form & Toast Alerts"]
        PWA["PWA Service Worker & Offline Auto-Reconnect (sw.js)"]
    end

    subgraph City3D["Showcase City 3D App (/city)"]
        R3F["React 18 + Three.js / React Three Fiber"]
        CityWorld["Interactive Coastline, Landmarks, HUD & Ambient Audio"]
    end

    subgraph CMS["Sanity Headless CMS"]
        Studio["Embedded Sanity Studio v3 (/studio)"]
        DataLake[("Sanity Content Lake (5g58c4t6)")]
        ProjectSchema["Project Schema (Case Studies, Tech, Code)"]
        PhotoSchema["Photo Schema (Galleries, Travel, Video)"]
        CDN["Sanity Global Edge CDN & Image Pipeline"]
    end

    subgraph Services["External Services & Hosting"]
        EmailJS["EmailJS Browser Dispatch (Direct Inbox)"]
        EdgeHost["Vercel & Cloudflare Workers (vercel.json / wrangler.jsonc)"]
        GoogleFonts["Google Fonts CDN (Bebas Neue, Outfit, Inter)"]
    end

    User --> Hero
    Hero --> CityCTA
    CityCTA -->|/city| R3F
    R3F --> CityWorld
    Hero --> Audio
    Hero --> Matrix
    Matrix --> Showcase
    Showcase --> Details
    Showcase --> Physics
    Physics --> Reels
    Reels --> ContactForm

    Client <--> PWA
    ContactForm --> EmailJS
    Client --> GoogleFonts

    Studio --> ProjectSchema
    Studio --> PhotoSchema
    ProjectSchema --> DataLake
    PhotoSchema --> DataLake
    DataLake --> CDN
    CDN --> Client

    User --> EdgeHost
    EdgeHost -->|/studio/*| Studio
    EdgeHost -->|/city/*| R3F
    EdgeHost -->|/*| Client
```

*The diagram represents the principal application architecture, CMS data pipelines, and client-side physics runtimes.*

---

## ✨ Key Capabilities

### 🌆 Interactive 3D Portfolio City (`showcase-city` at `/city`)
- **Full WebGL World:** Standalone React 18 + Three.js (`@react-three/fiber`, `@react-three/drei`) 3D city experience launched from the Hero's `ExploreCityButton` or directly at `/city`.
- **Rich Interactive Districts:** Features custom coastline beaches, water shaders, skyscrapers, landmarks, an amusement park, waterfront dining, a football match, dedicated character navigation, and a 3D HUD with project inspection panels and ambient audio tracks.
- **Seamless Build & Routing Integration:** `vite.config.js` proxies `/city` during development, `postbuild.js` builds `showcase-city` into `dist/city/` (enforcing Cloudflare Workers' 25 MiB per-file limit), and `public/sw.js` bypasses `/city` routes so the 3D app manages its own navigation.

### 🪐 2D Rigid-Body Physics Engine (`FolderFloat`)
- **Matter.js Physical World:** Interactive floating notes powered by 2D physics engine `matter-js` with gravity calculations, restitution bounce, inertia, and drift forces.
- **Pointer Drag & Throw Dynamics:** Real-time pointer capture allows visitors to pick up, throw, and collide interactive pills inside constrained physical bounding walls.
- **Adaptive Reduced Motion:** Listens to `prefers-reduced-motion` media queries and gracefully halts physics simulation for accessible browsing.

### 🎯 Spring Physics Floating Showcase (`Skiper80Showcase`)
- **Buttery Cursor Tracking:** Floating project card smoothly follows user cursor coordinates using Framer Motion springs (`damping: 22`, `stiffness: 180`, `mass: 0.55`).
- **Interactive Drag-to-Inspect:** Users can drag preview cards anywhere across the viewport without snapping back while interacting.
- **Clamped Viewport Boundaries:** Bounds tracking prevents floating preview cards from clipping past viewport edges.

### 🎨 Headless Content Management (Sanity Studio v3)
- **Embedded Studio Route:** Content editors can access the full visual CMS dashboard at `/studio` without third-party portal redirection.
- **Dynamic Project Schemas:** Manages case studies with metadata, live preview URLs, GitHub repositories, client names, industry tags, code architecture file trees, and challenges/solutions.
- **Multi-Asset Photo & Travel Archive:** Dedicated photo schema supporting multi-image uploads, categorized tags (`Photos`, `Travel`, `Videos`), and high-res video streaming.
- **Ultra-Fast GROQ Queries:** Sub-100ms response times delivered via Sanity's global edge caching CDN.

### 🎵 Ambient Audio Player & Waveform Equalizer
- **Skiper25 Audio Component:** Background track playback (`/song.mp3`) with an interactive floating toggle button.
- **Reactive Dancing Equalizer Bars:** Real-time animated waveform height simulation reacting continuously while audio is playing.
- **Lifecycle Cleanliness:** Safely disposes audio instances on unmount and pauses immediately on `beforeunload` events.

### 🎬 Creative Video Showreels & Media Lightbox
- **Hover-to-Play Video Cards:** Demonstrates video editing reels on hover with auto-restart, seamless loop cycling, and fallback to muted autoplay.
- **Custom Sound Controls:** Interactive per-card mute/unmute buttons overlaying video preview frames.
- **Keyboard-Navigated Lightbox:** Fullscreen modal lightbox supporting arrow keys (`ArrowLeft`, `ArrowRight`) to cycle through multi-image galleries and `Escape` to close.

### 💻 Comprehensive Case Studies & Architecture Breakdown
- **Streamlined Project Showcase:** Displays the top 3 featured projects on the homepage with a full archive view (`AllProjects`), refined card layouts, and interactive case studies.
- **PhishGuard Research View & Code Trees:** Includes dedicated research views (such as PhishGuard) alongside terminal bash-style code editors displaying project directory structures with macOS window controls.
- **Challenges & Solutions Matrix:** Dedicated sections highlighting real-world engineering hurdles and architectural resolutions for each project.
- **Dynamic Markdown Parsing:** Employs `react-markdown` and `rehype-raw` for rich markdown formatting.

### 📬 Serverless Contact Pipeline (`StartProject`)
- **Direct EmailJS Browser Integration:** Dispatches visitor inquiries straight to developer email inbox without a custom backend server.
- **Form Validation & Toast Alerts:** Real-time validation with floating SVG toast feedback alerts (success, error, and informational).
- **Persistent WhatsApp CTA:** Floating direct link initiating instant messaging with pre-composed inquiries.

### ⚡ Progressive Web App (PWA) & Offline Resilience
- **Automated Postbuild Cache Injection:** Custom `postbuild.js` pipeline automatically analyzes hashed assets in `dist/assets` and injects them into `dist/sw.js`, while excluding `/city` routes from root SPA fallback.
- **Modern Offline UI & Auto-Reconnect:** Native `online` / `offline` event listeners render a redesigned dark-themed offline screen with automatic connection restoration and retry capabilities.
- **Error Simulation Mode:** Includes a dev-mode simulation bar (`?dev=true`) to test 404, offline, and timeout states interactively.

### 📊 Live GitHub Statistics & Telemetry (`GitHubStats`)
- **Real-Time Profile & Repo Telemetry:** Direct communication with the GitHub REST API for `@harsha08-2k6` aggregating public repository counts, star counts, and weekly activity.
- **Accurate 365-Day Commit Heatmap:** Renders a 5-level mint-green intensity activity heatmap matching official GitHub contribution metrics.
- **Efficient Rate-Limit Strategy:** Authenticates optionally via `VITE_GITHUB_TOKEN` to access 5,000 requests/hr, paired with automated 15-minute polling intervals and manual refresh triggers.

### 🧭 Floating Capsule Navbar with Spring Physics (`Navbar`)
- **Adaptive Scroll Visibility:** Intelligently hides on the initial Hero section to preserve full-bleed visual impact, then smoothly fades and slides down into view once visitors scroll into content sections or navigate to subpages.
- **Page-Sequential Navigation Options:** Structured strictly according to the webpage sections: **About** &rarr; **Stack** &rarr; **Projects** &rarr; **Interests** &rarr; **Contact**.
- **Gliding Spring Layout Indicator:** Powered by Framer Motion's `layoutId="activeNavPill"` and `layoutId="activeNavUnderline"` with physics-calibrated spring dynamics (`stiffness: 380`, `damping: 30`) to fluidly glide the active pill highlight and underline between buttons without abrupt jumps.
- **Real-Time Scroll Spy & Smooth Breathing Room:** Automatically syncs the highlighted pill with viewport scroll position at 60 FPS using `requestAnimationFrame`, paired with `scroll-margin-top` for clean breathing room beneath the bar.
- **Permanent `.SHVR` Brand Anchor:** Fixed at the top-left across all views, serving as an instant one-click shortcut back to the Hero section.

### 🎭 Procedural Crowd Canvas Animation (`Skiper39`)
- **GSAP Canvas Sprite Simulation:** Renders walking character sprites from a Peeps illustration sprite sheet using custom GSAP easing functions.
- **Dynamic Character Generation:** Grounded randomized trajectories, continuous scaling, and automatic stage resize handling.

---

## 🛠️ Technology Stack

| Layer | Technologies | Purpose |
|---|---|---|
| **Frontend Framework** | React 19 (`react`, `react-dom` `^19.2.6`) | Component-based, concurrent rendering UI architecture |
| **3D WebGL City (`/city`)** | Three.js (`^0.171.0`), `@react-three/fiber` (`^8.16.2`), `@react-three/drei` (`^9.107.2`) | Interactive 3D portfolio city with custom shaders, landmarks, and HUD |
| **Build Tool & Bundler** | Vite 8 (`^8.0.12`), `@vitejs/plugin-react` | Ultra-fast development server, HMR, and Rollup build pipeline |
| **Physics Engine** | Matter.js (`^0.20.0`) | 2D rigid-body physical simulations, drift forces, collisions, and drag dynamics |
| **Motion & Spring Physics** | Framer Motion (`^14.3.0`) | Smooth spring cursor tracking, modal layout transitions, and entrance/exit animations |
| **Canvas & Tweens** | GSAP 3 (`^3.15.0`) | High-performance canvas character sprite animations and easing math |
| **Headless CMS Studio** | Sanity Studio v3 (`^6.18.0`), `@sanity/vision` | Real-time content editing studio embedded at `/studio` |
| **CMS Client & Images** | `@sanity/client` (`^8.9.0`), `@sanity/image-url` | Fast GROQ query execution, CDN caching, and responsive image URL builder |
| **Markdown Parsing** | `react-markdown` (`^10.1.0`), `rehype-raw` (`^7.0.0`) | Rich markdown case study rendering and HTML sanitization |
| **Communications** | `@emailjs/browser` (`^5.0.2`) | Serverless client-side email dispatching for project inquiry forms |
| **Iconography** | Lucide React (`^1.59.0`), Custom SVG Sprites | Clean, scalable vector icons across modals, buttons, and links |
| **Styling & Design System** | Vanilla CSS, CSS Variables, Glassmorphism | Bespoke dark cyberpunk theme, micro-animations, and responsive layouts |
| **PWA & Offline** | Service Worker (`sw.js`), `postbuild.js` | Automated asset caching, `/city` build bundling, and offline auto-reconnect |
| **Hosting & Routing** | Cloudflare Workers (`wrangler.jsonc`), Vercel (`vercel.json`) | Edge deployment, SPA fallback routing, and multi-service rewrites |
| **Version Control** | Git, GitHub | Distributed version control and CI/CD deployment pipelines |

---

## 📂 Repository Structure

```text
portfolio-react/
├── public/                      # Static assets served at root
│   ├── images/peeps/            # Sprite sheets for GSAP crowd canvas simulation
│   ├── favicon.svg              # Custom SVG browser tab icon
│   ├── hero.webp / hero.png     # Optimized hero portrait images
│   ├── icons.svg                # Inline SVG symbol definitions
│   ├── llms.txt                 # Structured markdown summary for AI & LLM crawlers
│   ├── resume.html              # Standalone high-contrast responsive resume
│   ├── resume.pdf               # Downloadable PDF resume
│   ├── song.mp3                 # Background audio track for music player
│   ├── sw.js                    # Service worker script with caching strategies
│   └── video1.mp4 - video3.mp4  # Showcase video reel preview files
│
├── src/                         # React 19 application source code
│   ├── assets/                  # Bundled assets and image imports
│   ├── components/              # Modular UI components
│   │   ├── FolderFloat/         # 2D physics-based floating folder
│   │   │   ├── FolderFloat.css
│   │   │   └── FolderFloat.jsx
│   │   ├── PhotoArchive/        # Media gallery with modal lightbox
│   │   │   ├── PhotoArchive.css
│   │   │   └── PhotoArchive.jsx
│   │   ├── About.jsx            # Bio, animated count-up statistics & infinite marquee
│   │   ├── AllProjects.jsx      # Complete projects archive page
│   │   ├── Contact.jsx          # Contact footer with magnetic CTA buttons
│   │   ├── Cursor.jsx           # Custom glowing cursor follower
│   │   ├── Demos.jsx            # Video showcase reels with sound controls
│   │   ├── ExploreCityButton.css# Styling for 3D city launch CTA
│   │   ├── ExploreCityButton.jsx# Hero CTA launching the /city 3D experience
│   │   ├── Footer.jsx           # Compact footer branding
│   │   ├── GitHubStats.css      # Mint-themed GitHub widget styling
│   │   ├── GitHubStats.jsx      # Live GitHub statistics & 365-day commit heatmap
│   │   ├── Hero.jsx             # Hero section with role typewriter & audio toggle
│   │   ├── InfoDocument.jsx     # Privacy Policy and Terms & Conditions viewer
│   │   ├── MusicToggleButton.jsx# Ambient audio player with live equalizer bars
│   │   ├── Navbar.css           # Glassmorphism capsule pill styling & spring motion
│   │   ├── Navbar.jsx           # Floating pill navbar with Framer Motion layout transitions
│   │   ├── NotFound.jsx         # 404 page & offline connection error handler
│   │   ├── ProjectDetails.jsx   # In-depth project case study view
│   │   ├── Projects.jsx         # Featured projects grid loaded from Sanity
│   │   ├── Skiper39.jsx         # GSAP procedural crowd canvas component
│   │   ├── Skiper80Showcase.jsx # Spring physics cursor-following project preview
│   │   ├── Skiper8Preloader.jsx # Multilingual greeting loader with SVG slide-up
│   │   ├── StartProject.jsx     # Project inquiry form powered by EmailJS
│   │   ├── TechnicalArsenal.jsx # System core interactive skill matrix
│   │   ├── TerminalPlayground.css# Interactive terminal styling
│   │   ├── TerminalPlayground.jsx# Interactive terminal component
│   │   ├── TextBoxReveal.jsx    # Word-by-word tokenized reveal animation
│   │   └── WhatsAppFloat.jsx    # Persistent floating WhatsApp connect button
│   ├── hooks/
│   │   └── useScrollReveal.js   # IntersectionObserver scroll animation hook
│   ├── App.css                  # Core component layouts & utility classes
│   ├── App.jsx                  # Root state coordinator and preloader manager
│   ├── client.js                # Sanity client connection & image URL builder
│   ├── index.css                # Global styles, typography & color variables
│   ├── main.jsx                 # Application entry point
│   └── sanityClient.js          # Sanity client reference instance
│
├── showcase-city/               # Standalone 3D WebGL Portfolio City (/city)
│   ├── public/audio/            # Ambient audio tracks for the 3D city
│   ├── src/
│   │   ├── audio/               # AudioManager for 3D soundscapes
│   │   ├── city/                # Three.js / R3F city world, shaders, buildings & attractions
│   │   ├── components/          # City HUD, WelcomeScreen, ProjectDetailsPanel, UniverseScene
│   │   └── data/                # City portfolio data & projects.json
│   ├── package.json             # Showcase City dependencies (React 18, Three.js, R3F)
│   └── vite.config.js           # Standalone Vite config with /city/ base path
│
├── studio/                      # Embedded Sanity Studio v3 project
│   ├── schemaTypes/             # Sanity data schemas
│   │   ├── index.js             # Schema exports aggregator
│   │   ├── photo.js             # Media & photo gallery schema
│   │   └── project.js           # Project case study schema
│   ├── sanity.cli.js            # Sanity CLI configuration
│   ├── sanity.config.js         # Sanity Studio dashboard configuration
│   └── package.json             # Sanity Studio dependencies
│
├── index.html                   # HTML template with font preloads & Netlify form
├── package.json                 # Root dependencies and npm scripts
├── postbuild.js                 # Builds showcase-city into dist/city & injects SW cache manifest
├── vercel.json                  # Multi-service proxy & routing configuration
├── vite.config.js               # Vite build config with /city middleware & Rollup chunking
└── wrangler.jsonc               # Cloudflare Workers deployment configuration
```

---

## 🚀 Quick Start Guide

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js 18+**
- **npm** or **pnpm** / **yarn**
- **Git**

---

### Option A: Complete Project Setup (Recommended)

From the project root:

```bash
# 1. Clone repository
git clone https://github.com/harsha08-2k6/Portfolio.git
cd Portfolio

# 2. Install root frontend dependencies
npm install

# 3. Install Sanity Studio dependencies
cd studio
npm install
cd ..

# 4. Launch the Vite development server
npm run dev
```

Open your browser at `http://localhost:5173`.

---

### Option B: Running Sanity Studio Locally

To manage portfolio content locally using the Sanity Studio dashboard:

```bash
cd studio
npm run dev
```

- **Sanity Studio Dashboard:** `http://localhost:3333`
- **Vision Playground:** Built into the Studio header for executing and testing GROQ queries.

---

### Option C: Production Build, 3D City & Edge Preview

To build the main portfolio, bundle `showcase-city` into `dist/city/`, inject the service worker manifest, and preview via Cloudflare Wrangler:

```bash
# 1. Run Vite build and execute postbuild.js (builds root + showcase-city)
npm run build

# 2. Preview locally with Cloudflare Wrangler
npm run preview

# 3. Deploy to Cloudflare Workers
npm run deploy
```

---

## 📡 Core Functional Modules

| Module | Primary Responsibility |
|---|---|
| **ExploreCityButton & Showcase City** | Launches the standalone React Three Fiber / Three.js 3D portfolio city at `/city` |
| **Hero & TextBoxReveal** | Runs typewriter title loops, word-by-word tokenized reveals, and hosts the ambient music toggle & 3D city CTA |
| **MusicToggleButton** | Manages background audio playback (`/song.mp3`) and animates equalizer bars in real time |
| **TechnicalArsenal** | Interactive matrix displaying technical skills with cross-category synchronized glowing highlights |
| **Skiper80Showcase** | Follows cursor via Framer Motion spring physics with drag-to-inspect and modal case study triggers |
| **GitHubStats** | Real-time GitHub commit counter, live 365-day commit heatmap, star tallies, and repo activity |
| **Navbar** | Floating glassmorphism pill capsule navigation with Framer Motion spring layout transitions, adaptive scroll spy, and permanent `.SHVR` brand anchor |
| **Sanity Content Client** | Executes GROQ queries, fetches project records, and builds responsive image URLs via CDN |
| **FolderFloat** | Simulates 2D rigid-body physical gravity, drift, and throw physics via Matter.js |
| **Demos & PhotoArchive** | Renders hover video cards with custom mute buttons and fullscreen multi-image lightbox |
| **ProjectDetails** | Displays in-depth project briefs, terminal bash code trees, tech pills, and challenges/solutions |
| **StartProject** | Validates client inputs, dispatches emails via EmailJS, and displays animated toast confirmations |
| **Service Worker & PWA** | Caches critical assets, listens to online/offline state, and delivers offline error screens |
| **InfoDocument** | Displays formatted Privacy Policy and Terms & Conditions documents in interactive modals |

---

## 🌐 Live Deployment

The portfolio is deployed and active in production:

- **Frontend Deployment (Vercel):** [https://sivaharshavardhanreddys-portfolio.vercel.app/](https://sivaharshavardhanreddys-portfolio.vercel.app/)
- **Embedded Studio (Sanity):** [https://sivaharshavardhanreddys-portfolio.vercel.app/studio](https://sivaharshavardhanreddys-portfolio.vercel.app/studio)
- **Source Repository:** [https://github.com/harsha08-2k6/Portfolio](https://github.com/harsha08-2k6/Portfolio)

### Vercel Multi-Service Routing
The project uses Vercel's multi-service architecture via [`vercel.json`](file:///d:/portfolio-react/vercel.json):
```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "services": {
    "app": { "root": ".", "framework": "vite" },
    "studio": { "root": "studio", "framework": "sanity" }
  },
  "rewrites": [
    { "source": "/studio/(.*)", "destination": { "service": "studio" } },
    { "source": "/studio", "destination": { "service": "studio" } },
    { "source": "/(.*)", "destination": { "service": "app" } }
  ]
}
```
- Requests to `/studio` are dynamically served by the Sanity Studio service.
- All other application routes are handled by the main React Vite application.

### Production Checklist
- [x] Configure Sanity Project ID (`5g58c4t6`) and `production` dataset.
- [x] Configure EmailJS keys (`SERVICE_ID`, `TEMPLATE_ID`, `PUBLIC_KEY`).
- [x] Manual Rollup chunking enabled for `vendor-framer`, `vendor-sanity`, and `vendor-react`.
- [x] Verify PWA service worker asset injection via `postbuild.js`.
- [x] Enable SSL/TLS certificates and HTTPS encryption across all routes.
- [x] High-contrast accessibility compliance and Google Fonts preloading.

---

## 🔐 Security & Performance

- **Zero Server-Side Secret Leakage:** Uses client-safe public keys for EmailJS and public Sanity CDN read tokens.
- **Rollup Code Splitting:** Heavy vendor packages (`framer-motion`, `@sanity`, `react`) are separated into standalone chunks in `vite.config.js` to ensure fast initial page loads.
- **Font & Asset Preloading:** Critical font files (`Bebas Neue`, `Inter`, `Outfit`) and hero images are preloaded in `index.html` to prevent layout shifts (CLS).
- **Graceful Offline Degradation:** If internet connectivity drops, the application detects network changes instantly and serves an interactive offline fallback with reconnect retry capabilities.

---

## 🎯 Project Objectives

- **Break Beyond Traditional Portfolios:** Replace static, text-heavy developer templates with an engaging, interactive creative experience.
- **Merge Web Engineering with Real Physics:** Demonstrate real-time 2D physics simulations (`matter-js`) and spring motion (`framer-motion`) directly in a web environment.
- **Empower Real-Time Content Authoring:** Integrate a headless CMS (Sanity v3) allowing instant project updates without requiring redeployments.
- **Showcase Multi-Disciplinary Skills:** Highlight competencies across full-stack web development, video editing showreels, and cybersecurity practices under a unified roof.
- **Deliver Sub-Second Performance:** Maintain fast load times, automated PWA caching, and responsive design across all devices.

---

## 🔮 Future Improvements

- [x] **Live GitHub Statistics Widget:** Real-time commit counter, live 365-day contribution heatmap, total stars, and repository activity fetched directly via GitHub REST API.
- [x] **Floating Capsule Navbar:** Frosted-glass pill navbar with adaptive scroll visibility, Framer Motion spring layout transitions, and page-synced navigation.
- [x] **Interactive 3D WebGL Portfolio City (`/city`):** Three.js / React Three Fiber interactive 3D city experience launched from the Hero.
- [ ] **Technical Blog via Sanity:** Dedicated engineering blog section powered by Sanity CMS schemas.
- [ ] **Theme Customizer:** Accent color picker allowing visitors to switch between cyber-mint, electric-purple, and sunset-amber palettes.

---

## 🤝 Contributing

Contributions, bug reports, and suggestions are welcome!

1. Fork the repository: `https://github.com/harsha08-2k6/Portfolio`
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "feat: add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request describing your changes.

---

## 📄 License

This project is licensed under the **MIT License** - see the `LICENSE` file for details. Built with care by **Tamlampudi Siva Harsha Vardhan Reddy**.

---

## ⭐ Support & Connect

If you find this portfolio inspiring or useful for your own projects, please give the repository a **Star** on GitHub!

- **Live Application:** [https://sivaharshavardhanreddys-portfolio.vercel.app/](https://sivaharshavardhanreddys-portfolio.vercel.app/)
- **GitHub Profile:** [@harsha08-2k6](https://github.com/harsha08-2k6)
- **LinkedIn Profile:** [in/siva-harsha-vardhan-reddy](https://www.linkedin.com/in/siva-harsha-vardhan-reddy/)
- **X (Twitter):** [@harsha08_2k6](https://x.com/harsha08_2k6)
- **Instagram:** [@_name_is_harsha_](https://www.instagram.com/_name_is_harsha_/)
- **Direct Email:** [tsivaharshavardhanreddy08@gmail.com](mailto:tsivaharshavardhanreddy08@gmail.com)
