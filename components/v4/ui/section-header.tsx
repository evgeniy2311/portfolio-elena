// SectionHeader: label и title обязательны, intro и id необязательны.
import type React from "react";
import { typography } from "./typography";
import { Label } from "./label";
import styles from "./ui.module.css";
export function SectionHeader({ label, title, intro, id, className }: { label: string; title: string; intro?: string; id?: string; className?: string }) { return <div className={className}><div data-v4-reveal><Label>{label}</Label></div><h2 data-v4-reveal style={{"--reveal-delay": "80ms"} as React.CSSProperties} id={id} className={styles.heading}>{typography(title)}</h2>{intro && <p data-v4-reveal style={{"--reveal-delay": "160ms"} as React.CSSProperties} className={styles.intro}>{typography(intro)}</p>}</div>; }
