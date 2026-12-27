import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const white = 0xfffdf4,
  orange = 0xff500c,
  ink = 0x172e48;

function part(parent: T.Object3D, geo: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geo, new T.MeshStandardMaterial({ color, roughness: 0.39 }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function oval(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const mesh = part(parent, new T.SphereGeometry(1, 30, 20), color, x, y, z);
  mesh.scale.set(w, h, d);
  return mesh;
}

// Batch the rigid pieces by paint color, including all the windows.
function assemble(parts: T.Group) {
  const batch = new Map<number, T.BufferGeometry[]>();
  for (const obj of parts.children as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]) {
    obj.updateMatrix();
    const color = obj.material.color.getHex();
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
    geo.applyMatrix4(obj.matrix);
    const list = batch.get(color) ?? [];
    list.push(geo);
    batch.set(color, list);
    obj.geometry.dispose();
    obj.material.dispose();
  }
  parts.clear();
  batch.forEach((list, color) => {
    const combined = mergeGeometries(list);
    part(parts, combined, color);
    list.forEach((g) => g.dispose());
  });
  return parts;
}

export function jet() {
  const body = new T.Group();
  function slab(points: number[][], color: number, depth = 0.023) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
    return part(
      body,
      new T.ExtrudeGeometry(shape, { depth, bevelSegments: 4, bevelSize: 0.014, bevelThickness: 0.012 }),
      color,
      0,
      0,
      -depth / 2,
    );
  }
  const profile = [
    [0, -0.92],
    [0.047, -0.87],
    [0.09, -0.69],
    [0.14, -0.44],
    [0.147, -0.24],
    [0.147, 0.51],
    [0.138, 0.62],
    [0.105, 0.72],
    [0.07, 0.78],
    [0.027, 0.811],
    [0, 0.816],
  ];
  const hull = part(
    body,
    new T.LatheGeometry(
      profile.map(([r, x]) => new T.Vector2(r, x)),
      48,
    ),
    white,
  );
  hull.rotation.z = -Math.PI / 2;
  slab(
    [
      [-0.88, 0.045],
      [-0.65, 0.065],
      [-0.85, 0.402],
      [-0.965, 0.402],
    ],
    orange,
    0.035,
  );
  for (const side of [-1, 1]) {
    const wing = slab(
      [
        [0.225, 0.055],
        [-0.167, 0.065],
        [-0.69, 0.94],
        [-0.57, 0.95],
      ].map(([x, y]) => [x, side * y]),
      white,
      0.037,
    );
    wing.rotation.x = Math.PI / 2;
    wing.position.y = -0.05;
    const tip = slab(
      [
        [-0.688, 0.94],
        [-0.573, 0.95],
        [-0.603, 1.03],
        [-0.739, 1.03],
      ].map(([x, y]) => [x, side * y]),
      orange,
    );
    tip.rotation.x = Math.PI / 2;
    tip.position.y = -0.04;
    const fin = slab(
      [
        [-0.62, 0.045],
        [-0.84, 0.045],
        [-1.018, 0.378],
        [-0.926, 0.378],
      ].map(([x, y]) => [x, side * y]),
      white,
    );
    fin.rotation.x = Math.PI / 2;
    fin.position.y = 0.03;
    const engine = part(
      body,
      new T.CylinderGeometry(0.101, 0.078, 0.31, 32),
      orange,
      0.015,
      -0.125,
      side * 0.415,
    );
    engine.rotation.z = -Math.PI / 2;
    const rim = part(
      body,
      new T.TorusGeometry(0.089, 0.014, 10, 30),
      white,
      0.166,
      -0.125,
      side * 0.415,
    );
    rim.rotation.y = Math.PI / 2;
    oval(body, ink, 0.164, -0.125, 0.415 * side, 0.009, 0.082, 0.082);
    oval(body, 0x9aa8b2, 0.177, -0.125, 0.415 * side, 0.014, 0.019, 0.019);
    for (let i = 0; i < 11; i++)
      oval(body, ink, 0.458 - i * 0.086, 0.023, 0.144 * side, 0.023, 0.031, 0.007);
    const glass = oval(body, ink, 0.66, 0.056, 0.084 * side, 0.097, 0.038, 0.025);
    glass.rotation.y = side * 0.57;
    oval(body, orange, 0.035, -0.043, 0.14 * side, 0.494, 0.009, 0.007);
  }
  return assemble(body);
}

export function marker() {
  const p = new T.Group();
  const shape = new T.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.014, 0.028, -0.107, 0.129, -0.107, 0.192);
  shape.absarc(0, 0.192, 0.107, Math.PI, 0, true);
  shape.bezierCurveTo(0.107, 0.129, 0.014, 0.028, 0, 0);
  const hole = new T.Path();
  hole.absarc(0, 0.192, 0.05, 0, Math.PI * 2, false);
  shape.holes.push(hole);
  part(
    p,
    new T.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelSegments: 6,
      bevelSize: 0.013,
      bevelThickness: 0.014,
      curveSegments: 32,
    }),
    orange,
    0,
    0,
    -0.024,
  );
  return p;
}

export function cloud(scale: number) {
  const group = new T.Group();
  oval(group, white, 0, 0, 0, 0.22, 0.068, 0.085);
  oval(group, white, -0.155, 0.021, 0.012, 0.091, 0.078, 0.08);
  oval(group, white, 0.141, 0.037, 0, 0.105, 0.094, 0.086);
  oval(group, white, -0.019, 0.073, -0.028, 0.125, 0.133, 0.113);
  oval(group, white, 0.04, 0.023, 0.051, 0.094, 0.082, 0.079);
  group.scale.setScalar(scale);
  return assemble(group);
}
