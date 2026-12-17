export type ResumeLength='compact'|'full';
type Group={title:string;kind:string;lines:string[]};
const labels:Record<string,string>={
 'summary':'summary','professional summary':'summary','profile':'summary','about me':'summary','peşəkar xülasə':'summary','haqqımda':'summary','xülasə':'summary','özet':'summary',
 'skills':'skills','technical skills':'skills','bacarıqlar':'skills','texniki bacarıqlar':'skills','beceriler':'skills',
 'experience':'experience','work experience':'experience','professional experience':'experience','təcrübə':'experience','iş təcrübəsi':'experience','deneyim':'experience',
 'education':'education','təhsil':'education','eğitim':'education',
 'projects':'projects','layihələr':'projects','projeler':'projects',
 'certifications':'certifications','certificates':'certifications','sertifikatlar':'certifications','sertifikalar':'certifications',
 'contact':'contact','contact information':'contact','əlaqə':'contact','iletişim':'contact',
 'languages':'languages','dillər':'languages','diller':'languages','awards':'awards','achievements':'awards','nailiyyətlər':'awards',
 'references':'references','referanslar':'references','interests':'other','hobbies':'other','maraqlar':'other','additional information':'other'
};
const norm=(s:string)=>s.normalize('NFKC').toLocaleLowerCase('az').replace(/\s+/g,' ').trim();
export const wordCount=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length;
export function sectionInfo(line:string){
 const m=line.trim().match(/^([^:]+?)(?:\s*:\s*(.*))?$/u);
 if(!m)return null;
 const title=m[1].trim(),kind=labels[norm(title)]||labels[title.toLowerCase()];
 return kind?{title,kind,body:m[2]||''}:null;
}
export function parseResume(cv:string):{name:string;groups:Group[]}{
 const lines=cv.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const name=lines.shift()||'CV',groups:Group[]=[{title:'',kind:'header',lines:[]}];
 let current=groups[0];
 for(const line of lines){
  const heading=sectionInfo(line);
  if(heading){current={title:heading.title,kind:heading.kind,lines:heading.body?[heading.body]:[]};groups.push(current);}
  else current.lines.push(line);
 }
 return {name,groups};
}
export function originalSummary(cv:string){return parseResume(cv).groups.filter(g=>g.kind==='summary').flatMap(g=>g.lines).join(' ');}
const lineCost=(s:string)=>Math.max(1,Math.ceil(s.length/90));
const cost=(g:Group)=>g.lines.length?g.lines.reduce((n,s)=>n+lineCost(s),0)+(g.title?2:0):0;
const priority:Record<string,number>={contact:100,education:85,experience:75,projects:70,skills:80,summary:60,certifications:45,languages:50,awards:45,other:10,references:0,header:100};
function unique(lines:string[]){const seen=new Set<string>();return lines.filter(l=>{const k=norm(l);if(seen.has(k))return false;seen.add(k);return true;});}
export function buildResumeDraft(cv:string,summary:string,keywords:string[]=[],length:ResumeLength='compact',matched:string[]=[]){
 const parsed=parseResume(cv), omitted:string[]=[];
 const groups=parsed.groups.map(g=>({...g,lines:unique(g.lines)}));
 // Replace an existing summary rather than appending another copy of the CV.
 if(summary.trim()){
  const cleaned=summary.split(/\r?\n/).map(s=>{const h=sectionInfo(s);return h?.kind==='summary'?h.body:s.trim()}).filter(Boolean).join(' ');
  if(cleaned){
   const existing=groups.find(g=>g.kind==='summary');
   if(existing){for(const g of groups.filter(g=>g.kind==='summary'))g.lines=[];existing.lines=[cleaned];}
   else groups.splice(1,0,{title:'Peşəkar xülasə',kind:'summary',lines:[cleaned]});
  }
 }
 // Only explicitly selected keywords are added, and only if already evidenced.
 const safe=unique(keywords.filter(k=>norm(cv).includes(norm(k))));
 if(safe.length){
  const skillGroup=groups.find(g=>g.kind==='skills');
  if(skillGroup){const missing=safe.filter(k=>!norm(skillGroup.lines.join(' ')).includes(norm(k)));if(missing.length)skillGroup.lines.push(missing.join(', '));}
  else groups.splice(1,0,{title:'Bacarıqlar',kind:'skills',lines:[safe.join(', ')]});
 }
 const render=(gs:Group[])=>[parsed.name,...gs.filter(g=>g.lines.length).flatMap(g=>g.title?[g.title,...g.lines]:g.lines)].join('\n');
 // A complete unstructured CV is safer than guessing where names/roles end.
 const unstructured=groups.filter(g=>g.title&&g.kind!=='summary'&&g.kind!=='skills').length===0&&parsed.groups[0].lines.length>3;
 if(length==='full'||unstructured)return {text:render(groups),omitted,estimatedLines:2+groups.reduce((s,g)=>s+cost(g),0),unstructured};
 // Keep section boundaries. Rank whole sections by relevance and importance,
 // not isolated bullets that might get assigned to the wrong employer.
 const chosen=new Set<number>();
 const selectedLines=new Map<number,string[]>();
 let used=2;
 const order=groups.map((g,i)=>({g,i,rank:(priority[g.kind]??20)+Math.min(30,matched.filter(k=>norm(g.lines.join(' ')).includes(norm(k))).length*6)})).sort((a,b)=>b.rank-a.rank||a.i-b.i);
 for(const {g,i} of order){
  if(!g.lines.length)continue;
  const must=g.kind==='header'||g.kind==='contact';
  if(must||used+cost(g)<=44){chosen.add(i);used+=cost(g);}
  else if(['experience','projects'].includes(g.kind)&&44-used>4&&g.lines.filter(l=>/^\s*(?:[•▪●–—]|-\s|\d+[.)]\s)/u.test(l)).length>=2){
   const isBullet=(l:string)=>/^\s*(?:[•▪●–—]|-\s|\d+[.)]\s)/u.test(l);
   const context=g.lines.map((line,index)=>({line,index})).filter(x=>!isBullet(x.line));
   const base=2+context.reduce((n,x)=>n+lineCost(x.line),0);
   let budget=44-used-base;
   const take=new Set(context.map(x=>x.index));
   const bullets=g.lines.map((line,index)=>({line,index,rank:matched.filter(k=>norm(line).includes(norm(k))).length})).filter(x=>isBullet(x.line)).sort((a,b)=>b.rank-a.rank||a.index-b.index);
   for(const x of bullets){if(lineCost(x.line)<=budget){take.add(x.index);budget-=lineCost(x.line);}}
   if(take.size>context.length){
    chosen.add(i);const retained=g.lines.filter((_,index)=>take.has(index));selectedLines.set(i,retained);used+=cost({...g,lines:retained});
    const removed=g.lines.filter((_,index)=>!take.has(index));if(removed.length)omitted.push([g.title,...removed].join('\n'));
   }else omitted.push([g.title,...g.lines].filter(Boolean).join('\n'));
  }
  else if(['certifications','awards','languages','skills','other'].includes(g.kind)&&g.lines.length>1&&44-used>3){
   const take:Set<number>=new Set();let budget=44-used-2;
   const ranked=g.lines.map((line,index)=>({line,index,rank:matched.filter(k=>norm(line).includes(norm(k))).length})).sort((a,b)=>b.rank-a.rank||a.index-b.index);
   for(const {line,index} of ranked){if(lineCost(line)<=budget){take.add(index);budget-=lineCost(line);}}
   if(take.size){chosen.add(i);const retained=g.lines.filter((_,index)=>take.has(index));selectedLines.set(i,retained);used+=cost({...g,lines:retained});}
   const removed=g.lines.filter((_,index)=>!take.has(index));if(removed.length)omitted.push([g.title,...removed].join('\n'));
  }else omitted.push([g.title,...g.lines].filter(Boolean).join('\n'));
 }
 // If a long CV would lose all core evidence, keep it and explicitly warn about overflow.
 const core=(g:Group)=>['education','experience','projects'].includes(g.kind)&&g.lines.length>0;
 if(!groups.some((g,i)=>chosen.has(i)&&core(g))){const first=order.find(({g})=>core(g));if(first){chosen.add(first.i);used+=cost(first.g);const block=[first.g.title,...first.g.lines].filter(Boolean).join('\n');const oi=omitted.indexOf(block);if(oi>=0)omitted.splice(oi,1);}}
 const selected=groups.flatMap((g,i)=>chosen.has(i)?[{...g,lines:selectedLines.get(i)||g.lines}]:[]);
 return {text:render(selected),omitted,estimatedLines:used,unstructured:false};
}
