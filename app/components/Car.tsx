'use client';

import { useEffect, useState, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

// キー入力の状態を管理するフック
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
        case 'w':
        case 'arrowup':
          setKeys((k) => ({ ...k, forward: true }));
          break;
        case 's':
        case 'arrowdown':
          setKeys((k) => ({ ...k, backward: true }));
          break;
        case 'a':
        case 'arrowleft':
          setKeys((k) => ({ ...k, left: true }));
          break;
        case 'd':
        case 'arrowright':
          setKeys((k) => ({ ...k, right: true }));
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
          setKeys((k) => ({ ...k, forward: false }));
          break;
        case 's':
        case 'arrowdown':
          setKeys((k) => ({ ...k, backward: false }));
          break;
        case 'a':
        case 'arrowleft':
          setKeys((k) => ({ ...k, left: false }));
          break;
        case 'd':
        case 'arrowright':
          setKeys((k) => ({ ...k, right: false }));
          break;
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
  // GLBモデルのパス (publicフォルダ内のパスを指定)
  // 自分のモデルがない場合は、無料のGLBをダウンロードして配置するか、パスを変更してください
  const { scene } = useGLTF('/car.gltf');

  const ref = useRef<THREE.Group>(null);
  const { forward, backward, left, right } = useKeyboardControls();

  // カメラ制御のためにThree.jsの状態を取得
  const { camera } = useThree();

  // 車の物理状態（Reactの再レンダリングを避けるためRefで管理）
  const speed = useRef(0);
  const maxSpeed = 0.8;       // 最大速度
  const acceleration = 0.01;  // 加速度
  const friction = 0.98;      // 摩擦（自然減速）
  const turnSpeed = 0.03;     // 旋回速度

  useFrame((state, delta) => {
    if (!ref.current) return;

    // --- 1. 移動計算 ---

    // 加速・減速
    if (forward) {
      speed.current += acceleration;
    } else if (backward) {
      speed.current -= acceleration;
    }

    // 速度制限
    speed.current = Math.max(Math.min(speed.current, maxSpeed), -maxSpeed / 2);

    // 摩擦（アクセルを離したら徐々に止まる）
    speed.current *= friction;

    // 完全に止まりそうなときは0にする
    if (Math.abs(speed.current) < 0.001) speed.current = 0;

    // --- 2. 回転計算 ---

    // 車が動いている時だけハンドルが効くようにする（リアリティのため）
    if (Math.abs(speed.current) > 0.01) {
      if (left) ref.current.rotation.y += turnSpeed * Math.sign(speed.current);
      if (right) ref.current.rotation.y -= turnSpeed * Math.sign(speed.current);
    }

    // --- 3. 座標更新 ---

    // 現在の向き（rotation.y）に基づいてX, Z方向に移動
    const moveX = Math.sin(ref.current.rotation.y) * speed.current;
    const moveZ = Math.cos(ref.current.rotation.y) * speed.current;

    ref.current.position.x += moveX;
    ref.current.position.z += moveZ;

    // --- 4. カメラ追従 ---

    // 車の後ろ上方にカメラの目標位置を設定
    // 車の位置から、車の向きの逆方向に距離を取り、高さを加える
    const cameraOffset = new THREE.Vector3(0, 5, -10); // 車からの相対距離

    // 車の回転に合わせてオフセットを回転させる
    cameraOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), ref.current.rotation.y);

    // 最終的なカメラの目標位置
    const targetCameraPos = new THREE.Vector3()
      .copy(ref.current.position)
      .add(cameraOffset);

    // カメラをスムーズに移動（Lerp）
    camera.position.lerp(targetCameraPos, 0.1);

    // カメラは常に車を見る
    camera.lookAt(ref.current.position);
  });

  return (
    <primitive
      object={scene}
      ref={ref}
      position={[0, 0, 0]}
      scale={[1, 1, 1]} // モデルのサイズに合わせて調整してください
      castShadow
      receiveShadow
    />
  );
}

// モデルのプリロード（ちらつき防止）
useGLTF.preload('/car.glb');
