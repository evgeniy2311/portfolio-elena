import { journalFontClass } from "../fonts-v4-journal";
import type { Metadata } from "next";
import { Site } from "@/components/v4/page/site";
export const metadata: Metadata = { robots: { index: false, follow: false } };
export default function Page() { return <Site theme="journal" nameFontClass={journalFontClass} />; }
