// Button: intent и children обязательны; variant="primary" | "outline", className необязателен.
import type { ReactNode } from "react";
import { ContactLink } from "@/components/ui/contact-link";
import type { ContactIntent } from "@/lib/site";
import { typography } from "./typography";
import styles from "./ui.module.css";
export function Button({ intent, children, variant = "primary", className = "" }: { intent: ContactIntent; children: ReactNode; variant?: "primary" | "outline"; className?: string }) { return <ContactLink intent={intent} arrow={false} className={`${styles.button} ${variant === "primary" ? styles.primary : ""} ${className}`}>{typeof children === "string" ? typography(children) : children}</ContactLink>; }
