"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";

const COLORS = ["#FFCA36", "#8824DC", "#FFF8EE", "#FF6B6B", "#4ADE80"];

type Particle = {
  left: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rotate: number;
};

export function Confetti() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 4000);
    return () => clearTimeout(t);
  }, []);

  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 12) * 0.18,
        duration: 2.4 + (i % 5) * 0.4,
        size: 8 + (i % 4) * 3,
        color: COLORS[i % COLORS.length],
        rotate: (i * 53) % 360,
      })),
    [],
  );

  if (reduced || !visible) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {particles.map((p, i) => (
        <span
          key={i}
          className="absolute top-[-20px] block rounded-sm"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
            transform: `rotate(${p.rotate}deg)`,
            animation: `confetti-fall ${p.duration}s linear ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}
