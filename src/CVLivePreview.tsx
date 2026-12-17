import {sectionInfo,wordCount} from './lib/resumeLength';
import type {CVTemplate} from './lib/exporters';
export default function CVLivePreview({text,template='classic'}:{text:string;template?:CVTemplate}){
 const lines=text.trim().split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const first=lines[0]||'Ad Soyad';
 return <section className="studio-preview" aria-label="Canlı CV önizləməsi">
  <div className="studio-preview-header"><strong>Canlı CV önizləməsi</strong><small>{text.trim()?wordCount(text)+' söz':'CV məlumatlarını daxil et'} · Təxmini A4 görünüşü</small></div>
  <div className="studio-paper" data-template={template}><h3>{first}</h3>
   {lines.length>1?lines.slice(1).map((line,i)=>{const section=sectionInfo(line);return section&&!section.body?<h4 key={i}>{line}</h4>:<p key={i}>{line}</p>}):<p className="studio-paper-empty">CV mətni burada görünəcək.</p>}
  </div>
 </section>;
}
