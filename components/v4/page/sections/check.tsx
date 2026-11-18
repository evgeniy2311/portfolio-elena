import type { CSSProperties } from 'react';
import { Photo } from '@/components/ui/photo';
import { Reveal } from '@/components/v4/ui/reveal';
import { Label } from '@/components/v4/ui/label';
import { SectionHeader } from '@/components/v4/ui/section-header';
import { checkImages, cropPosition, details } from '../data/showcase';
import { typography } from '@/components/v4/ui/typography';
import styles from './check.module.css';
import grid from '@/components/v4/theme/grid.module.css';
export function Check() { return <section id="check" className={styles.section}><div className={styles.inner}><SectionHeader label={typography("СВЕРКА ДЕТАЛЕЙ")} title={typography("Каждый кадр сверяю с вашей вещью по деталям")} intro={typography("Нейросеть любит дорисовать лишнюю пуговицу или укоротить рукав. Поэтому каждый кадр я сверяю с вашим фото по списку деталей. Если что-то не совпало, переделываю.")} /><div className={`${styles.layout} ${grid.grid}`}><div className={styles.pair}>{checkImages.map((image,i) => <div key={image.src}><Label>{typography(i ? 'МОЙ КАДР' : 'ВАШЕ ФОТО')}</Label><div className={styles.photo}><Photo image={image} alt={typography(i ? 'Мой кадр: та же дублёнка на модели на улице' : 'Фото клиента: длинная дублёнка с мехом на модели в студии')} sizes="(max-width: 1023px) 50vw, 25vw" /></div></div>)}</div><Reveal>{details.map(detail => <div className={styles.row} key={typography(detail.title)}><div className={styles.crops}>{checkImages.map((image,i) => { const {x,y} = cropPosition(detail.points[i][0], detail.points[i][1], 4, image.height / image.width); return <div className={styles.crop} key={image.src} style={{'--x': `${x}%`, '--y': `${y}%`} as CSSProperties}><Photo image={image} alt="" sizes="(max-width: 599px) 288px, 384px" className={styles.cropImage} /></div>; })}</div><div><h3>{typography(detail.title)}</h3><p>{typography(detail.text)}</p></div></div>)}</Reveal></div></div></section>; }
