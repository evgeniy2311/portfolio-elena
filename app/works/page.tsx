import type { Metadata } from 'next';
import { works, visibleFrames, coverFor } from '@/lib/works';
import { WorksShell } from '@/components/v4/works/shell';
import { Archive } from '@/components/v4/works/archive';
import { Label } from '@/components/v4/ui/label';
import { Button } from '@/components/v4/ui/button';
import { typography } from '@/components/v4/ui/typography';
import styles from '@/components/v4/works/works.module.css';
const description = 'Портфолио Елены Бадьиной: воронки карточек для пальто, дублёнок, ветровок и трикотажа. Исходные фото и готовые кадры для WB и Ozon.';
export const metadata: Metadata = { title:'Работы', description, openGraph:{title:'Работы',description,type:'website',locale:'ru_RU',images:[{url:coverFor(works[0]).src,width:coverFor(works[0]).width,height:coverFor(works[0]).height}]} };
function plural(n:number, forms:[string,string,string]) { const last=n%10, two=n%100; return two>=11&&two<=14?forms[2]:last===1?forms[0]:last>=2&&last<=4?forms[1]:forms[2]; }
export default function WorksPage() { const total=works.reduce((n,w)=>n+visibleFrames(w).length,0); return <WorksShell><section className={styles.hero} data-v4-hero><div className={styles.inner}><Label>РАБОТЫ</Label><h1>{typography(works.length ? `${works.length} ${plural(works.length,['вещь','вещи','вещей'])}. ${total} ${plural(total,['кадр','кадра','кадров'])}.` : 'Работы')}</h1><p>{typography('У каждой работы есть исходник, то, что прислал клиент. Откройте работу, чтобы увидеть всю воронку так, как её листает покупательница.')}</p><Button intent="trial">Получить 2 кадра бесплатно</Button></div></section><Archive items={works}/></WorksShell>; }
