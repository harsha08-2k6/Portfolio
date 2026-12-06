import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import { useEffect, useState } from 'react';

export default function WorldEnvironment() {
  const [cameraPosition, setCameraPosition] = useState([0, 0, 5]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);

  const handleClick = (id) => {
    setSelectedBuilding(id);
    // In a real implementation, this would trigger camera movement toward the building
  };

  return (
    <Canvas shadows camera={{ position: [0, 0, 5], fov: 75 }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={0.8} />

      <Html
        position={[-4, 1.5, -4]}
        style={{ color: 'white', fontSize: '24px', fontFamily: 'monospace', textAlign: 'center' }}
      >
        Welcome to My Digital Universe
      </Html>

      <Html
        position={[-3, -2, -5]}
        style={{ color: '#66ff99', fontSize: '14px', fontFamily: 'monospace', textAlign: 'center' }}
      >
        Explore my world of development, technology, and creativity.
      </Html>

      <Html
        position={[-2, -3, -5]}
        style={{ color: '#ff66ff', fontSize: '12px', fontFamily: 'monospace', textAlign: 'center' }}
      >
        (Press ESC to exit fullscreen)
      </Html>

      <OrbitControls enableDamping={true} />
    </Canvas>
  );
}