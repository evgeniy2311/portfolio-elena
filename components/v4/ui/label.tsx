// Label: children — текст метки; className необязателен.
import type { ReactNode } from "react";
import styles from "./ui.module.css";
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) { return <p className={`${styles.label} ${className}`}>{children}</p>; }
