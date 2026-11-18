"use client";
import { typography } from "@/components/v4/ui/typography";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import styles from "./bottom-bar.module.css";
export function BottomBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const update = () => { const hero = document.querySelector('[data-v4-hero]'); const contact = document.getElementById('contact'); if (!hero || !contact) return; setVisible(hero.getBoundingClientRect().bottom <= 0 && contact.getBoundingClientRect().top >= window.innerHeight); }; update(); window.addEventListener('scroll', update, { passive:true }); window.addEventListener('resize', update); return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); }; }, []);
  return visible ? <div data-v4-bottom-bar className={styles.bar}><Button intent="trial">{typography("Получить 2 кадра бесплатно")}</Button></div> : null;
}
