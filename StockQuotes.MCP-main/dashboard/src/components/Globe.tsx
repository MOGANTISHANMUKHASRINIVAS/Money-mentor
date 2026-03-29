import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

export default function Globe() {
  const globeRef = useRef<THREE.Mesh>(null);
  const outerRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) {
      globeRef.current.rotation.y = t * 0.05;
      globeRef.current.rotation.x = Math.sin(t * 0.2) * 0.1;
    }
    if (outerRef.current) {
      outerRef.current.rotation.y = -t * 0.03;
      outerRef.current.rotation.z = t * 0.02;
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1.5} color="#00f3ff" />
      <directionalLight position={[-10, -10, -5]} intensity={1} color="#0044ff" />

      {/* Background Stars / Particles */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

      {/* Core solid sphere */}
      <Sphere ref={globeRef} args={[2.8, 64, 64]}>
        <MeshDistortMaterial
          color="#0a192f"
          attach="material"
          distort={0.1}
          speed={1.5}
          roughness={0.2}
          metalness={0.8}
        />
      </Sphere>

      {/* Wireframe outer sphere (grid) */}
      <Sphere ref={outerRef} args={[2.9, 32, 32]}>
        <meshBasicMaterial
          color="#00f3ff"
          wireframe
          transparent
          opacity={0.15}
        />
      </Sphere>

      {/* Second Wireframe slightly larger */}
      <Sphere args={[3.0, 16, 16]}>
        <meshBasicMaterial
          color="#0044ff"
          wireframe
          transparent
          opacity={0.05}
        />
      </Sphere>

      {/* Rings / Orbits */}
      <mesh rotation={[Math.PI / 2.2, 0, Math.PI / 6]}>
        <ringGeometry args={[3.4, 3.42, 64]} />
        <meshBasicMaterial color="#00f3ff" side={THREE.DoubleSide} transparent opacity={0.3} />
      </mesh>
      
      <mesh rotation={[Math.PI / 1.8, Math.PI / 3, 0]}>
        <ringGeometry args={[3.8, 3.81, 64]} />
        <meshBasicMaterial color="#0044ff" side={THREE.DoubleSide} transparent opacity={0.2} />
      </mesh>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        maxPolarAngle={Math.PI / 2 + 0.2}
        minPolarAngle={Math.PI / 2 - 0.2}
      />
    </>
  );
}
