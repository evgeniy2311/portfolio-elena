import { monoFontClass } from "@/app/lab/fonts-v4-mono";
import Link from 'next/link';
import { uiFontClass } from '@/app/lab/fonts-v4';
import { Label } from '@/components/v4/ui/label';
import { typography } from '@/components/v4/ui/typography';
import theme from '@/components/v4/theme/theme.module.css';
import page from '@/components/v4/page/site.module.css';
import styles from '@/components/v4/works/works.module.css';
export default function WorkNotFound() { return <main id="main" data-theme="night" className={`${theme.root} ${page.page} ${uiFontClass} ${monoFontClass}`}><section className={styles.hero}><div className={styles.inner}><Label>404</Label><h1>{typography('Такой работы нет')}</h1><p>{typography('Вернитесь к списку работ и выберите любую.')}</p><Link href="/works">{typography('Все работы')}</Link></div></section></main>; }
