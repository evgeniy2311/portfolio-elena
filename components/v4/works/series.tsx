'use client';
import { useEffect, useState } from 'react';
import { altFor, type Work } from '@/lib/works';
import { Frame } from './frame';
import styles from './detail.module.css';
export function Series({work,frameNumbers}: {work:Work;frameNumbers:number[]}) {
  const [columns,setColumns] = useState(4);
  useEffect(() => { const update=()=>setColumns(window.innerWidth<600?2:window.innerWidth<1024?3:4); update();window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update); },[]);
  return <div className={styles.series}>{work.frames.map((image,i)=><Frame key={image.src} work={work} number={i+1} alt={altFor(work,"frame",frameNumbers[i]-1)} delay={(i%columns)*120}/>)}</div>;
}
