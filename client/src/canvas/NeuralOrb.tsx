import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface OrbCanvasProps {
  mouseNormalized: { x: number; y: number };
}

function ParticleSphere({ mouseNormalized }: { mouseNormalized: { x: number; y: number } }) {
  const pointsRef = useRef<THREE.Points>(null);
  const core1Ref = useRef<THREE.Mesh>(null);
  const core2Ref = useRef<THREE.Mesh>(null);
  
  // Torus wireframe rings
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  const PARTICLE_COUNT = window.innerWidth < 768 ? 1000 : 3000;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const cols = new Float32Array(PARTICLE_COUNT * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const theta = Math.acos(1 - (2 * (i + 0.5)) / PARTICLE_COUNT);
      const phi = (2 * Math.PI * i) / goldenRatio;
      const radius = 2.2;

      const x = radius * Math.sin(theta) * Math.cos(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(theta);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // Color gradations based on Y coordinates
      const yNorm = (y + radius) / (radius * 2);
      if (yNorm < 0.33) {
        // Cyan
        cols[i * 3] = 0.024;
        cols[i * 3 + 1] = 0.714;
        cols[i * 3 + 2] = 0.831;
      } else if (yNorm < 0.66) {
        // Violet
        cols[i * 3] = 0.545;
        cols[i * 3 + 1] = 0.361;
        cols[i * 3 + 2] = 0.965;
      } else {
        // Indigo
        cols[i * 3] = 0.388;
        cols[i * 3 + 1] = 0.4;
        cols[i * 3 + 2] = 0.945;
      }
    }
    return { positions: pos, colors: cols };
  }, [PARTICLE_COUNT]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // 1. Breathing scale pulses
    const scaleVal = 1 + Math.sin(t * 0.8) * 0.03;
    if (pointsRef.current) {
      pointsRef.current.scale.setScalar(scaleVal);

      // Base rotation
      pointsRef.current.rotation.y = t * 0.06;
      pointsRef.current.rotation.x = t * 0.02;

      // Mouse magnetic tilt with smooth lerping
      const targetRotationX = mouseNormalized.y * 0.3;
      const targetRotationY = mouseNormalized.x * 0.3;
      pointsRef.current.rotation.x += (targetRotationX - pointsRef.current.rotation.x) * 0.05;
      pointsRef.current.rotation.y += (targetRotationY - pointsRef.current.rotation.y) * 0.05;
    }

    // 2. Animate core meshes
    if (core1Ref.current) {
      core1Ref.current.scale.setScalar(scaleVal * 1.4);
      core1Ref.current.rotation.y = -t * 0.05;
    }
    if (core2Ref.current) {
      core2Ref.current.scale.setScalar(scaleVal * 0.8);
      core2Ref.current.rotation.x = t * 0.04;
    }

    // 3. Rotating ambient light rings
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = t * 0.15;
      ring1Ref.current.rotation.y = t * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -t * 0.12;
      ring2Ref.current.rotation.z = t * 0.05;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.2;
      ring3Ref.current.rotation.x = -t * 0.07;
    }
  });

  return (
    <group>
      {/* 3D Particle Points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.018} vertexColors transparent opacity={0.85} sizeAttenuation depthWrite={false} />
      </points>

      {/* Layered Inner Core Glow */}
      <mesh ref={core1Ref}>
        <sphereGeometry args={[1.0, 16, 16]} />
        <meshBasicMaterial color="#6366F1" transparent opacity={0.06} wireframe />
      </mesh>
      <mesh ref={core2Ref}>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.12} wireframe />
      </mesh>

      {/* Ambient Wireframe Rings */}
      <mesh ref={ring1Ref} rotation={[0, 0, 0]}>
        <torusGeometry args={[2.3, 0.015, 8, 48]} />
        <meshBasicMaterial color="#6366F1" transparent opacity={0.08} wireframe />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[2.5, 0.01, 8, 48]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.06} wireframe />
      </mesh>
      <mesh ref={ring3Ref} rotation={[-Math.PI / 6, Math.PI / 3, 0]}>
        <torusGeometry args={[2.7, 0.008, 8, 48]} />
        <meshBasicMaterial color="#06B6D4" transparent opacity={0.04} wireframe />
      </mesh>
    </group>
  );
}

export const NeuralOrb: React.FC<OrbCanvasProps> = ({ mouseNormalized }) => {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true }}>
        <ambientLight intensity={0.5} />
        <ParticleSphere mouseNormalized={mouseNormalized} />
      </Canvas>
    </div>
  );
};

export default NeuralOrb;
