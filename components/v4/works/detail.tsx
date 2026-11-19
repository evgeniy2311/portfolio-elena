import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Photo } from '@/components/ui/photo';
import { responsiveSrcSet } from '@/lib/media-path';
import { Label } from '@/components/v4/ui/label';
import { Button } from '@/components/v4/ui/button';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { Check } from '@/components/v4/page/sections/check';
import { CaseRow } from './case-row';
import { Frame } from './frame';
import { Series } from './series';
import { seriesCount } from './model';
import { wideSizes } from './image-sizes';
import { typography as t } from '@/components/v4/ui/typography';
import { categoryLabels, coverFor, visibleFrames, altFor, type Work } from '@/lib/works';
import { storyFor, verifiedStoryFor } from '@/lib/work-stories';
import grid from '@/components/v4/theme/grid.module.css';
import funnelGrid from '@/components/v4/ui/funnel-grid.module.css';
import styles from './detail.module.css';

export function Detail({work,previous,next}: {work:Work;previous:Work;next:Work}) {
  const cover=coverFor(work), story=storyFor(work), frames=visibleFrames(work);
  const caseImages=(work.caseFrames ?? []).map(n=>work.frames[n-1]).filter(Boolean);
  const funnelFrames=(work.funnel ?? []).filter(f=>frames.includes(work.frames[f.frame-1]));
  const hasCase=!!verifiedStoryFor(work) && !!work.caseFrames && !!work.source[0] && caseImages.length===3;
  let sectionPosition=0;
  const nextBackground=()=>sectionPosition++ % 2 ? styles.alt : '';
  return <>
    <section className={`${styles.hero} ${nextBackground()}`} data-v4-hero data-work={work.slug}>{cover && <link rel="preload" as="image" imageSrcSet={responsiveSrcSet(cover.src,cover.width,'avif') ?? undefined} imageSizes={wideSizes(!!work.crop)} fetchPriority="high"/>}<div className={`${styles.inner} ${grid.grid} ${styles.heroGrid}`}><div className={styles.heroText}><Link className={styles.back} href="/works">{t('← Все работы')}</Link><Label>{categoryLabels[work.category]}</Label><h1>{t(work.title)}</h1><p className={styles.summary}>{t(work.request ? `«${work.request}»` : work.brief ?? '')}</p><div className={styles.mobileImage}>{cover && <Frame work={work} number={work.frames.indexOf(cover)+1} wide priority/>}</div><p className={styles.scenes}>{t(work.scenes.join(' · '))}</p><Button intent="trial">Получить 2 кадра бесплатно</Button></div><div className={`${styles.heroImage} ${cover && Math.round(cover.width/2)<478 ? styles.heroImageNarrow : ""}`}>{cover && <Frame work={work} number={work.frames.indexOf(cover)+1} wide priority/>}</div></div></section>
    <section className={`${styles.section} ${nextBackground()}`}><div className={styles.inner}>{hasCase ? <><div className={styles.caseContent} data-work={work.slug} style={{"--solo-frame-max":`${Math.min(478,caseImages[0].width/2)}px`} as CSSProperties}><CaseRow work={work} story={story} source={work.source[0]} frames={caseImages} crop={work.crop} seriesHref="#series"/></div>{work.source.length>1 && <div className={styles.more}><Label>ЕЩЁ ИСХОДНИКИ</Label><div>{work.source.slice(1).map((image,i)=><Photo key={image.src} image={image} alt={t(altFor(work,'source',i+1))} sizes="96px"/>)}</div></div>}</> : <div className={`${styles.taskGrid} ${grid.grid}`}><div className={styles.taskText}>{[['ЗАДАЧА',work.request ? `«${work.request}»` : work.brief ?? ''],['ЧТО ПРИСЛАЛИ',work.task],['ПОЛУЧИЛОСЬ',work.result]].map(([label,text])=><div key={label}><Label>{label}</Label><p>{t(text)}</p></div>)}</div>{work.source.length>0 && <div className={styles.sources}><Label>ПРИСЛАЛИ</Label><div>{work.source.map((image,i)=><Photo key={image.src} image={image} alt={t(altFor(work,'source',i))} sizes="(max-width:1023px) 50vw, 20vw" />)}</div></div>}</div>}</div></section>
    {funnelFrames.length>0 && <section className={`${styles.section} ${nextBackground()}`}><div className={styles.inner}><div className={`${grid.grid} ${styles.funnelHeader}`}><div className={grid.sectionHeading}><SectionHeader label="ВОРОНКА КАРТОЧКИ" title="Одна вещь и пять кадров, у каждого своя задача"/></div></div><div className={`${styles.funnel} ${funnelGrid.aligned}`} style={{"--funnel-max":`${Math.min(478,(work.frames[(funnelFrames[0]?.frame ?? 0)-1]?.width ?? 956)/2)}px`} as CSSProperties}>{funnelFrames.map((f,i)=><div key={f.frame}><Frame work={work} number={f.frame} delay={i*120} wide={i===0} alt={f.alt}/><Label>{`КАДР ${i+1}`}</Label><p>{t(f.caption)}</p></div>)}</div></div></section>}
    <section id="series" className={`${styles.section} ${nextBackground()}`}><div className={styles.inner}><SectionHeader label="ВСЯ СЕРИЯ" title={seriesCount(frames.length, work.frames.length)}/><Series work={{...work,frames,cover,hiddenFrames:undefined}} frameNumbers={frames.map(image=>work.frames.indexOf(image)+1)}/></div></section>
    {work.slug==='long-sheepskin' && <div className={`${styles.check} ${nextBackground()}`}><Check /></div>}
    <nav className={styles.navigation} aria-label="Работы"><div className={styles.inner}><div className={styles.neighbours}>{[[previous,'ПРЕДЫДУЩАЯ РАБОТА'],[next,'СЛЕДУЮЩАЯ РАБОТА']].map(([item,label])=>{const w=item as Work, image=coverFor(w);return <Link key={label as string} href={`/works/${w.slug}`}><div className={`${styles.thumb} ${w.crop?styles.waist:''}`}>{image && <Photo image={image} alt="" sizes={w.crop?'154px':'96px'}/>}</div><div><Label>{label as string}</Label><span>{t(w.title)}</span></div></Link>})}</div><Link className={styles.back} href="/works">{t('Все работы')}</Link></div></nav>
  </>;
}
