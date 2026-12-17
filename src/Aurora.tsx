import Lumen from './Lumen'
import {useEffect,useState,useRef} from 'react'
import {ArrowUpRight,ArrowRight,Search,Check,AudioLines,Orbit} from 'lucide-react'
import type {Application} from './lib/applications'
import {scoreResume} from './lib/scoring'
import {fetchRemoteJobs} from './lib/career'
import './aurora.css'
export function Atmosphere({page,user}:{page:string;user:boolean}){
 const [open,toggle]=useState(false),[q,set]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{toggle(false);set('');window.scrollTo(0,0)},[page])
 useEffect(()=>{
 const move=(e:PointerEvent)=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.style.setProperty('--ax',e.clientX+'px')}
 const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();toggle(x=>!x)}}
 window.addEventListener('keydown',key);window.addEventListener('pointermove',move)
 return()=>{window.removeEventListener('keydown',key);window.removeEventListener('pointermove',move)}
 },[])
 useEffect(()=>{if(open){dialog.current?.showModal();dialog.current?.querySelector('input')?.focus()}else dialog.current?.close()},[open])
 const links=user?['İcmal|dashboard','Master CV və HR analizi|','CV dizaynı|builder','Versiyalar|versions','Çoxdilli CV|multilingual','Məktub|letter','Vakansiyalar|jobs','Müraciətlər · Kanban|applications','Statistika|analytics','Müsahibə|interview','Career Galaxy|twin','İnkişaf planı|roadmap','GitHub və LinkedIn|profiles','Portfolio|portfolio','AI köməkçi|ai','Planlar|plans','Profil|profile','Xatırlatma|followup','Bacarıqlar|skillgap','CV keyfiyyəti|quality','Uyğunluq|match']:['Ana səhifə|','Demo|demo','Daxil ol|login','Hesab yarat|register']
 const found=links.filter(x=>x.toLowerCase().includes(q.trim().toLowerCase()))
 return <><div className="atmo" data-tone={/interview|twin|roadmap|profiles/.test(page)?'violet':/jobs|applications|analytics/.test(page)?'blue':'mint'}/><button className="commandKey" aria-label="Sürətli axtarış" onClick={()=>toggle(true)}><Search size={15}/> Ctrl K</button><dialog ref={dialog} className="cmdBox" onCancel={()=>toggle(false)}><button onClick={()=>toggle(false)}>Bağla ×</button><input autoFocus className="text-input" placeholder="Bölmə axtar…" aria-label="Bölmə axtar" value={q} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&found.length){location.hash='/'+found[0].split('|')[1];toggle(false)}}}/>{found.map(x=><a key={x} href={'#/'+x.split('|')[1]} onClick={()=>toggle(false)}>{x.split('|')[0]}<ArrowUpRight size={16}/></a>)}{!found.length&&<p>Nəticə yoxdur</p>}</dialog></>
}
export function Landing(){
 const [en,lang]=useState(false),[after,flip]=useState(true)
 const t=(a:string,b:string)=>en?b:a
 return <main className="launch" lang={en?'en':'az'}><button className="locale" onClick={()=>lang(!en)}>{en?'AZ · English':'Azərbaycan · EN'}</button>
 <section><div><small><Orbit size={18}/> CVMatch AI</small><h1>{t('Bir CV.','One CV.')} <em>{t('Hər işə fərqli yanaşma.','A tailored approach to every job.')}</em></h1><p>{t('Vakansiyanı seç, bacarıqlarının tələblərə necə uyğun gəldiyini gör və müraciətini hazırla.','Compare your experience with a job description and prepare a focused CV and cover letter.')}</p>
 <a className="btn primary" href="#/demo">{t('Nümunəni sına','Try the demo')} <ArrowRight size={18}/></a> <a className="btn secondary" href="#/login">{t('Daxil ol','Sign in')}</a></div>
 <div className="showcase"><Lumen kind="welcome"/><div className="switcher">{[false,true].map(v=><button key={String(v)} aria-pressed={v===after} onClick={()=>flip(v)}>{v?t('Sonra','After'):t('Əvvəl','Before')}</button>)}</div>
 <article key={String(after)}><small>{t('NÜMUNƏ CV','SAMPLE CV')}</small><h2>Aylin Məmmədova</h2><b>Junior Data Analyst</b><hr/><h4>{t('LAYİHƏ','PROJECT')}</h4><p>{after?t('SQL ilə aylıq satış hesabatları hazırladım və nəticələri Python ilə vizuallaşdırdım.','Built monthly sales reports in SQL and visualized the results with Python.'):t('Satış hesabatları hazırladım və qrafiklər qurdum.','Created sales reports and charts.')}</p><h4>{t('BACARIQLAR','SKILLS')}</h4><p>{after?'SQL · Python · Excel':'Excel · SQL · Python'}</p></article>
 <div className="fitCard"><Check size={18}/>{t('Layihədə göstərilən alətlər','Tools named in project')} <strong>{after?'2/3':'0/3'}</strong><meter max={3} value={after?2:0}/></div></div></section>
 <h2>{t('Sınaq planları','Preview plans')}</h2><p>{t('Ödəniş və limitlər aktiv deyil.','Billing and limits are inactive.')}</p><div className="plans">{[['Free','0 AZN',t('Ayda 3 analiz','3 checks/month')],['Pro','7.99 AZN',t('Aylıq · AI müsahibə və HR rəyi','Monthly · AI interview and review')],['University',t('Müqavilə ilə','Custom'),t('Karyera mərkəzləri üçün','For career centers')]].map(([n,v,d])=><article className="plus" key={n}><small>{n}</small><h2>{v}</h2>{d}</article>)}</div></main>
}
export function Week({items,cv}:{items:Application[];cv:string}){
 const [day,select]=useState(6),[jobs,set]=useState<{title:string;url:string;score:number}[]>([]),[status,msg]=useState('')
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return {d,list:items.filter(a=>a.appliedAt.slice(0,10)===key&&a.status!=='Planlaşdırılır')}})
 async function suggest(){msg('Axtarılır…');try{const list=(await fetchRemoteJobs()).map(j=>({title:j.title,url:j.url,score:scoreResume(cv,j.title+' '+j.description.replace(/<[^>]+>/g,' ').slice(0,2200)).score})).filter(j=>j.score).sort((a,b)=>b.score-a.score).slice(0,3);set(list);msg(list.length?'Remotive · CV uyğunluğu':'Uyğun elan tapılmadı.')}catch{msg('Remotive əlçatan deyil.')}}
 return <div className="plans"><section className="plus"><h3>Son 7 gün · müraciətlər</h3><div className="week">{days.map(({d,list},i)=><button key={i} aria-pressed={day===i} onClick={()=>select(i)}><strong>{list.length}</strong><i style={{height:5+64*list.length/Math.max(1,...days.map(x=>x.list.length))}}/>{d.getDate()}</button>)}</div><p>{days[day].list.map(x=>x.company).join(', ')||'Seçilmiş gün üçün müraciət yoxdur.'}</p></section><section className="plus"><h3>Sənə uyğun elanlar</h3><p>{status||'Remotive · uzaqdan proqramlaşdırma işləri'}</p>{cv.length>=30?<button className="btn secondary" disabled={status==='Axtarılır…'} onClick={suggest}>CV ilə müqayisə et</button>:<a href="#/">CV əlavə et ↗</a>}{jobs.map(j=><p key={j.url}><a href={j.url} target="_blank" rel="noreferrer">{j.score}% · {j.title}</a></p>)}</section></div>
}
export function Galaxy({role,skills,owned,extra}:{role:string;skills:string[];owned:string[];extra:string[]}){
 const [focus,choose]=useState('')
 return <section className="galaxy"><h2>Career Galaxy</h2><p>Yaşıl · CV-də var　Qızılı · planda　Boz · çatışmır</p><div className="constellation"><b>{role}</b>{skills.map((k,i)=><button key={k} style={{left:50+37*Math.cos(2*Math.PI*i/skills.length)+'%',top:50+38*Math.sin(2*Math.PI*i/skills.length)+'%'}} data-kind={owned.includes(k)?'yes':extra.includes(k)?'plan':''} aria-pressed={focus===k} onClick={()=>choose(k)}>{k}</button>)}</div>{focus&&skills.includes(focus)&&<div className="plus"><h3>{focus}</h3><p>{role} üçün {focus} istifadə edərək kiçik bir hesabat paneli hazırla. Giriş məlumatını, seçdiyin üsulu və nəticəni README-də göstər.</p><a href={'https://www.youtube.com/results?search_query='+encodeURIComponent(focus+' beginner tutorial')}>Video dərsləri axtar ↗</a> · <a href="#/roadmap">İnkişaf planı</a></div>}</section>
}
export function Room({talking}:{talking:boolean}){
 const [time,set]=useState(0),[run,start]=useState(false)
 useEffect(()=>{if(run){const id=setInterval(()=>set(t=>t+1),1000);return()=>clearInterval(id)}},[run])
 return <div className={talking?"room isTalking":"room"}><Lumen kind="voice"/><div><strong>{Math.floor(time/60)}:{String(time%60).padStart(2,'0')}</strong><button onClick={()=>start(!run)}>{run?'Fasilə':'Taymeri başlat'}</button><button onClick={()=>{set(0);start(false)}}>Sıfırla</button></div></div>
}
export function Count({n}:{n:number}){
 const [value,set]=useState(n)
 useEffect(()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){set(n);return}
 const start=performance.now();let frame=0
 function animate(now:number){const x=Math.min(1,(now-start)/650);set(Math.round(n*(1-(1-x)**3)));if(x<1)frame=requestAnimationFrame(animate)}
 frame=requestAnimationFrame(animate);return()=>cancelAnimationFrame(frame)},[n])
 return <>{value}</>
}
