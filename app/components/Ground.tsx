'use client'

import { useLoader } from '@react-three/fiber'
import { TextureLoader, RepeatWrapping } from 'three'

export default function Ground() {
  const texture = useLoader(TextureLoader, '/grass.jpg')

  texture.wrapS = RepeatWrapping
  texture.wrapT = RepeatWrapping
  texture.repeat.set(100, 100)

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[1000, 1000]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  )
}
