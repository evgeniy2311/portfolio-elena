"use client";
// Reveal: children обязательны; delay — задержка в миллисекундах; stagger включает появление помеченных потомков.
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./ui.module.css";
export function Reveal({ children, delay = 0, className = "", stagger = false }: { children: ReactNode; delay?: number; className?: string; stagger?: boolean }) {
  const ref = useRef<HTMLDivElement>(null); const [pending, setPending] = useState(false);
  useEffect(() => { const node = ref.current; if (!node || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return; if (stagger) node.querySelectorAll<HTMLElement>("[data-v4-reveal]").forEach((item, index) => item.style.setProperty("--reveal-delay", `${index * 80}ms`)); const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setPending(false); observer.disconnect(); } }); setPending(true); observer.observe(node); return () => observer.disconnect(); }, [stagger]);
  return <div ref={ref} data-v4-pending={pending ? "true" : undefined} style={{ transitionDelay: `${delay}ms` }} className={`${styles.reveal} ${stagger ? styles.stagger : ""} ${pending ? styles.pending : ""} ${className}`}>{children}</div>;
}
