"use client";

import { Fragment, useSyncExternalStore, type ReactNode } from "react";

/*
 * PROTOTYPE v3.1: выбор концепции блока «Обо мне» параметром адреса ?about=1|2|3.
 * На сервере и без параметра показывается концепция 1. После выбора владельцем переключатель удаляется.
 */

const noop = () => () => {};

function readConcept(): 1 | 2 | 3 {
  const value = new URLSearchParams(window.location.search).get("about");
  return value === "2" ? 2 : value === "3" ? 3 : 1;
}

export function AboutSwitch({ concepts }: { concepts: Record<1 | 2 | 3, ReactNode> }) {
  const concept = useSyncExternalStore(noop, readConcept, () => 1 as const);
  return <Fragment key={concept}>{concepts[concept]}</Fragment>;
}
