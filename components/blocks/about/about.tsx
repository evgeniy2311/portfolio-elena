import { ConceptManifest } from "./concept-manifest";
import { ConceptProof } from "./concept-proof";
import { ConceptScenes } from "./concept-scenes";
import { AboutSwitch } from "./switch";

/** 3. Обо мне. PROTOTYPE v3.1: три концепции на выбор владельцу (?about=1|2|3). */
export function About() {
  return <AboutSwitch concepts={{ 1: <ConceptProof />, 2: <ConceptManifest />, 3: <ConceptScenes /> }} />;
}
