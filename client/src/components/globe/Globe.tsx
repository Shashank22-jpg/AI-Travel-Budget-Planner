import { useRef, useEffect } from 'react';
import type { LocationData } from '../../types';
import type { createScene } from './scene';

export function Globe({ from, to }: { from: LocationData; to: LocationData }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<ReturnType<typeof createScene>>();
  const route = useRef({ from, to });
  useEffect(() => {
    route.current = { from, to };
    world.current?.locate(from, to);
  }, [from, to]);
  useEffect(() => {
    let active = true;
    const el = canvas.current!;
    import('./scene')
      .then(async (mod) => {
        if (!active) return;
        const scene = await mod.init(el);
        if (!scene) return;
        if (!active) {
          scene.dispose();
          return;
        }
        world.current = scene;
        scene.locate(route.current.from, route.current.to, true);
      })
      .catch(() => {
        delete el.dataset.ready;
      });
    return () => {
      active = false;
      world.current?.dispose();
      world.current = undefined;
    };
  }, []);
  return (
    <div className="globe" aria-hidden="true">
      <div className="earth-wrap">
        <canvas ref={canvas} />
      </div>
    </div>
  );
}
