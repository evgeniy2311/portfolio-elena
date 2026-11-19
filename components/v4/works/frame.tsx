import { PixelReveal } from '@/components/v4/ui/pixel-reveal';
import { typography as t } from '@/components/v4/ui/typography';
import { visibleFrames, altFor, type Work } from '@/lib/works';
import styles from './detail.module.css';
import { wideSizes, gridSizes } from './image-sizes';
export function Frame({work, number, delay = 0, wide = false, alt, priority = false}: {work:Work;number:number;delay?:number;wide?:boolean;alt?:string;priority?:boolean}) {
  const image=work.frames[number-1]; if(!image || !visibleFrames(work).includes(image)) return null;
  const sizes=wide ? wideSizes(!!work.crop) : gridSizes(!!work.crop);
  return <div className={`${styles.frame} ${work.crop ? styles.waist : ''}`} style={{maxWidth:Math.min(478,image.width/(wide ? 2 : work.crop ? 1.6 : 1))}}><PixelReveal image={image} alt={t(alt ?? altFor(work,'frame',number-1))} sizes={sizes} delay={delay} priority={priority}/></div>;
}
