import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { coverFor, getWork, works } from '@/lib/works';
import { withBase } from '@/lib/media-path';
import { WorksShell } from '@/components/v4/works/shell';
import { Detail } from '@/components/v4/works/detail';
type Props = { params: Promise<{slug:string}> };
export const dynamicParams = false;
export function generateStaticParams() { return works.map(({slug})=>({slug})); }
export async function generateMetadata({params}:Props):Promise<Metadata> { const work=getWork((await params).slug); if(!work)return {}; const image=coverFor(work); const description=`${work.request ?? work.brief ?? work.task} ${work.result}`; return {title:work.title,description,openGraph:{title:work.title,description,type:'website',locale:'ru_RU',images:image?[work.crop === 'waist' ? {url:withBase('/works/_og/longsleeve-colors.jpg'),width:Math.floor(image.width/1.6),height:Math.floor(image.height/1.6)} : {url:image.src,width:image.width,height:image.height}]:[]}}; }
export default async function WorkPage({params}:Props) { const work=getWork((await params).slug); if(!work) notFound(); const index=works.findIndex(w=>w.slug===work.slug); return <WorksShell><Detail work={work} previous={works[(index+works.length-1)%works.length]} next={works[(index+1)%works.length]}/></WorksShell>; }
