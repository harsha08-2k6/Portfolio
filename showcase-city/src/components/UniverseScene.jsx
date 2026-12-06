import { useRef, useState } from 'react';
import projects from '../data/projects.json';

const POSITIONS = {
  'ai-datagrid': [-6, 0, -2],
  'covid19-dashboard': [-3, 0, -7],
  'blockchain-voting': [3, 0, -7],
  'cloud-monitor': [6, 0, -2],
  'cybersecure-vault': [0, 0, -11],
};

const ACCENTS = {
  'ai-datagrid': '#00d4ff',
  'covid19-dashboard': '#00ffa3',
  'blockchain-voting': '#b388ff',
  'cloud-monitor': '#ff9f43',
  'cybersecure-vault': '#ff4d7a',
};

const HEIGHTS = {
  'ai-datagrid': 4,
  'covid19-dashboard': 3,
  'blockchain-voting': 3.5,
  'cloud-monitor': 4.5,
  'cybersecure-vault': 5,
};

function ProjectBuilding({ project, position, accent, height, onSelect }) {
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  return (
    <group position={position}>
      {/* Building body */}
      <mesh
        ref={meshRef}
        position={[0, height / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelect) onSelect(project);
        }}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2, height, 2]} />
        <meshStandardMaterial
          color={hovered ? accent : '#1a1a24'}
          emissive={accent}
          emissiveIntensity={hovered ? 0.6 : 0.15}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Glowing cap */}
      <mesh position={[0, height + 0.15, 0]}>
        <boxGeometry args={[2.2, 0.15, 2.2]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} />
      </mesh>

      {/* Base podium */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[3, 0.2, 3]} />
        <meshStandardMaterial color="#0d0d14" metalness={0.9} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function UniverseScene({ onSelect }) {
  return (
    <group>
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -5]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#05050a" metalness={0.6} roughness={0.7} />
      </mesh>

      {/* Grid helper glow */}
      <gridHelper args={[60, 60, '#00d4ff', '#0a1a24']} position={[0, 0.01, -5]} />

      {projects.map((project) => (
        <ProjectBuilding
          key={project.id}
          project={project}
          position={POSITIONS[project.id] ?? [0, 0, -5]}
          accent={ACCENTS[project.id] ?? '#00d4ff'}
          height={HEIGHTS[project.id] ?? 3}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

export default UniverseScene;
