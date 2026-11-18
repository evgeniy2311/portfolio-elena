// SectionHeader: label и title обязательны, intro и id необязательны.
import { Label } from "./label";
import styles from "./ui.module.css";
export function SectionHeader({ label, title, intro, id }: { label: string; title: string; intro?: string; id?: string }) { return <div><Label>{label}</Label><h2 id={id} className={styles.heading}>{title}</h2>{intro && <p className={styles.intro}>{intro}</p>}</div>; }
