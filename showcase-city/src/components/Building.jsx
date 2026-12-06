import { useState } from 'react';
import { Color } from 'three';

export default function Building({ id, position, onClick }) {
  const [hovered, setHovered] = useState(false);
  const scale = hovered ? 1.1 : 1;

  const handleClick = () => {
    if (onClick) onClick(id);
  };

  return (
    <mesh
      position={position}
      scale={scale}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color={new Color(0.1, 0.1, 0.1)}
        roughness={0.5}
        metalness={0.2}
      />
    </mesh>
  );
}
