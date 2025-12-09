'use client';

import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';

import Car from './Car';
import Ground from './Ground';
import Road from './Road';

export default function Simulator() {
  return (
    <div className="w-full h-screen bg-gray-900 relative">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 5, -10]} fov={60} />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <Ground />
        <Road />
        <Car />
      </Canvas>

      <div className="absolute top-5 left-5 text-white bg-black/50 p-4 rounded pointer-events-none select-none">
        <h1 className="font-bold text-xl mb-2">Next.js Driving Sim</h1>
        <p>W / ↑ : 加速</p>
        <p>S / ↓ : 減速・後退</p>
        <p>A / D : ハンドル操作</p>
      </div>
    </div>
  );
}
