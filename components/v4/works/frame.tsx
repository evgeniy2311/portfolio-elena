import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { typography as t } from '@/components/v4/ui/typography';
import { visibleFrames, altFor, type Work } from '@/lib/works';
import styles from './detail.module.css';
export function Frame({work, number, delay = 0, wide = false, alt}: {work:Work;number:number;delay?:number;wide?:boolean;alt?:string}) {
  const image=work.frames[number-1]; if(!image || !visibleFrames(work).includes(image)) return null;
  const sizes=wide ? (work.crop ? '(max-width:1023px) min(765px, calc(160vw - 52px)), (max-width:1279px) 50vw, 45vw' : '(max-width:1023px) min(478px, calc(100vw - 32px)), (max-width:1279px) 32vw, 30vw') : work.crop ? '(max-width:599px) calc(80vw - 32px), (max-width:1023px) calc(54vw - 32px), 40vw' : '(max-width:599px) calc(50vw - 20px), (max-width:1023px) calc(34vw - 20px), 25vw';
  return <div className={`${styles.frame} ${work.crop ? styles.waist : ''}`} style={{maxWidth:Math.min(478,image.width/(work.crop ? 1.6 : 1))}}><PixelReveal image={image} alt={t(alt ?? altFor(work,'frame',number-1))} sizes={sizes} delay={delay}/></div>;
}
