import type { ReactNode } from 'react';
import { heroFontClass } from '@/app/lab/fonts-v4';
import { Header } from '@/components/v4/page/header';
import { Contact } from '@/components/v4/page/sections/contact';
import { BottomBar } from '@/components/v4/page/bottom-bar';
import theme from '@/components/v4/theme/theme.module.css';
import site from '@/components/v4/page/site.module.css';
export function WorksShell({ children }: { children: ReactNode }) {
  return <main id="main" data-theme="night" data-works-page="" className={`${theme.root} ${site.page} ${heroFontClass.night}`}><Header worksPage />{children}<Contact theme="night" hideFilm /><BottomBar /></main>;
}
