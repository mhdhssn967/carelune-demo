import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { visits } from '../../data/mock'
export default function RightPanel(){
  const [sel,setSel]=useState(8); const first=new Date(2026,11,1).getDay(); const days=[...Array(first).fill(null),...Array.from({length:31},(_,i)=>i+1)]
  const list=visits.filter((_,i)=>sel%2?i%2===0:i%2===1)
  return(<aside className="hidden xl:block w-80 shrink-0 space-y-5">
    <div className="card p-5"><div className="flex justify-between items-center mb-3 text-sm font-semibold">Dec, 2026<span className="flex gap-2 text-mute"><ChevronLeft size={15}/><ChevronRight size={15}/></span></div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] text-mute mb-1">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div key={d}>{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-sm">{days.map((d,i)=>d?<button key={i} onClick={()=>setSel(d)} className={`h-8 w-8 mx-auto rounded-full ${d===sel?'bg-pink text-navy font-semibold':'hover:bg-bg'}`}>{d}</button>:<span key={i}/>)}</div></div>
    <div className="card p-5"><div className="font-semibold text-sm mb-4">Upcoming Visits · Dec {sel}</div>
      <div className="border-l border-line ml-1 space-y-5">{list.map(([t,p,d,type],i)=>(<div key={t} className="pl-4 relative"><i className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full ${i%2?'bg-pink':'bg-teal'}`}/>
        <div className="text-xs text-teal-700">{t} – {String(+t.slice(0,2)+2).padStart(2,'0')}:00</div><div className="text-sm font-semibold">{p} · {type}</div><div className="text-xs text-mute">{d}</div></div>))}
        {!list.length&&<div className="pl-4 text-xs text-mute">No visits scheduled.</div>}</div></div>
  </aside>)
}
