import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
import { Label } from '@/components/v4/ui/label';
import { Reveal } from '@/components/v4/ui/reveal';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { cases } from '../data/showcase';
import { Ribbon } from './ribbon';
import { typography } from '@/components/v4/ui/typography';
import styles from './works.module.css';
import grid from '@/components/v4/theme/grid.module.css';
export function Works() { return <section id="works" className={styles.section}><div className={styles.inner}><SectionHeader label={typography("РАБОТЫ")} title={typography("Что прислал клиент и что я из этого сделала")} intro={typography("Слева фото вещи, которое прислал клиент, и задача. Справа три кадра из готовой серии. Всю серию можно открыть по ссылке.")} /><div className={styles.cases}>{cases.map(({work,story,source,frames,crop}) => <article key={work.slug} className={`${styles.case} ${grid.grid}`}><div className={styles.before}><Label>{typography("ПРИСЛАЛИ")}</Label><Reveal className={styles.source}><Photo image={source} alt={typography(`Фото клиента: ${work.title}`)} sizes="(max-width: 1023px) 40vw, 25vw" /></Reveal><div className={styles.task}><Label>{typography("ЗАДАЧА")}</Label><p>{typography(story.task)}</p></div></div><div className={styles.after}><Label>{typography("ПОЛУЧИЛОСЬ")}</Label><div className={styles.results}>{frames.map((image,i) => <PixelReveal key={image.src} image={image} alt={typography(`${work.title}, кадр ${i+1} из серии`)} sizes={crop === "waist" ? "(max-width: 599px) 160vw, (max-width: 1023px) 55vw, (max-width: 1919px) 52vw, 765px" : "(max-width: 599px) 100vw, (max-width: 1023px) 34vw, 32vw"} delay={i*120} className={crop === 'waist' ? styles.waist : ''} />)}</div><div className={styles.description}><div><h3>{typography(work.title)}</h3><Label>{typography("ЧТО СДЕЛАЛА")}</Label><p>{typography([story.did, story.result].filter(Boolean).join(" "))}</p></div><Link href={`/works/${work.slug}`}>{typography("Смотреть серию")}</Link></div></div></article>)}</div><Ribbon /></div></section>; }
