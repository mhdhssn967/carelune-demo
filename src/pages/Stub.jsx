import { useLocation } from 'react-router-dom'
import { Page } from '../components/common/ui'
export default function Stub(){
  const t=useLocation().pathname.split('/').pop().replace(/-/g,' ')
  return <Page title={t.replace(/\b\w/g,c=>c.toUpperCase())} sub="This module is planned for the next build."><div className="card p-12 text-center text-mute text-sm">Coming soon — design system and data layer are ready for this page.</div></Page>}
