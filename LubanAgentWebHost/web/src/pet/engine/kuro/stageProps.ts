// 桌宠演出道具：纯几何构造，尺寸均为 catRoot 本地单位（catRoot 缩放 0.90）。
// 这里只造形状与材质，动画与显隐由 catEngine3d 的状态机驱动。
// 道具配色独立于桌宠皮肤：每类道具用各自固有色，不复用 furSystem 的 PAW 材质。
import * as THREE from 'three';

/** 矮瓷碟：米白盘身 + 青灰盘沿，用来托住鱼干。 */
export function createPlate(baseMaterial: THREE.Material, rimMaterial: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.135, 0.02, 24), baseMaterial);
  base.position.y = 0.01;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 8, 24), rimMaterial);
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
 * 浴盆：前高后低的开口盆 + 底面 + 深青盆沿 + 水面。
 * 后侧半圆只有 0.10 高，给尾巴让位；水面单独返回，气泡浴会把它藏起来。
 */
export function createTub(
  materials: { front: THREE.Material; back: THREE.Material; bottom: THREE.Material; rim: THREE.Material },
  wall = 0.22,
): { group: THREE.Group; water: THREE.Mesh } {
  const group = new THREE.Group();

  const front = new THREE.Mesh(
    new THREE.CylinderGeometry(0.90, 0.90, wall, 40, 1, true, -Math.PI / 2, Math.PI),
    materials.front,
  );
  front.position.y = wall / 2;

  const back = new THREE.Mesh(
    new THREE.CylinderGeometry(0.90, 0.90, wall * 0.45, 40, 1, true, Math.PI / 2, Math.PI),
    materials.back,
  );
  back.position.y = (wall * 0.45) / 2;

  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.90, 40), materials.bottom);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.004;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.90, 0.018, 8, 40), materials.rim);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = wall;

  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.84, 40),
    new THREE.MeshBasicMaterial({ color: '#8fd0e8', transparent: true, opacity: 0.72 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.10;

  group.add(front, back, bottom, rim, water);
  group.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) {
      object.castShadow = false;
      object.receiveShadow = false;
    }
  });
  return { group, water };
}

/** 海绵：黄色主体 + 顶面绿色擦洗面（擦洗面作为子 Mesh，返回类型仍是 Mesh）。 */
export function createSponge(bodyMaterial: THREE.Material, scrubMaterial?: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.08), bodyMaterial);
  if (scrubMaterial) {
    const scrub = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.08), scrubMaterial);
    scrub.position.y = 0.036;
    scrub.castShadow = false;
    scrub.receiveShadow = false;
    mesh.add(scrub);
  }
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/** 毛巾：蓝底 + 两条白色横条（条纹作为子 Mesh，返回类型仍是 Mesh）。 */
export function createTowel(bodyMaterial: THREE.Material, stripeMaterial?: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.5), bodyMaterial);
  if (stripeMaterial) {
    for (const x of [-0.25, 0.25]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.021, 0.5), stripeMaterial);
      stripe.position.x = x;
      stripe.castShadow = false;
      stripe.receiveShadow = false;
      mesh.add(stripe);
    }
  }
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

/**
 * 泡沫：沿环摆放的半透明白球，按法线烘焙淡青球身与白色高光。
 * 球心落在 `ringRadius` 上，避免被 body（半径 0.80）挡住。
 */
export function createFoam(
  opts: {
    lowFx: boolean;
    ringRadius?: number;
    ballRadius?: number;
    count?: number;
    color?: string;
    highlight?: string;
    opacity?: number;
  },
): THREE.Group {
  const group = new THREE.Group();
  const ringRadius = opts.ringRadius ?? 0.86;
  const ballRadius = opts.ballRadius ?? 0.15;
  const count = opts.lowFx ? Math.max(2, Math.round((opts.count ?? 4) / 2)) : (opts.count ?? 4);

  const base = new THREE.Color(opts.color ?? '#e8f4f8');
  const shine = new THREE.Color(opts.highlight ?? '#ffffff');
  const lightDir = new THREE.Vector3(0.32, 0.58, 0.75).normalize();
  const normal = new THREE.Vector3();
  const tint = new THREE.Color();

  const geo = new THREE.SphereGeometry(ballRadius, 12, 10);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    normal.set(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();
    const spec = Math.pow(Math.max(0, normal.dot(lightDir)), 6);
    tint.copy(base).lerp(shine, spec * 0.85);
    colors[i * 3] = tint.r;
    colors[i * 3 + 1] = tint.g;
    colors[i * 3 + 2] = tint.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: opts.opacity ?? 0.9,
  });

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    const ball = new THREE.Mesh(geo, material);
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
