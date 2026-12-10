import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { Ship } from './Ship';
import { ProceduralNebulaBackground } from './ProceduralNebulaBackground';
import { ShipParameters } from '../types';
import { ViewMode } from './Multiview';

interface SceneProps {
  shipParams: ShipParameters;
  shipRef: React.RefObject<THREE.Group | null>;
  hullMaterial: THREE.MeshStandardMaterial;
  viewMode: ViewMode;
  environmentPreset: string;
  lightingIntensity: number;
  isExploded: boolean;
  onModelLoaded: () => void;
  focusSignal: number;
}

// Large models can take a frame or two to settle after a parameter change.
const FRAME_DELAY_MS = 120;
const FRAME_PADDING = 1.35;
const FRAME_MARGIN = 0.9;
const MIN_ORBIT_DISTANCE = 5;

function CameraFramer({ shipRef, focusSignal, onModelLoaded }: {
  shipRef: React.RefObject<THREE.Group | null>;
  focusSignal: number;
  onModelLoaded: () => void;
}) {
  const { camera, controls } = useThree();

  useEffect(() => {
    onModelLoaded();

    const timer = window.setTimeout(() => {
      const ship = shipRef.current;
      if (!ship) return;

      ship.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(ship);
      if (box.isEmpty()) return;

      const sphere = box.getBoundingSphere(new THREE.Sphere());
      const center = sphere.center;
      const radius = Math.max(sphere.radius, 0.001);
      const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov);
      const fit = radius / Math.sin(Math.min(fov, Math.PI) / 2);
      const distance = fit * FRAME_PADDING;

      const direction = new THREE.Vector3(1, 0.55, 1).normalize();
      const position = center.clone().addScaledVector(direction, distance);

      camera.position.copy(position);
      camera.near = Math.max(0.1, distance / 100);
      camera.far = Math.max(distance * 10, 1000);
      camera.lookAt(center);
      camera.updateProjectionMatrix();

      if (controls) {
        const orbit = controls as unknown as { target: THREE.Vector3; minDistance: number; maxDistance: number; update: () => void };
        orbit.target.copy(center);
        orbit.minDistance = Math.max(MIN_ORBIT_DISTANCE, radius * 0.35);
        orbit.maxDistance = distance * 3;
        orbit.update();
      }
    }, FRAME_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [camera, controls, focusSignal, onModelLoaded, shipRef]);

  return null;
}

export const Scene: React.FC<SceneProps> = ({
  shipParams,
  shipRef,
  hullMaterial,
  viewMode,
  environmentPreset,
  lightingIntensity,
  isExploded,
  onModelLoaded,
  focusSignal,
}) => {
  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        camera={{ position: [40, 25, 40], fov: 35, near: 0.1, far: 5000 }}
        style={{ background: 'transparent' }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <CameraFramer shipRef={shipRef} focusSignal={focusSignal} onModelLoaded={onModelLoaded} />
        <ProceduralNebulaBackground />
        <ambientLight intensity={0.4 * lightingIntensity} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={1.5 * lightingIntensity}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight position={[-10, -5, -10]} intensity={0.5 * lightingIntensity} />
        <pointLight position={[0, 10, 0]} intensity={0.5 * lightingIntensity} />

        <group ref={shipRef} position={[0, 0, 0]}>
          <Ship params={shipParams} material={hullMaterial} isExploded={isExploded} viewMode={viewMode} />
        </group>

        <ContactShadows position={[0, -10, 0]} opacity={0.4} scale={100} blur={2.5} far={40} />

        <Environment preset={environmentPreset as any} />

        <OrbitControls makeDefault enableDamping dampingFactor={0.05} target={[0, 0, 0]} />
      </Canvas>
    </div>
  );
};
