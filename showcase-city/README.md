# Premium Interactive 3D Developer Portfolio Showcase

A futuristic digital city portfolio built with React, Three.js, and React Three Fiber. Explore projects, skills, achievements, and creative work in an interactive 3D environment.

## Tech Stack

- **React 18** — UI framework
- **Vite** — Build tool & dev server
- **Three.js** — 3D rendering engine
- **@react-three/fiber** — React renderer for Three.js
- **@react-three/drei** — Useful helpers for R3F
- **Tailwind CSS** — Styling
- **Framer Motion** — Animations
- **Lucide React** — Icons
- **TypeScript** — Type safety

## Project Structure

```
src/
├─ components/
│   ├─ UniverseScene.tsx           # Main 3D scene with buildings
│   ├─ WelcomeScreen.tsx           # Landing screen
│   ├─ Navigation.tsx              # Top navigation bar
│   ├─ ProjectDetailsPanel.tsx     # Project info panel
│   ├─ DeveloperHeadquarters.tsx   # About / profile section
│   ├─ SkillsTower.tsx             # Interactive skills showcase
│   ├─ AchievementMuseum.tsx       # Academic achievements
│   ├─ CreativeStudio.tsx          # Creative works gallery
│   ├─ LearningCenter.tsx          # Tech exploration center
│   └─ CameraController.tsx        # Camera movement logic
├─ data/
│   ├─ projects.json               # Editable project data
│   ├─ skills.json                 # Editable skill data
│   ├─ achievements.json           # Editable achievement data
│   └─ contact.json                # Editable social/contact data
├─ App.tsx
├─ main.tsx
└─ index.css
```

## Quick Start

### 1. Install Dependencies

```bash
cd portfolio
npm install
```

### 2. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

### 3. Build for Production

```bash
npm run build
```

### 4. Preview Production Build

```bash
npm run preview
```

## Customization

### Editing Projects

All project data lives in `src/data/projects.json`. Add new projects there:

```json
{
  "id": "new-project",
  "title": "My New Project",
  "subtitle": "Project subtitle",
  "description": "Project description",
  "category": "Category Name",
  "image": "/assets/images/projects/new-project.png",
  "github": "https://github.com/username/project",
  "demo": "https://project.vercel.app",
  "technologies": ["Tech1", "Tech2"],
  "features": ["Feature 1", "Feature 2"]
}
```

Then add a corresponding building position and accent color in `src/components/UniverseScene.tsx`.

### Adding 3D Models

Replace placeholder box geometries with actual GLTF models:

```bash
# Place your models in:
src/assets/models/
```

Then import them using `useGLTF`:

```tsx
const { scene } = useGLTF('/assets/models/your-model.glb');
```

### Styling

Colors are defined in `tailwind.config.js`. The theme uses:
- Black / Charcoal (background)
- Electric Blue (#00d4ff)
- Neon Cyan
- Violet / Purple accents

### Making Content Editable

All content files use JSON, so you can update data without touching code:

- `projects.json` — Projects
- `skills.json` — Skills tower
- `achievements.json` — Achievement museum
- `contact.json` — Contact center

## Integration into Existing Portfolio

To import this as a section into an existing React portfolio:

1. Copy the `src/components/` folder into your project
2. Copy `src/data/` folder into your project
3. Import components individually:
   ```tsx
   import UniverseScene from './components/UniverseScene';
   import SkillsTower from './components/SkillsTower';
   // etc.
   ```
4. Ensure Tailwind CSS is configured in your project

## Mobile Responsive

The project includes:
- Simplified UI on mobile devices
- Touch-friendly controls
- Alternative layouts for small screens
- Performance optimizations (reduced effects on low-end devices)

## Performance

- Instanced geometry where applicable
- Lazy-loaded assets
- Optimized shadows and lighting
- Mobile-friendly quality settings

## License

MIT — Feel free to use this for your own portfolio.