'use client';

import { DoubleSide } from 'three';

// 定数：道路のスペック
const ROAD_WIDTH = 10;       // 道幅
const ROAD_LENGTH = 50;      // 直線部分の長さ
const CURVE_RADIUS = 15;     // カーブの半径
const STRIPE_LENGTH = 4;     // 白線の長さ
const STRIPE_GAP = 4;        // 白線の間隔

/**
 * 直線道路パーツ
 * @param position 配置座標
 * @param rotation 回転
 */
const StraightRoad = ({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) => {
  // 白線（破線）の数を計算して配列を作成
  const stripeCount = Math.floor(ROAD_LENGTH / (STRIPE_LENGTH + STRIPE_GAP));
  const stripes = Array.from({ length: stripeCount });

  return (
    <group position={position} rotation={rotation ? rotation : [0, 0, 0]}>
      {/* 1. アスファルト部分 (地面よりわずかに浮かせる y=0.01) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[ROAD_WIDTH, ROAD_LENGTH]} />
        <meshStandardMaterial color="#333333" />
      </mesh>

      {/* 2. 中央の白線 (破線) */}
      {stripes.map((_, i) => {
        // 配置位置の計算（道路の中心に沿って配置）
        const zPos = -ROAD_LENGTH / 2 + (STRIPE_LENGTH / 2) + STRIPE_GAP / 2 + i * (STRIPE_LENGTH + STRIPE_GAP);
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, zPos]}>
            <planeGeometry args={[0.5, STRIPE_LENGTH]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        );
      })}

      {/* 3. 縁石 (赤と白のブロックを並べる) */}
      {/* 左側と右側の縁石を作成 */}
      {[ -ROAD_WIDTH / 2, ROAD_WIDTH / 2 ].map((xPos, sideIndex) => (
        <group key={sideIndex} position={[xPos, 0, 0]}>
           {Array.from({ length: 10 }).map((_, i) => (
             <mesh
               key={i}
               position={[0, 0.15, -ROAD_LENGTH/2 + 2.5 + i * 5]}
               castShadow
             >
               <boxGeometry args={[0.5, 0.3, 2.5]} />
               <meshStandardMaterial color={i % 2 === 0 ? '#cc0000' : '#ffffff'} />
             </mesh>
           ))}
        </group>
      ))}
    </group>
  );
};

/**
 * カーブ道路パーツ (半円)
 * @param position 配置座標
 * @param rotation 回転
 */
const CurveRoad = ({ position, rotation }: { position: [number, number, number], rotation?: [number, number, number] }) => {
  return (
    <group position={position} rotation={rotation ? rotation : [0, 0, 0]}>
      {/* 1. アスファルト部分 (RingGeometryを使用) */}
      {/* args: [内径, 外径, 分割数] */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <ringGeometry args={[CURVE_RADIUS - ROAD_WIDTH / 2, CURVE_RADIUS + ROAD_WIDTH / 2, 32, 1, 0, Math.PI]} />
        <meshStandardMaterial color="#333333" side={DoubleSide} />
      </mesh>

      {/* 2. 中央の白線 (実線) - 少し細めのRing */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[CURVE_RADIUS - 0.1, CURVE_RADIUS + 0.1, 32, 1, 0, Math.PI]} />
        <meshBasicMaterial color="#FFFFFF" side={DoubleSide} />
      </mesh>

      {/* 3. カーブの縁石 (簡易的に小さなBoxを円周上に配置) */}
      {[CURVE_RADIUS - ROAD_WIDTH / 2, CURVE_RADIUS + ROAD_WIDTH / 2].map((radius, idx) => (
         <group key={idx}>
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i / 12) * Math.PI; // 0 から PI まで
              const x = Math.cos(angle) * radius;
              const z = -Math.sin(angle) * radius; // マイナス方向へ展開
              return (
                <mesh
                  key={i}
                  position={[x, 0.15, z]}
                  rotation={[0, angle, 0]}
                  castShadow
                >
                  <boxGeometry args={[0.5, 0.3, 2]} />
                  <meshStandardMaterial color={i % 2 === 0 ? '#cc0000' : '#ffffff'} />
                </mesh>
              )
            })}
         </group>
      ))}
    </group>
  );
};

/**
 * メインの道路コンポーネント
 * 直線とカーブを組み合わせてオーバルコースを作成
 */
const Road = () => {
  return (
    <group>
      {/* --- 直線部分 --- */}
      {/* 右側の直線 (車はここからスタートする想定) */}
      <StraightRoad position={[CURVE_RADIUS, 0, 0]} />

      {/* 左側の直線 */}
      <StraightRoad position={[-CURVE_RADIUS, 0, 0]} />

      {/* --- カーブ部分 --- */}
      {/* 奥のカーブ (Zマイナス側) */}
      {/* 直線の端(Z = -ROAD_LENGTH / 2) に接続 */}
      <CurveRoad
        position={[0, 0, -ROAD_LENGTH / 2]}
        rotation={[0, 0, 0]} // デフォルトの向き
      />

      {/* 手前のカーブ (Zプラス側) */}
      {/* 直線の端(Z = ROAD_LENGTH / 2) に接続 */}
      <CurveRoad
        position={[0, 0, ROAD_LENGTH / 2]}
        rotation={[0, Math.PI, 0]} // 180度回転して手前に膨らませる
      />
    </group>
  );
};

export default Road;
