import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
import { Label } from '@/components/v4/ui/label';
import { Reveal } from '@/components/v4/ui/reveal';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { cases } from '../data/showcase';
import { Ribbon } from './ribbon';
import styles from './works.module.css';
export function Works() { return <section id="works" className={styles.section}><div className={styles.inner}><SectionHeader label="РАБОТЫ" title="Что прислал клиент и что я из этого сделала" intro="Слева фото вещи, которое прислал клиент, и задача. Справа три кадра из готовой серии. Всю серию можно открыть по ссылке." /><div className={styles.cases}>{cases.map(({work,story,source,frames,crop}) => <article key={work.slug} className={styles.case}><div className={styles.before}><Label>ПРИСЛАЛИ</Label><Reveal className={styles.source}><Photo image={source} alt={`Фото клиента: ${work.title}`} sizes="(max-width: 1023px) 40vw, 22vw" /></Reveal><div className={styles.task}><Label>ЗАДАЧА</Label><p>{story.task}</p></div></div><div className={styles.after}><Label>ПОЛУЧИЛОСЬ</Label><div className={styles.results}>{frames.map((image,i) => <PixelReveal key={image.src} image={image} alt={`${work.title}, кадр ${i+1} из серии`} sizes="(max-width: 1023px) 100vw, 25vw" delay={i*120} className={crop === 'waist' ? styles.waist : ''} />)}</div><div className={styles.description}><div><h3>{work.title}</h3><Label>ЧТО СДЕЛАЛА</Label><p>{story.did} {story.result}</p></div><Link href={`/works/${work.slug}`}>Смотреть серию</Link></div></div></article>)}</div><Ribbon /></div></section>; }
