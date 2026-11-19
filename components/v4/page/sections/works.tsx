import { SectionHeader } from '@/components/v4/ui/section-header';
import { cases } from '../data/showcase';
import { Ribbon } from './ribbon';
import { typography } from '@/components/v4/ui/typography';
import styles from './works.module.css';
import { CaseRow } from '@/components/v4/works/case-row';
export function Works() { return <section id="works" className={styles.section}><div className={styles.inner}><SectionHeader label={typography("РАБОТЫ")} title={typography("Что прислал клиент и что я из этого сделала")} intro={typography("Слева фото вещи, которое прислал клиент, и задача. Справа три кадра из готовой серии. Всю серию можно открыть по ссылке.")} /><div className={styles.cases}>{cases.map(({work,story,source,frames,crop}) => <CaseRow key={work.slug} {...{work,story,source,frames,crop}} />)}</div><Ribbon /></div></section>; }
