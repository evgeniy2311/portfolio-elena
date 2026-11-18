"use client";
// Reveal: children обязательны; delay задаёт задержку в миллисекундах, className необязателен.
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./ui.module.css";
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null); const [pending, setPending] = useState(false);
  useEffect(() => { const node = ref.current; if (!node || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setPending(false); observer.disconnect(); } }); setPending(true); observer.observe(node); return () => observer.disconnect(); }, []);
  return <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`${styles.reveal} ${pending ? styles.pending : ""} ${className}`}>{children}</div>;
}
