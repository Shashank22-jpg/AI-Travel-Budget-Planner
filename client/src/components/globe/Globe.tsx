import { useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import type { LocationData } from '../../types';
import type { createScene } from './scene';

export function Globe({ from, to }: { from: LocationData; to: LocationData }) {
  const el = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createScene>>();
  const places = useRef({ from, to });
  const [failed, setFailed] = useState(false);
  const drag = useRef<{ x: number; y: number }>();
  useEffect(() => {
    places.current = { from, to };
    scene.current?.locate(from, to);
  }, [from, to]);
  useEffect(() => {
    let live = true;
    const canvas = el.current!;
    import('./scene')
      .then(async (mod) => {
        if (!live) return;
        const world = await mod.init(canvas);
        if (!world) return;
        if (!live) {
          world.dispose();
          return;
        }
        scene.current = world;
        world.locate(places.current.from, places.current.to, true);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      scene.current?.dispose();
      scene.current = undefined;
    };
  }, []);
  return (
    <div className="globe">
      <div className={failed ? 'earth-wrap static' : 'earth-wrap'}>
        <canvas
          key="earth"
          ref={el}
          tabIndex={failed ? -1 : 0}
          role="img"
          aria-label={
            failed
              ? 'Travel globe'
              : 'Route from ' + from.name + ' to ' + to.name + '. Drag or use the arrow keys to rotate.'
          }
          onPointerDown={(e) => {
            if (failed || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={(e) => {
            if (!drag.current || !e.isPrimary) return;
            const factor = 3.16 / e.currentTarget.clientWidth;
            scene.current?.turn(
              (e.clientX - drag.current.x) * factor,
              (e.clientY - drag.current.y) * factor,
            );
            drag.current = { x: e.clientX, y: e.clientY };
          }}
          onLostPointerCapture={() => {
            drag.current = undefined;
            scene.current?.release();
          }}
          onKeyDown={(e) => {
            if (!e.key.startsWith('Arrow')) return;
            e.preventDefault();
            scene.current?.turn(
              e.key === 'ArrowRight' ? 0.2 : e.key === 'ArrowLeft' ? -0.2 : 0,
              e.key === 'ArrowDown' ? 0.2 : e.key === 'ArrowUp' ? -0.2 : 0,
            );
            scene.current?.release();
          }}
        />
      </div>
      {!failed && (
        <span className="drag-hint">
          <MoveHorizontal size={16} /> Drag to rotate
        </span>
      )}
    </div>
  );
}
