// Label: children — текст метки; className необязателен.
import type { ReactNode } from "react";
import { typography } from "./typography";
import styles from "./ui.module.css";
export function Label({ children, className = "" }: { children: ReactNode; className?: string }) { return <p className={`${styles.label} ${className}`}>{typeof children === "string" ? typography(children) : children}</p>; }
