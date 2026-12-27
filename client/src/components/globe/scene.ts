import { scenery } from './scenery';
import * as T from 'three';
import { jet, marker, cloud } from './models';
import type { LocationData } from '../../types';

const rad = Math.PI / 180;
function coordinate(place: LocationData) {
  const lat = place.latitude * rad,
    lng = place.longitude * rad;
  return new T.Vector3(Math.sin(lng) * Math.cos(lat), Math.sin(lat), Math.cos(lng) * Math.cos(lat));
}

function earth(atlas: T.Texture) {
  const geometry = new T.SphereGeometry(1, 112, 72).rotateY(-Math.PI / 2);
  return new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: { atlas: { value: atlas } },
      vertexShader: `
   varying vec2 coords;
   varying vec3 normalV;
   void main(){
    coords=uv;
    normalV=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
      fragmentShader: `
   uniform sampler2D atlas;
   varying vec2 coords;
   varying vec3 normalV;
   float land(vec2 delta) {
     return texture2D(atlas,coords + delta/vec2(2048.,1024.)).r;
   }
   void main(){
    vec3 n=normalize(normalV);
    vec3 sun=normalize(vec3(-.46,.8,.55));
    float light=dot(n,sun);
    vec2 grid=coords*vec2(24.,12.);
    vec2 lines=abs(fract(grid-.5)-.5)/fwidth(grid);
    float ruled=1.-smoothstep(.1,1.05,min(lines.x,lines.y));
    float continent=land(vec2(0.));
    float mask=smoothstep(.22,.68,continent);
    float edge=land(vec2(-1.9,2.3));
    float shade=land(vec2(-4.,5.));
    vec3 sea=mix(vec3(.009,.25,.55),vec3(.095,.72,.96),smoothstep(-.8,.83,light));
    sea+=vec3(.115,.078,.026)*pow(max(light,0.),8.);
    sea=mix(sea,vec3(.87,.97,1.),ruled*.24);
    sea*=1.-edge*.30-shade*.17;
    vec3 earth=mix(vec3(.30,.56,.57),vec3(.98,.965,.79),smoothstep(-.92,.86,light));
    earth+=vec3(.115,.089,.075)*(1.-edge);
    earth*=.53+.47*continent;
    vec3 color=mix(sea,earth,mask);
    float fresnel=pow(1.-max(n.z,0.),3.);
    color=mix(color,vec3(.68,.921,1.),.46*fresnel);
    float noise=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
    gl_FragColor=vec4(color+(noise-.5)*.030,1.);
   }`,
    }),
  );
}

function dashed(curve: T.Curve<T.Vector3>, dash: number, color: number, width: number) {
  const points = curve.getSpacedPoints(180);
  const geometry = new T.BufferGeometry().setFromPoints(points);
  const line = new T.Line(
    geometry,
    new T.LineDashedMaterial({ color, dashSize: dash, gapSize: dash * 0.68, linewidth: width }),
  );
  line.computeLineDistances();
  return line;
}

export function createScene(canvas: HTMLCanvasElement, atlas: T.Texture) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1.58, 1.58, 1.28, -1.28, 0.1, 30);
  camera.position.z = 5;
  scene.add(new T.HemisphereLight(0xfffaff, 0xa9c6ed, 1.7));
  const sun = new T.DirectionalLight(0xfff0d9, 1.83);
  sun.position.set(-3, 5, 3);
  scene.add(sun);
  const rim = new T.DirectionalLight(0xffffff, 1.35);
  rim.position.set(2, 4, -3);
  scene.add(rim);
  const backdrop = scenery(scene);
  const world = new T.Group();
  scene.add(world);
  const sphere = earth(atlas);
  world.add(sphere);
  const plane = jet();
  plane.scale.setScalar(0.38);
  scene.add(plane);
  const vapor = [cloud(0.98), cloud(0.73), cloud(0.6)];
  scene.add(...vapor);
  const start = marker(),
    end = marker();
  scene.add(start, end);
  const dots = [0, 1].map(() => {
    const obj = new T.Mesh(
      new T.SphereGeometry(0.026, 24, 16),
      new T.MeshBasicMaterial({ color: 0xff5a11 }),
    );
    world.add(obj);
    return obj;
  });
  const trail = dashed(
    new T.CatmullRomCurve3(
      [
        [-0.95, -0.24, 0.18],
        [-1.34, -0.08, 0.4],
        [-1.36, 0.23, 0.48],
        [-0.89, 0.45, 0.96],
        [-0.3, 0.49, 1.12],
        [0.42, 0.62, 1.12],
        [0.87, 0.77, 0.76],
      ].map((p) => new T.Vector3(...p)),
    ),
    0.042,
    0x13345d,
    2,
  );
  scene.add(trail);
  let route: ReturnType<typeof dashed> | undefined;
  let lat = 0.22,
    lng = -1.28,
    targetX = lat,
    targetY = lng;
  let moving = false;
  const animate = window.matchMedia('(prefers-reduced-motion: reduce)');
  let time = 0,
    last = 0,
    frame = 0,
    visible = false;
  function locate(from: LocationData, to: LocationData, first = false) {
    const a = coordinate(from),
      b = coordinate(to);
    const center = a.clone().add(b).normalize();
    if (center.lengthSq() < 0.001) center.copy(b);
    targetX = Math.min(1.24, Math.max(-1.24, Math.asin(center.y) + 0.17));
    targetY = -Math.atan2(center.x, center.z);
    const delta = targetY - lng;
    targetY = lng + Math.atan2(Math.sin(delta), Math.cos(delta));
    if (first || animate.matches) {
      lat = targetX;
      lng = targetY;
    }
    moving = true;
    dots[0].position.copy(a);
    dots[1].position.copy(b);
    start.visible = a.distanceTo(b) > 0.275;
    start.scale.setScalar(0.85);
    const height = Math.min(0.48, a.distanceTo(b) * 0.46);
    const control = center.clone().multiplyScalar(1 + height);
    if (route) {
      world.remove(route);
      route.geometry.dispose();
      route.material.dispose();
    }
    const path = new T.CatmullRomCurve3([a, control, b]);
    const elevated = path
      .getPoints(72)
      .map((p, i) => p.normalize().multiplyScalar(1.012 + height * 0.65 * Math.sin((i * Math.PI) / 72)));
    route = dashed(new T.CatmullRomCurve3(elevated), 0.031, 0x0e3654, 2);
    world.add(route);
    request();
  }
  function draw(now: number) {
    frame = 0;
    if (!visible) return;
    if (now - last < 1000 / 42 && !animate.matches) {
      request();
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.06);
    last = now;
    const play = !animate.matches;
    if (play) time += dt;
    if (moving) {
      const ease = play ? 1 - Math.exp(-dt * 6) : 1;
      lat += (targetX - lat) * ease;
      lng += (targetY - lng) * ease;
      moving = Math.abs(targetX - lat) + Math.abs(targetY - lng) > 0.0001;
    }
    backdrop(camera, time);
    world.rotation.set(lat, lng + (play ? 0.215 * Math.sin(time * 0.31) : 0), -0.095);
    for (const [i, pin] of [start, end].entries()) {
      pin.position.copy(dots[i].position).applyQuaternion(world.quaternion);
      pin.rotation.z = -pin.position.x * 0.42;
      pin.rotation.y = pin.position.x * 0.42;
      pin.visible =
        pin.position.z > 0 && (i !== 0 || dots[0].position.distanceTo(dots[1].position) > 0.275);
      // Put the entire pin in front of the surface, after testing the anchor for visibility.
      pin.position.z = 1.08;
    }
    plane.position.set(
      0.87 + Math.sin(time * 0.85) * 0.068,
      0.764 + 0.049 * Math.sin(time * 1.24),
      0.96,
    );
    plane.rotation.set(0.41 + 0.086 * Math.sin(time), -0.48, 0.34 + 0.067 * Math.cos(time * 1.3), 'ZXY');
    vapor[0].position.set(
      -1.035 + Math.sin(time * 0.85) * 0.046,
      -0.405 + Math.cos(time * 0.83) * 0.028,
      0.81,
    );
    vapor[1].position.set(
      1.014 + Math.cos(time * 0.62) * 0.06,
      -0.231 + Math.sin(time * 0.75) * 0.035,
      0.75,
    );
    vapor[2].position.set(-0.92 + Math.sin(time * 0.9) * 0.062, 0.689, 0.01);
    renderer.render(scene, camera);
    if (!canvas.dataset.ready) canvas.dataset.ready = 'true';
    if (play || moving) request();
  }
  function request() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }

  const hero = canvas.closest('.hero') as HTMLElement;
  const anchor = canvas.parentElement!;
  function resize() {
    const box = hero.getBoundingClientRect(),
      center = anchor.getBoundingClientRect();
    if (!box.width || !center.width) return;
    // The canvas covers the entire hero. Keep the globe aligned to its grid cell
    // independently of the form height and device aspect ratio.
    const left = center.left - box.left,
      top = center.top - box.top;
    const unit = center.width / 3.16;
    camera.left = -1.58 - left / unit;
    camera.right = camera.left + box.width / unit;
    camera.top = 1.28 + top / unit;
    camera.bottom = camera.top - box.height / unit;
    camera.updateProjectionMatrix();
    Object.assign(canvas.style, {
      left: -left + 'px',
      top: -top + 'px',
      width: box.width + 'px',
      height: box.height + 'px',
    });
    const ratio = Math.min(window.devicePixelRatio, 1.65, Math.sqrt(1650000 / (box.width * box.height)));
    renderer.setSize(Math.max(1, box.width * ratio), Math.max(1, box.height * ratio), false);
    request();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);
  resizeObserver.observe(anchor);
  resize();
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  intersection.observe(canvas);
  animate.addEventListener('change', request);
  function dispose() {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resizeObserver.disconnect();
    animate.removeEventListener('change', request);
    scene.traverse((el) => {
      if (el instanceof T.Mesh || el instanceof T.Line) {
        el.geometry.dispose();
        for (const m of Array.isArray(el.material) ? el.material : [el.material]) m.dispose();
      }
    });
    atlas.dispose();
    renderer.dispose();
  }
  return { locate, dispose };
}
export async function init(canvas: HTMLCanvasElement) {
  if (!canvas.isConnected) return;
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' }))
    throw Error('WebGL unavailable');
  const map = await new T.TextureLoader().loadAsync('/atlas.webp');
  if (!canvas.isConnected) {
    map.dispose();
    return;
  }
  return createScene(canvas, map);
}
