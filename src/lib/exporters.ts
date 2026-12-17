
import {buildResumeDraft,sectionInfo} from './resumeLength';
export {buildResumeDraft,wordCount,originalSummary} from './resumeLength';
export type {ResumeLength} from './resumeLength';
export type CVTemplate='classic'|'modern'|'compact'|'editorial'|'forest'|'indigo';
export const accent=(t:CVTemplate)=>({classic:'17263C',compact:'17263C',modern:'176F83',editorial:'833B31',forest:'146349',indigo:'4B47A3'})[t];
export const CV_TEMPLATES:[CVTemplate,string][]=[['classic','Classic ATS'],['modern','Modern Professional'],['compact','Compact ATS'],['editorial','Editorial Serif'],['forest','Forest'],['indigo','Indigo']];
export function buildOptimizedResume(cv:string,summary:string,skills:string[]):string{
 return buildResumeDraft(cv,summary,skills,'full').text;
}
function save(blob:Blob,name:string){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
function sections(text:string){
 const lines=text.replace(/\r\n/g,'\n').split('\n').filter(line=>line.trim());
 return lines.map((raw,index)=>({text:raw.trim(),isTitle:index===0,isHeading:index!==0&&!!sectionInfo(raw.trim())&&!sectionInfo(raw.trim())?.body}));
}
export async function downloadDocx(content:string,template:CVTemplate='classic'){
 const {Document,HeadingLevel,Packer,Paragraph,TextRun,AlignmentType}=await import('docx');
 const list=sections(content);
 const compact=template==='compact',modern=template==='modern';
 const children=list.map(line=>new Paragraph({
  children:[new TextRun({text:line.text,bold:line.isTitle||line.isHeading,color:line.isTitle||line.isHeading?accent(template):'243247',font:template==='editorial'?'Georgia':'Arial',size:line.isTitle?(compact?30:36):line.isHeading?22:compact?20:22})],
  heading:line.isTitle?HeadingLevel.TITLE:undefined,
  alignment:line.isTitle&&modern?AlignmentType.CENTER:AlignmentType.LEFT,
  keepNext:line.isHeading,spacing:{before:line.isHeading?(compact?90:150):0,after:line.isTitle?160:line.isHeading?70:line.text?(compact?35:75):35,line:compact?240:270},
 }));
 const document=new Document({sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:compact?720:850,right:compact?750:950,bottom:compact?720:850,left:compact?750:950}}},children}]});
 save(await Packer.toBlob(document),'CVMatch_'+template+'.docx');
}
export function downloadPdf(content:string,template:CVTemplate='classic'){
 // Print via the browser Unicode pipeline (Azerbaijani characters supported).
 const win=window.open('','_blank');
 if(!win)throw new Error('PDF üçün pop-up pəncərəsinə icazə verin.');
 const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));
 const block=sections(content).map(x=>x.isTitle?'<h1>'+escapeHtml(x.text)+'</h1>':x.isHeading?'<h2>'+escapeHtml(x.text)+'</h2>':x.text?'<p>'+escapeHtml(x.text)+'</p>':'<div class="space"></div>').join('');
 const compact=template==='compact',modern=template==='modern';
 const css=`@page{size:A4;margin:${compact?'13':'15'}mm}
 body{font-family:${template==='editorial'?'Georgia':'Arial'},Helvetica,sans-serif;font-size:${compact?'10':'11'}pt;color:#18283b;line-height:${compact?'1.22':'1.4'};margin:0;padding:0;overflow-wrap:anywhere}
 h1{font-size:${compact?'19':'23'}pt;color:#${accent(template)};letter-spacing:-.4px;margin:0 0 8px;${modern?'text-align:center':''}}
 h2{color:#${accent(template)};font-size:11pt;letter-spacing:.6px;text-transform:uppercase;border-bottom:${modern?'2px solid #176f83':'1px solid #c8d3dc'};margin:${compact?'8':'13'}px 0 4px;padding-bottom:2px;break-after:avoid}
 p{white-space:pre-wrap;margin:0 0 ${compact?'2':'5'}px;orphans:2;widows:2}
 .space{height:${compact?'2':'4'}px}`;
 win.document.write('<!doctype html><html lang="az"><head><meta charset="utf-8"><title>CVMatch AI CV</title><style>'+css+'</style></head><body>'+block+'</body></html>');
 win.document.close();win.focus();setTimeout(()=>win.print(),350);
}
