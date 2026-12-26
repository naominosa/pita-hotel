"use client";
import { animate, useInView } from "framer-motion";
import { useEffect, useRef } from "react";

export function StatCounter({ to, label }: { to: number; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const c = animate(0, to, {
      duration: 2,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.floor(v) + "+";
      },
    });
    return () => c.stop();
  }, [inView, to]);

  return (
    <div>
      <span ref={ref} className="text-4xl font-semibold">0+</span>
      <p className="text-sm opacity-80">{label}</p>
    </div>
  );
}