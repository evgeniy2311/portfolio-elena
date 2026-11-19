import { nightFontClass } from "../fonts-v4-night";
import type { Metadata } from "next";
import { Site } from "@/components/v4/page/site";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function Page() { return <Site theme="night" nameFontClass={nightFontClass} />; }
