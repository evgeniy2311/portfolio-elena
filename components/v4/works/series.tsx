'use client';
import { useEffect, useState } from 'react';
import { visibleFrames, type Work } from '@/lib/works';
import { Frame } from './frame';
import styles from './detail.module.css';
export function Series({work}: {work:Work}) {
  const [columns,setColumns] = useState(4);
  useEffect(() => { const update=()=>setColumns(window.innerWidth<600?2:window.innerWidth<1024?3:4); update();window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update); },[]);
  return <div className={styles.series}>{visibleFrames(work).map((image,i)=><Frame key={image.src} work={work} number={work.frames.indexOf(image)+1} delay={(i%columns)*120}/>)}</div>;
}
