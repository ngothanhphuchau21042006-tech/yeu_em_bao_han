import React, { useRef, useState, useMemo, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Float, Text, MeshDistortMaterial, PerspectiveCamera, Environment, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const PhotoCrystal = ({ url, index, count }) => {
  const meshRef = useRef();
  const texture = useLoader(THREE.TextureLoader, url);
  const radius = 4;
  const speed = 0.5;

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * speed + (index / count) * Math.PI * 2;
    meshRef.current.position.x = Math.cos(t) * radius;
    meshRef.current.position.z = Math.sin(t) * radius;
    meshRef.current.position.y = Math.sin(t * 2) * 1;
    meshRef.current.rotation.y += 0.02;
    meshRef.current.rotation.z += 0.01;
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 0.1]} />
      <meshStandardMaterial map={texture} transparent opacity={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
};

const ParticleHeart = ({ onHeartClick }) => {
  const groupRef = useRef();
  const count = 20000;
  const [hovered, setHovered] = useState(false);

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const t = Math.random() * Math.PI * 2;
      const r = 0.1 + Math.random() * 0.9;
      const x = r * 16 * Math.pow(Math.sin(t), 3);
      const y = r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const z = (Math.random() - 0.5) * 10 * r;
      const ix = (Math.random() - 0.5) * 200;
      const iy = (Math.random() - 0.5) * 200;
      const iz = (Math.random() - 0.5) * 200;
      temp.push({ 
        x: x * 0.25, y: y * 0.25, z: z * 0.25, 
        ix, iy, iz, speed: 0.02 + Math.random() * 0.05 
      });
    }
    return temp;
  }, [count]);

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i*3] = particles[i].ix;
        positions[i*3+1] = particles[i].iy;
        positions[i*3+2] = particles[i].iz;
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [particles]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const positions = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const p = particles[i];
      const pulse = 1 + Math.sin(t * 2) * 0.05;
      const targetX = p.x * pulse;
      const targetY = p.y * pulse;
      const targetZ = p.z * pulse;
      positions[i * 3] += (targetX - positions[i * 3]) * p.speed;
      positions[i * 3 + 1] += (targetY - positions[i * 3 + 1]) * p.speed;
      positions[i * 3 + 2] += (targetZ - positions[i * 3 + 2]) * p.speed;
    }
    geo.attributes.position.needsUpdate = true;
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.2;
      groupRef.current.scale.setScalar(hovered ? 1.2 : 1);
    }
  });

  return (
    <group ref={groupRef}>
      <points 
        geometry={geo} 
        onClick={onHeartClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <pointsMaterial 
          size={0.15} 
          color={hovered ? "#ffecf0" : "#ff4d6d"} 
          transparent opacity={0.7} 
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

const FloatingHearts = () => {
  const count = 30;
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
        temp.push({ 
            t: Math.random() * 100, 
            factor: 20 + Math.random() * 100, 
            speed: 0.01 + Math.random() / 200, 
            x: -20 + Math.random() * 40, 
            y: -20 + Math.random() * 40, 
            z: -20 + Math.random() * 40 
        });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    particles.forEach((p, i) => {
      p.t += p.speed;
      dummy.position.set(p.x, p.y + Math.sin(p.t) * 5, p.z);
      dummy.rotation.set(p.t, p.t, p.t);
      const s = 0.5 + Math.sin(p.t) * 0.5;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const particleHeartShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0, -0.3, -0.6, -0.3, -0.6, 0);
    shape.bezierCurveTo(-0.6, 0.3, 0, 0.6, 0, 1);
    shape.bezierCurveTo(0, 0.6, 0.6, 0.3, 0.6, 0);
    shape.bezierCurveTo(0.6, -0.3, 0, -0.3, 0, 0);
    return shape;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} rotation={[Math.PI, 0, 0]}>
      <shapeGeometry args={[particleHeartShape]} />
      <meshStandardMaterial color="#ff758f" emissive="#ff4d6d" emissiveIntensity={2} side={THREE.DoubleSide} />
    </instancedMesh>
  );
};

export default function ThreeScene({ images = [], onHeartClick }) {
  return (
    <div className="scene-container glass">
      <Canvas shadows camera={{ position: [0, 0, 20], fov: 45 }}>
        <ambientLight intensity={1} />
        <pointLight position={[10, 10, 10]} intensity={2} />
        <spotLight position={[-10, 10, 10]} angle={0.15} penumbra={1} intensity={2} />
        
        <Suspense fallback={null}>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
            <ParticleHeart onHeartClick={onHeartClick} />
          </Float>

          {images.map((url, i) => (
            <PhotoCrystal key={i} url={url} index={i} count={images.length} />
          ))}

          <FloatingHearts />
        </Suspense>

        <Sparkles count={100} scale={15} size={3} speed={0.5} color="#fff" />
        
        <OrbitControls enableZoom={true} makeDefault />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
