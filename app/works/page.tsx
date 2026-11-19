import type { Metadata } from 'next';
import { works, visibleFrames, coverFor } from '@/lib/works';
import { responsiveSrcSet } from '@/lib/media-path';
import { WorksShell } from '@/components/v4/works/shell';
import { Archive } from '@/components/v4/works/archive';
import { Label } from '@/components/v4/ui/label';
import { Button } from '@/components/v4/ui/button';
import { typography } from '@/components/v4/ui/typography';
import styles from '@/components/v4/works/works.module.css';
const description = 'Портфолио Елены Бадьиной: воронки карточек для пальто, дублёнок, ветровок и трикотажа. Исходные фото и готовые кадры для WB и Ozon.';
const firstCover = works[0] ? coverFor(works[0]) : undefined;
export const metadata: Metadata = { title:'Работы', description, openGraph:{title:'Работы',description,type:'website',locale:'ru_RU',...(firstCover ? {images:[{url:firstCover.src,width:firstCover.width,height:firstCover.height}]} : {})} };
function plural(n:number, forms:[string,string,string]) { const last=n%10, two=n%100; return two>=11&&two<=14?forms[2]:last===1?forms[0]:last>=2&&last<=4?forms[1]:forms[2]; }
export default function WorksPage() { const total=works.reduce((n,w)=>n+visibleFrames(w).length,0); return <WorksShell>{works.map((work,i) => { if (i >= 4) return null; const image=coverFor(work); if (!image) return null; const sizes=work.crop ? '(max-width:599px) calc(80vw - 32px), (max-width:1279px) calc(54vw - 32px), 40vw' : '(max-width:599px) calc(50vw - 20px), (max-width:1279px) calc(34vw - 20px), 25vw'; return <link key={work.slug} rel="preload" as="image" imageSrcSet={responsiveSrcSet(image.src,image.width,'avif') ?? undefined} imageSizes={sizes} media={i===3?'(min-width:1280px)':i===2?'(min-width:600px)':undefined} fetchPriority="high"/>; })}<section className={styles.hero} data-v4-hero><div className={styles.inner}><Label>РАБОТЫ</Label><h1>{typography(works.length ? `${works.length} ${plural(works.length,['вещь','вещи','вещей'])}. ${total} ${plural(total,['кадр','кадра','кадров'])}.` : 'Работы')}</h1><p>{typography('У каждой работы есть исходник, то, что прислал клиент. Откройте работу, чтобы увидеть всю воронку так, как её листает покупательница.')}</p><Button intent="trial">Получить 2 кадра бесплатно</Button></div></section><Archive items={works.map(work=>({...work,frames:visibleFrames(work),cover:coverFor(work),hiddenFrames:undefined}))}/></WorksShell>; }
