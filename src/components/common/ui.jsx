import { Users, UserCog, Stethoscope, Home, ListChecks } from 'lucide-react'
const icons={Users,UserCog,Stethoscope,Home,ListChecks}
const tone={Active:'bg-teal-light text-teal-700','Under Observation':'bg-pink-light text-pink-700','Critical Attention':'bg-red-50 text-red-500',Discharged:'bg-gray-100 text-mute',Completed:'bg-teal-light text-teal-700','In Progress':'bg-pink-light text-pink-700',Scheduled:'bg-gray-100 text-mute'}
export const Badge=({s})=><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${tone[s]||'bg-gray-100'}`}>{s}</span>
export const Avatar=({name,size=36})=><div style={{width:size,height:size}} className="rounded-full bg-pink-light text-pink-700 grid place-items-center text-xs font-semibold shrink-0">{name.replace('Dr. ','').split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
export const KpiCard=({label,value,note,icon,i})=>{const I=icons[icon];return(
<div className="card !rounded-full px-3.5 py-2.5 sm:px-5 sm:py-3.5 flex items-center gap-3">
  <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full grid place-items-center shrink-0 ${i%2?'bg-teal-light text-teal-700':'bg-pink-light text-pink-700'}`}><I size={16}/></div>
  <div className="min-w-0 leading-tight">
    <div className="flex items-baseline gap-1.5"><span className="text-base sm:text-xl font-bold">{value}</span><span className="text-[11px] sm:text-xs text-teal-700 truncate">{note}</span></div>
    <div className="text-[11px] sm:text-xs text-mute truncate">{label}</div>
  </div>
</div>)}
export const Page=({title,sub,children})=><div><h1 className="text-xl font-bold">{title}</h1><p className="text-sm text-mute mb-6">{sub}</p>{children}</div>
