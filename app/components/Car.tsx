'use client';

import { useEffect, useState, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

function useKeyboardControls() {
  const [keys, setKeys] = useState({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': setKeys((k) => ({ ...k, forward: true })); break;
        case 's': case 'arrowdown': setKeys((k) => ({ ...k, backward: true })); break;
        case 'a': case 'arrowleft': setKeys((k) => ({ ...k, left: true })); break;
        case 'd': case 'arrowright': setKeys((k) => ({ ...k, right: true })); break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w': case 'arrowup': setKeys((k) => ({ ...k, forward: false })); break;
        case 's': case 'arrowdown': setKeys((k) => ({ ...k, backward: false })); break;
        case 'a': case 'arrowleft': setKeys((k) => ({ ...k, left: false })); break;
        case 'd': case 'arrowright': setKeys((k) => ({ ...k, right: false })); break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return keys;
}

export default function Car() {
  const { scene } = useGLTF('/car.gltf');
  const ref = useRef<THREE.Group>(null);
  const { forward, backward, left, right } = useKeyboardControls();
  const { camera } = useThree();

  const speed = useRef(0);
  const maxSpeed = 0.8;
  const acceleration = 0.01;
  const friction = 0.98;
  const turnSpeed = 0.03;

  useFrame((state, delta) => {
    if (!ref.current) return;

    // --- 1. 移動計算 (変更なし) ---
    if (forward) speed.current += acceleration;
    else if (backward) speed.current -= acceleration;
    speed.current = Math.max(Math.min(speed.current, maxSpeed), -maxSpeed / 2);
    speed.current *= friction;
    if (Math.abs(speed.current) < 0.001) speed.current = 0;

    // --- 2. 回転計算 (変更なし) ---
    if (Math.abs(speed.current) > 0.01) {
      if (left) ref.current.rotation.y += turnSpeed * Math.sign(speed.current);
      if (right) ref.current.rotation.y -= turnSpeed * Math.sign(speed.current);
    }

    // --- 3. 座標更新 (変更なし) ---
    const moveX = Math.sin(ref.current.rotation.y) * speed.current;
    const moveZ = Math.cos(ref.current.rotation.y) * speed.current;
    ref.current.position.x += moveX;
    ref.current.position.z += moveZ;

    // --- 4. カメラ追従 (第一人称視点へ変更) ---

    // 【設定】運転席の位置（モデルの原点からの相対座標）
    // x: 横（0なら中心、0.3〜0.5なら右/左ハンドル）
    // y: 高さ（目の高さ）
    // z: 前後（0より大きければ前方、小さければ後方）
    // ※モデルのサイズによって数値を調整してください
    const driverOffset = new THREE.Vector3(0.3, 1.5, 0.2);

    // 車の回転をオフセットに適用
    driverOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), ref.current.rotation.y);

    // カメラの最終位置 = 車の位置 + 運転席のオフセット
    const cameraPos = new THREE.Vector3()
      .copy(ref.current.position)
      .add(driverOffset);

    // 【設定】視線の先（常に車の正面遠くを見る）
    const lookAtOffset = new THREE.Vector3(0, 1.4, 20); // 20m先を見る
    lookAtOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), ref.current.rotation.y);
    const lookAtPos = new THREE.Vector3()
      .copy(ref.current.position)
      .add(lookAtOffset);

    // カメラ位置を更新
    // FPSの場合、lerp（遅延）を使うとガクガクしたり酔いやすいので直接代入(copy)が推奨
    camera.position.copy(cameraPos);
    camera.lookAt(lookAtPos);
  });

  return (
    <primitive
      object={scene}
      ref={ref}
      position={[0, 0, 0]}
      scale={[1, 1, 1]}
      castShadow
      receiveShadow
    />
  );
}

useGLTF.preload('/car.gltf');
