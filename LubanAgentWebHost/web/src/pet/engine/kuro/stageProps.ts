// 桌宠演出道具：纯几何构造，尺寸均为 catRoot 本地单位（catRoot 缩放 0.90）。
// 这里只造形状与材质，动画与显隐由 catEngine3d 的状态机驱动。
import * as THREE from 'three';

/** 矮瓷碟：闭合圆柱盘身 + 盘沿，用来托住鱼干。 */
export function createPlate(material: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.135, 0.02, 24), material);
  base.position.y = 0.01;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 8, 24), material);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.02;

  group.add(base, rim);
  group.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  return group;
}

/** 罐头：罐身 + 标签圈 + 可弹起的罐盖。盖子的基准高度由调用方保存。 */
export function createCan(material: THREE.Material): { group: THREE.Group; lid: THREE.Mesh } {
  const group = new THREE.Group();

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.14, 20), material);
  body.position.y = 0.07;

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.101, 0.101, 0.05, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: '#d9694a' }),
  );
  label.position.y = 0.075;

  const lid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.10, 0.008, 20),
    new THREE.MeshBasicMaterial({ color: '#cfcfcf', transparent: true }),
  );
  lid.position.y = 0.144;

  group.add(body, label, lid);
  group.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  return { group, lid };
}

/**
 * 浴盆：前高后低的开口盆 + 底面 + 水面。
 * 后侧半圆只有 0.10 高，给尾巴让位；水面单独返回，气泡浴会把它藏起来。
 */
export function createTub(
  material: THREE.Material,
  wall = 0.22,
): { group: THREE.Group; water: THREE.Mesh } {
  const group = new THREE.Group();

  const front = new THREE.Mesh(
    new THREE.CylinderGeometry(0.90, 0.90, wall, 40, 1, true, -Math.PI / 2, Math.PI),
    material,
  );
  front.position.y = wall / 2;

  const back = new THREE.Mesh(
    new THREE.CylinderGeometry(0.90, 0.90, wall * 0.45, 40, 1, true, Math.PI / 2, Math.PI),
    material,
  );
  back.position.y = (wall * 0.45) / 2;

  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.90, 40), material);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.004;

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.84, 40),
    new THREE.MeshBasicMaterial({ color: '#8fd0e8', transparent: true, opacity: 0.72 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.10;

  group.add(front, back, bottom, water);
  group.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  return { group, water };
}

/** 海绵：小方块。 */
export function createSponge(material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/** 毛巾：薄盒面片。 */
export function createTowel(material: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.5), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * 泡沫：沿环摆放的白色小球（不是实心半球）。
 * 球心落在 `ringRadius` 上，避免被 body（半径 0.80）挡住。
 */
export function createFoam(
  material: THREE.Material,
  opts: { lowFx: boolean; ringRadius?: number; ballRadius?: number; count?: number },
): THREE.Group {
  const group = new THREE.Group();
  const ringRadius = opts.ringRadius ?? 0.86;
  const ballRadius = opts.ballRadius ?? 0.15;
  const count = opts.lowFx ? Math.max(2, Math.round((opts.count ?? 4) / 2)) : (opts.count ?? 4);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(ballRadius, 12, 10), material);
    ball.position.set(
      Math.cos(angle) * ringRadius,
      0.22 + (i % 2) * 0.10,
      Math.sin(angle) * ringRadius,
    );
    ball.castShadow = false;
    ball.receiveShadow = false;
    group.add(ball);
  }

  return group;
}