import {useEffect,useRef,useState,type MouseEvent} from 'react';
import {ArrowRight,ArrowUpRight,BriefcaseBusiness,ChartNoAxesCombined,Check,ChevronDown,ClipboardList,FileCheck2,FilePenLine,FileText,FolderOpen,GraduationCap,House,Languages,LayoutDashboard,LogOut,Mail,Menu,Mic,Moon,ScanLine,Settings,Sparkles,Sun,Target,UserRound,X,type LucideIcon} from 'lucide-react';
import './workspace-nav.css';

type Theme='dark'|'saas';
type NavUser={name:string;email:string};
type LinkItem={label:string;path:string;description:string;icon:LucideIcon};
const groups:{id:string;label:string;icon:LucideIcon;items:LinkItem[]}[]=[
 {id:'cv',label:'CV Studio',icon:FileText,items:[
  {label:'CV analizi',path:'/',description:'Vakansiyaya uyğun CV hazırla',icon:ScanLine},
  {label:'Vizual CV Builder',path:'/builder',description:'Bölmələri və dizaynı redaktə et',icon:FilePenLine},
  {label:'CV keyfiyyət yoxlaması',path:'/quality',description:'Oxunaqlılıq və məzmun',icon:FileCheck2},
  {label:'CV versiyaları',path:'/versions',description:'Hər vakansiya üçün ayrı nüsxə',icon:FolderOpen},
  {label:'Çoxdilli CV',path:'/multilingual',description:'CV-ni başqa dilə uyğunlaşdır',icon:Languages},
  {label:'Motivasiya məktubu',path:'/letter',description:'Müraciət məktubunu hazırla',icon:Mail}
 ]},
 {id:'jobs',label:'İş axtarışı',icon:BriefcaseBusiness,items:[
  {label:'Vakansiyalar',path:'/jobs',description:'Mövcud iş elanlarına bax',icon:BriefcaseBusiness},
  {label:'AI Job Match',path:'/match',description:'Tələbləri CV ilə müqayisə et',icon:Target},
  {label:'Müraciətlərim',path:'/applications',description:'Müraciət statuslarını izlə',icon:ClipboardList},
  {label:'Follow-Up',path:'/followup',description:'Şirkətə nəzakətli xatırlatma yaz',icon:Mail},
  {label:'Karyera statistikası',path:'/analytics',description:'Müraciət nəticələrinə bax',icon:ChartNoAxesCombined}
 ]},
 {id:'career',label:'Karyera',icon:GraduationCap,items:[
  {label:'Karyera planı',path:'/roadmap',description:'30/60/90 günlük inkişaf',icon:GraduationCap},
  {label:'Skill Gap Analyzer',path:'/skillgap',description:'İnkişaf etdiriləcək bacarıqlar',icon:Target},
  {label:'LinkedIn + GitHub',path:'/profiles',description:'Profil və layihə analizi',icon:UserRound},
  {label:'Portfolio Generator',path:'/portfolio',description:'Layihələrini təqdim et',icon:FolderOpen}
 ]}
];
const activePath=(page:string,path:string)=>path==='/'?page==='/':page===path||page.startsWith(path+'/');
type Props={user:NavUser|null;page:string;theme:Theme;onNavigate:(path:string)=>void;onToggleTheme:()=>void;onLogout:()=>void;busy?:boolean};
export default function WorkspaceNav({user,page,theme,onNavigate,onToggleTheme,onLogout,busy}:Props){
 const [open,setOpen]=useState<string|null>(null),[mobile,setMobile]=useState(false);
 const ref=useRef<HTMLElement>(null),lastTrigger=useRef<HTMLButtonElement|null>(null);
 useEffect(()=>{setOpen(null);setMobile(false)},[page,user?.email]);
 useEffect(()=>{
  const outside=(event:PointerEvent)=>{if(ref.current&&!ref.current.contains(event.target as Node)){setOpen(null);setMobile(false)}};
  const keyboard=(event:KeyboardEvent)=>{if(event.key==='Escape'){setOpen(null);setMobile(false);lastTrigger.current?.focus()}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard)};
 },[]);
 const navigate=(event:MouseEvent<HTMLAnchorElement>,path:string)=>{if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();setOpen(null);setMobile(false);onNavigate(path)};
 const toggle=(id:string,event:MouseEvent<HTMLButtonElement>)=>{lastTrigger.current=event.currentTarget;setOpen(v=>v===id?null:id)};
 const name=user?.name.trim()||'İstifadəçi',initials=name.split(/\s+/).slice(0,2).map(n=>Array.from(n)[0]).join('').toLocaleUpperCase('az-AZ');
 return <header className="workspace-nav" ref={ref}>
  <div className="wn-inner">
   <a href="#/" onClick={e=>navigate(e,'/')} className="wn-brand" aria-label="CVMatch AI ana səhifə">
    <span className="wn-mark"><ScanLine size={22} strokeWidth={2.2}/><span/></span><span>CVMatch<span className="wn-ai-word"> AI</span></span>
   </a>
   {user?<><button type="button" className="wn-mobile-toggle" aria-label={mobile?'Menyunu bağla':'Menyunu aç'} aria-expanded={mobile} aria-controls="workspace-links" onClick={e=>{lastTrigger.current=e.currentTarget;setMobile(v=>!v);setOpen(null)}}>{mobile?<X size={20}/>:<Menu size={21}/>}</button>
    <nav className={'wn-links'+(mobile?' is-mobile-open':'')} id="workspace-links" aria-label="Əsas naviqasiya">
    <a className="wn-link wn-home" aria-current={activePath(page,'/dashboard')?'page':undefined} href="#/dashboard" onClick={e=>navigate(e,'/dashboard')}><LayoutDashboard size={17}/><span>İcmal</span></a>
    {groups.map(group=>{const active=group.items.some(item=>activePath(page,item.path));const Icon=group.icon;return <div className="wn-group" key={group.id}>
     <button type="button" className={'wn-link'+(active?' is-current':'')+(open===group.id?' is-open':'')} aria-expanded={open===group.id} aria-controls={'wn-panel-'+group.id} onClick={e=>toggle(group.id,e)}><Icon size={17}/><span>{group.label}</span><ChevronDown size={13} className="wn-chevron"/></button>
     {open===group.id&&<div className="wn-panel" id={'wn-panel-'+group.id}>
      <div className="wn-panel-title"><Icon size={17}/><strong>{group.label}</strong></div>
      <div className="wn-panel-grid">{group.items.map(item=>{const ItemIcon=item.icon;const current=activePath(page,item.path);return <a key={item.path} href={'#'+item.path} onClick={e=>navigate(e,item.path)} className="wn-panel-link" aria-current={current?'page':undefined}><span className="wn-item-icon"><ItemIcon size={19}/></span><span className="wn-item-copy"><strong>{item.label}</strong><small>{item.description}</small></span>{current?<Check size={16} className="wn-item-end"/>:<ArrowUpRight size={14} className="wn-item-end"/>}</a>})}</div>
     </div>}
    </div>})}
    <a className="wn-link" href="#/interview" onClick={e=>navigate(e,'/interview')} aria-current={activePath(page,'/interview')?'page':undefined}><Mic size={17}/><span>Müsahibə</span></a>
   </nav>
   <div className="wn-actions"><a href="#/ai" onClick={e=>navigate(e,'/ai')} className="wn-assistant" aria-label="AI köməkçi" aria-current={page==='/ai'?'page':undefined}><Sparkles size={17}/><span>AI köməkçi</span></a>
    <div className="wn-user-group"><button className={'wn-profile'+(open==='account'?' is-open':'')} type="button" aria-label="Hesab menyusu" aria-expanded={open==='account'} aria-controls="wn-account-panel" onClick={e=>{setMobile(false);toggle('account',e)}}><span className="wn-avatar">{initials||'İ'}</span><ChevronDown size={13} className="wn-chevron"/></button>
     {open==='account'&&<div className="wn-account-panel" id="wn-account-panel"><div className="wn-account-identity"><span className="wn-avatar wn-avatar-big">{initials||'İ'}</span><div><strong>{name}</strong><small>{user.email}</small></div></div>
      <a href="#/profile" onClick={e=>navigate(e,'/profile')} aria-current={page==='/profile'?'page':undefined}><Settings size={17}/><span>Profilim və hesab</span><ArrowRight size={15}/></a>
      <button type="button" onClick={onToggleTheme}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}<span>{theme==='dark'?'Açıq görünüş':'Tünd görünüş'}</span><span className="wn-switch" data-on={theme==='saas'} aria-hidden="true"/></button>
      <button className="wn-logout" type="button" disabled={busy} onClick={()=>{setOpen(null);onLogout()}}><LogOut size={17}/><span>Çıxış</span></button>
     </div>}
    </div>
   </div></>:<div className="wn-guest-actions"><button className="wn-icon theme-switch" type="button" title={theme==='dark'?'Açıq görünüş':'Tünd görünüş'} aria-label={theme==='dark'?'Açıq görünüş':'Tünd görünüş'} onClick={onToggleTheme}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><a className="wn-demo-link" href="#/demo" onClick={e=>navigate(e,'/demo')} aria-current={page==='/demo'?'page':undefined}>Nümunəni sına</a><a className="wn-login" href="#/login" onClick={e=>navigate(e,'/login')}>Daxil ol</a><a className="wn-register" href="#/register" onClick={e=>navigate(e,'/register')}>Hesab yarat <ArrowRight size={15}/></a></div>}
  </div>
 </header>
}
