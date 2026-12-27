import * as T from 'three';

// Ridges in normalized stage coordinates. The nearer ranges have larger facets,
// deeper shadows and more parallax than the peaks behind them.
function mountains(
  seed: number,
  low: number,
  amplitude: number,
  rock: string,
  shade: string,
  snow: string,
) {
  const hash = (x: number) => {
    const val = Math.sin(x * 127.13 + seed) * 43978.247;
    return val - Math.floor(val);
  };
  const positions: number[] = [],
    colors: number[] = [];
  const bright = new T.Color(rock),
    dark = new T.Color(shade),
    ice = new T.Color(snow);
  const count = 68,
    rows = 8;
  const grid = Array.from({ length: count + 1 }, (_, i) => {
    const x = i / count;
    const peak =
      low +
      amplitude *
        (0.12 +
          0.21 * hash(i) +
          0.51 * Math.pow(0.5 + 0.5 * Math.cos(x * 29 + seed), 2) +
          0.17 * Math.sin(x * 63 + seed));
    return Array.from({ length: rows + 1 }, (_, j) => {
      const fraction = j / rows,
        offset = j === 0 ? 0 : hash(i * 47 + j) - 0.5;
      return new T.Vector3(
        x + offset * 0.014,
        (peak + 0.04) * (1 - fraction) - 0.04 + offset * 0.018,
        0.03 * fraction + hash(i + j * 741) * 0.013,
      );
    });
  });
  function facet(a: T.Vector3, b: T.Vector3, c: T.Vector3, i: number, j: number) {
    const normal = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const rim = Math.abs(normal.x) * 0.24 + hash(i * 251 + j) * 0.12;
    const tone = dark.clone().lerp(bright, T.MathUtils.clamp(0.4 + normal.x * 0.62 + rim, 0, 1));
    if (j < 2 && a.y > low + amplitude * 0.5 && seed !== 6) tone.lerp(ice, j === 0 ? 0.93 : 0.26);
    for (const p of [a, b, c]) {
      positions.push(p.x, p.y, p.z);
      const tint = tone.clone().lerp(ice, Math.max(0, 0.36 - p.y * 1.2));
      colors.push(tint.r, tint.g, tint.b);
    }
  }
  for (let i = 0; i < count; i++)
    for (let j = 0; j < rows; j++) {
      const a = grid[i][j],
        b = grid[i][j + 1],
        c = grid[i + 1][j],
        d = grid[i + 1][j + 1];
      facet(a, b, c, i, j);
      facet(c, b, d, i + 69, j);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true }));
}

function balloon() {
  const group = new T.Group();
  const outline = [
    [0.016, 0],
    [0.028, 0.025],
    [0.056, 0.069],
    [0.065, 0.106],
    [0.055, 0.14],
    [0.03, 0.158],
    [0, 0.165],
  ];
  const curve = new T.SplineCurve(outline.map(([x, y]) => new T.Vector2(x, y)));
  const geo = new T.LatheGeometry(curve.getPoints(22), 64);
  geo.clearGroups();
  for (let i = 0; i < 16; i++) geo.addGroup(i * 4 * 22 * 6, 4 * 22 * 6, i % 2);
  const hull = new T.Mesh(
    geo,
    [0xff6932, 0xffedbf].map((color) => new T.MeshStandardMaterial({ color, roughness: 0.63 })),
  );
  group.add(hull);
  const basket = new T.Mesh(
    new T.CylinderGeometry(0.016, 0.012, 0.018, 8),
    new T.MeshStandardMaterial({ color: 0x985735 }),
  );
  basket.position.y = -0.027;
  group.add(basket);
  for (const dir of [-1, 1]) {
    const cord = new T.Mesh(
      new T.CylinderGeometry(0.0014, 0.0014, 0.025, 4),
      new T.MeshBasicMaterial({ color: 0x725b48 }),
    );
    cord.position.set(dir * 0.013, -0.01, 0);
    group.add(cord);
  }
  return group;
}

export function scenery(scene: T.Scene) {
  const ranges = [
    mountains(1, 0.17, 0.23, '#e0eef3', '#a3c7dc', '#fffefa'),
    mountains(9, 0.09, 0.19, '#a1cbd4', '#6b9fb9', '#f4fffe'),
    mountains(6, 0.02, 0.115, '#69a9ab', '#356f8a', '#bce4e2'),
  ];
  const flight = balloon();
  const sun = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.MeshBasicMaterial({ color: 0xffd08b }));
  scene.add(...ranges, flight, sun);
  return (camera: T.OrthographicCamera, t: number) => {
    const width = camera.right - camera.left,
      height = camera.top - camera.bottom;
    const narrow = width < height * 1.24;
    const size = Math.min(height, width * 0.75);
    ranges.forEach((mesh, i) => {
      mesh.scale.set(width * 1.13, narrow ? height * 0.89 : height, 1);
      mesh.position.set(
        camera.left - width * 0.065 + width * (i + 1) * 0.003 * Math.sin(t * 0.22),
        camera.bottom,
        -3.5 + i * 0.37,
      );
    });
    flight.visible = !narrow;
    flight.position.set(
      camera.left + width * (0.501 + 0.009 * Math.sin(t * 0.25)),
      camera.bottom + height * (0.676 + 0.024 * Math.sin(t * 0.65)),
      -1.48,
    );
    flight.rotation.set(0, t * 0.12, 0.085 * Math.sin(t * 0.54));
    flight.scale.setScalar(size * 0.65);
    sun.position.set(camera.right - width * 0.055, camera.bottom + height * 0.31, -4);
    sun.scale.setScalar(size * 0.091);
  };
}
