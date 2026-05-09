import { useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function ParentalFigure() {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t / 4) / 4;
    groupRef.current.position.y = Math.sin(t / 2) / 10;
  });

  return (
    <group ref={groupRef}>
      {/* "Parent" Figure */}
      {/* eslint-disable-next-line react/no-unknown-property */}
      <mesh position={[0, 0.5, 0]}>
        {/* eslint-disable-next-line react/no-unknown-property */}
        <capsuleGeometry args={[0.4, 1, 4, 20]} />
        <MeshDistortMaterial
          color="#FF9900"
          speed={2}
          distort={0.2}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>
      {/* eslint-disable-next-line react/no-unknown-property */}
      <mesh position={[0, 1.4, 0]}>
        {/* eslint-disable-next-line react/no-unknown-property */}
        <sphereGeometry args={[0.3, 32, 32]} />
        {/* eslint-disable-next-line react/no-unknown-property */}
        <meshStandardMaterial color="#FF9900" roughness={0.1} metalness={0.8} />
      </mesh>

      {/* "Child" Figure - Smaller and protected */}
      {/* eslint-disable-next-line react/no-unknown-property */}
      <mesh position={[0.5, -0.4, 0.5]}>
        {/* eslint-disable-next-line react/no-unknown-property */}
        <capsuleGeometry args={[0.2, 0.5, 4, 20]} />
        {/* eslint-disable-next-line react/no-unknown-property */}
        <meshStandardMaterial color="#04beff" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* eslint-disable-next-line react/no-unknown-property */}
      <mesh position={[0.5, 0, 0.5]}>
        {/* eslint-disable-next-line react/no-unknown-property */}
        <sphereGeometry args={[0.15, 32, 32]} />
        {/* eslint-disable-next-line react/no-unknown-property */}
        <meshStandardMaterial color="#04beff" roughness={0.2} metalness={0.5} />
      </mesh>
    </group>
  );
}

export function Hero3D() {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <Suspense fallback={null}>
          {/* eslint-disable-next-line react/no-unknown-property */}
          <ambientLight intensity={0.5} />
          {/* eslint-disable-next-line react/no-unknown-property */}
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
            <ParentalFigure />
          </Float>
          <ContactShadows
            position={[0, -2, 0]}
            opacity={0.4}
            scale={10}
            blur={2.5}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default ParentalFigure;
