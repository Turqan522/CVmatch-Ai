import {useRef,useState,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {CV_TEMPLATES,type CVTemplate,accent} from './lib/exporters'
import {sectionInfo} from './lib/resumeLength'
import {scoreResume} from './lib/scoring'
export default function Desk({text,job,template,apply}:{text:string;job:string;template:CVTemplate;apply:(v:string,t:CVTemplate)=>void}){
 const [open,show]=useState(false),[past,back]=useState<string[]>([]),[next,ahead]=useState<string[]>([]),[v,set]=useState(text),[style,theme]=useState(template),[over,flag]=useState(false),[scale,zoom]=useState(1)
 const modal=useRef<HTMLDialogElement>(null),paper=useRef<HTMLDivElement>(null),drag=useRef(0),view=useRef<HTMLDivElement>(null)
 const compact=style==='compact',pad=compact?13:15
 useLayoutEffect(()=>{if(!open)return;const d=modal.current!;d.showModal();const resize=()=>zoom(Math.min(1,view.current!.clientWidth/798));resize();window.addEventListener('resize',resize);return()=>{window.removeEventListener('resize',resize);d.close()}},[open])
 useLayoutEffect(()=>{if(open){paper.current!.querySelectorAll("textarea").forEach(el=>{el.style.height="auto";el.style.height=el.scrollHeight+"px"});flag(paper.current!.scrollHeight>(297-pad*2)*96/25.4+1)}},[v,style,open,scale])
 const lines=v.split('\n'),groups:string[][]=[[]]
 for(const [i,l] of lines.entries()){if(i&&sectionInfo(l))groups.push([]);groups[groups.length-1].push(l)}
 const change=(s:string)=>{back([...past.slice(-79),v]);ahead([]);set(s)}
 function move(i:number,j:number){if(!i||j<1||j>=groups.length||i===j)return;groups.splice(j,0,...groups.splice(i,1));change(groups.flat().join('\n'))}
 const r=open?scoreResume(v,job):null
 return <><button className="btn primary" onClick={()=>{set(text);theme(template);back([]);ahead([]);show(true)}}>Tam ekran A4 redaktoru ↗</button>{open&&createPortal(<dialog ref={modal} className="desk" onCancel={()=>show(false)}>
 <header><strong>CV Studio</strong><button disabled={!past.length} onClick={()=>{ahead([v,...next]);set(past.at(-1)!);back(past.slice(0,-1))}}>↶ Geri</button><button disabled={!next.length} onClick={()=>{back([...past,v]);set(next[0]);ahead(next.slice(1))}}>↷ İrəli</button><button onClick={()=>show(false)}>Ləğv et</button><button disabled={!v.trim()} onClick={()=>{apply(v,style);show(false)}}>Tətbiq et ✓</button></header>
 <div className="workbench"><aside><h3>Bölmələr</h3>{groups.map((g,i)=>i>0&&<div key={i} draggable onDragStart={()=>drag.current=i} onDragOver={e=>e.preventDefault()} onDrop={()=>move(drag.current,i)}><span>⠿ {g[0].split(':')[0].slice(0,23)}</span><button disabled={i===1} onClick={()=>move(i,i-1)}>↑</button><button disabled={i===groups.length-1} onClick={()=>move(i,i+1)}>↓</button></div>)}<select aria-label="Şablon" value={style} onChange={e=>theme(e.target.value as CVTemplate)}>{CV_TEMPLATES.map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></aside>
 <div ref={view} className="deskView"><div style={{zoom:scale,width:'210mm',minHeight:'297mm',padding:pad+'mm',boxSizing:'border-box',margin:'auto',background:'white',color:'#18283b',position:'relative',fontFamily:style==='editorial'?'Georgia':'Arial'}}>
 <div ref={paper}>{lines.map((l,i)=>{const heading=i>0&&sectionInfo(l)&&!sectionInfo(l)?.body
 return <textarea key={i} rows={1} aria-label={'Sətir '+(i+1)}  value={l} onChange={e=>change(lines.map((s,j)=>j===i?e.target.value:s).join('\n'))} onKeyDown={e=>{if(e.key==='Enter'||(e.key==='Backspace'&&!l&&i)){e.preventDefault();const n=e.currentTarget.selectionStart,remove=e.key==='Backspace';lines.splice(i,1,...(remove?[]:[l.slice(0,n),l.slice(n)]));change(lines.join('\n'));requestAnimationFrame(()=>paper.current?.querySelectorAll('textarea')[remove?i-1:i+1]?.focus())}}} style={{color:!i||heading?'#'+accent(style):'#18283b',fontSize:(!i?compact?19:23:heading?11:compact?10:11)+'pt',fontWeight:!i||heading?700:400,lineHeight:compact?1.22:1.4,textAlign:!i&&style==='modern'?'center':'left',textTransform:heading?'uppercase':'none',borderBottom:heading?'1px solid #bdccd6':'none',marginTop:heading?(compact?8:13):0,marginBottom:!i?8:heading?4:compact?2:5}}/>})}</div>
 <div style={{position:'absolute',top:(297-pad)+'mm',insetInline:0,borderTop:'2px dashed '+(over?'#db534a':'#bdccd6'),pointerEvents:'none',bottom:0,background:over?'#f9645020':'transparent'}}/></div></div>
 <aside><h3>{over?'A4 sərhədi keçilib':'A4 · təxmini görünüş'}</h3><p>Son səhifə sayını çapda yoxla.</p><h2>{r?.required.length?r.score+'%':'—'}</h2>Uyğunluq<p>{r?.suggestions.slice(0,2).join(' ')}</p><p>HR rəyini yeniləmək üçün tətbiq et.</p></aside></div></dialog>,document.body)}</>
}
