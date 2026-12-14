import { useEffect, useRef } from "react";

type Tag = { label: string; weight: 1 | 2 };

const TAGS: Tag[] = [
  { label: "MERN", weight: 2 },
  { label: "RAG", weight: 2 },
  { label: "PostgreSQL", weight: 2 },
  { label: "Next.js", weight: 2 },
  { label: "MongoDB", weight: 2 },
  { label: "React", weight: 1 },
  { label: "Node.js", weight: 1 },
  { label: "Express", weight: 1 },
  { label: "TypeScript", weight: 1 },
  { label: "pgvector", weight: 1 },
  { label: "Redis", weight: 1 },
  { label: "WebSockets", weight: 1 },
];

/**
 * Interactive 3D tag cloud. Tags sit on a sphere that drifts on its own, leans
 * toward the cursor while hovered, and can be dragged / flicked (mouse or touch).
 */
export function TechCloud() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-tag]"));
    const n = nodes.length;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fibonacci sphere: evenly spread unit vectors.
    const points = nodes.map((_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
      return {
        x: Math.cos(theta) * Math.sin(phi),
        y: Math.sin(theta) * Math.sin(phi),
        z: Math.cos(phi),
      };
    });

    let radius = 0;
    const measure = () => {
      radius = Math.min(root.clientWidth, root.clientHeight) * 0.4;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    // Angular velocity (rad/frame) around the Y (vx) and X (vy) axes.
    let vx = reduceMotion ? 0 : 0.004;
    let vy = reduceMotion ? 0 : 0.002;
    let targetVx = vx;
    let targetVy = vy;
    let hovering = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      if (dragging) {
        vx = (e.clientX - lastX) * 0.004;
        vy = -(e.clientY - lastY) * 0.004;
        lastX = e.clientX;
        lastY = e.clientY;
        targetVx = vx;
        targetVy = vy;
        return;
      }
      const rect = root.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      hovering = true;
      targetVx = nx * 0.03;
      targetVy = -ny * 0.03;
    };
    const onLeave = () => {
      hovering = false;
      if (!dragging) {
        targetVx = reduceMotion ? 0 : 0.004;
        targetVy = reduceMotion ? 0 : 0.002;
      }
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      root.setPointerCapture(e.pointerId);
      root.style.cursor = "grabbing";
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      root.style.cursor = "grab";
      if (!hovering) onLeave();
    };

    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    const render = () => {
      if (!dragging) {
        vx += (targetVx - vx) * 0.06;
        vy += (targetVy - vy) * 0.06;
      }
      const cx = Math.cos(vy);
      const sx = Math.sin(vy);
      const cy = Math.cos(vx);
      const sy = Math.sin(vx);

      points.forEach((p, i) => {
        // rotate around X, then around Y
        const y1 = p.y * cx - p.z * sx;
        const z1 = p.y * sx + p.z * cx;
        const x2 = p.x * cy + z1 * sy;
        const z2 = -p.x * sy + z1 * cy;
        p.x = x2;
        p.y = y1;
        p.z = z2;

        const depth = (p.z + 1) / 2; // 0 (back) .. 1 (front)
        const scale = 0.6 + depth * 0.7;
        const el = nodes[i];
        if (!el) return;
        el.style.transform = `translate3d(${p.x * radius}px, ${p.y * radius}px, 0) translate(-50%, -50%) scale(${scale})`;
        el.style.opacity = String(0.35 + depth * 0.65);
        el.style.zIndex = String(Math.round(depth * 100));
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="Interactive cloud of technologies: MERN stack, RAG, PostgreSQL, Next.js, MongoDB and more"
      className="tech-cloud relative isolate mx-auto aspect-square w-full max-w-[560px] touch-none select-none"
      style={{ cursor: "grab" }}
    >
      <div className="tech-cloud-core" aria-hidden="true" />
      {TAGS.map((tag) => (
        <span
          key={tag.label}
          data-tag
          className={tag.weight === 2 ? "tech-cloud-tag tech-cloud-tag-lg" : "tech-cloud-tag"}
        >
          {tag.label}
        </span>
      ))}
    </div>
  );
}
