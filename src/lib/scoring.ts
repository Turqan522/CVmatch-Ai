import {SKILLS,type SkillEntry} from '../data/skills';

export type RequirementPriority='core'|'preferred';
export type ScoreResult={
 score:number;keywordCoverage:number;matched:string[];missing:string[];required:string[];owned:string[];
 components:{skills:number;experience:number;education:number;certifications:number};
 suggestions:string[];evidence:Record<string,string>;priorities:Record<string,RequirementPriority>;
 uncertain:string[];coreCoverage:number|null;preferredCoverage:number|null;confidence:'limited'|'normal';
};
export function normalizeText(value:string):string{
 return value.normalize('NFKC').toLocaleLowerCase('en-US').replace(/\u0307/g,'').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
}
function matches(text:string,alias:string):boolean{
 const a=normalizeText(alias).replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
 return new RegExp(`(^|[^\\p{L}\\p{N}+#])${a}(?=$|[^\\p{L}\\p{N}+#])`,'iu').test(normalizeText(text));
}
const rawSkills=(text:string,entries:SkillEntry[]=SKILLS)=>entries.filter(item=>item.aliases.some(alias=>matches(text,alias))).map(item=>item.name);
const clauses=(text:string)=>text.split(/\r?\n|;|[.!?]\s+/u).map(x=>x.trim()).filter(Boolean);
const uncertainSignal=/(?:\b(?:learning|currently studying|beginner|no experience|not familiar|not proficient|without experience|limited experience|want to learn|lack experience)\b|öyrənirəm|öyrənmək istəyirəm|təcrübəm yoxdur|bilmirəm|bilik yoxdur|tanış deyiləm|başlanğıc səviyyə|öğreniyorum|deneyimim yok)/iu;
const requiredSignal=/(?:\b(?:required|requirements|must.have|mandatory|essential)\b|tələblər|mütləq|vacib|zorunlu)/iu;
const preferredSignal=/(?:\b(?:preferred|optional|bonus|nice.to.have|desirable|a plus)\b|üstünlük|arzuolunan|əlavə üstünlük|tercihen)/iu;
const ignoredSignal=/(?:\b(?:not required|no need|not necessary)\b|tələb olunmur|vacib deyil|zorunlu değil)/iu;
/** Text occurrence, not independent verification of proficiency. */
function skillEvidence(text:string,entries:SkillEntry[]=SKILLS){
 const evidence:Record<string,string>={},uncertain=new Set<string>();
 for(const clause of clauses(text)){
  for(const name of rawSkills(clause,entries)){
   if(uncertainSignal.test(clause)){uncertain.add(name);continue;}
   if(!evidence[name])evidence[name]=clause;
  }
 }
 return {evidence,uncertain:[...uncertain].filter(name=>!evidence[name])};
}
export function extractSkills(text:string,entries:SkillEntry[]=SKILLS):string[]{
 const {evidence}=skillEvidence(text,entries);return entries.filter(item=>!!evidence[item.name]).map(item=>item.name);
}
function jobRequirements(job:string){
 const priorities:Record<string,RequirementPriority>={};let priority:RequirementPriority='core';
 for(const clause of clauses(job)){
  if(ignoredSignal.test(clause))continue;
  // A single sentence can contain both required and optional headings.
  const segments=clause.split(/(?=\b(?:nice to have|preferred|optional|bonus|requirements|must have|required)\b|üstünlükdür|üstünlük:|tələblər:|arzuolunan)/iu).filter(Boolean);
  for(const segment of segments){
   if(ignoredSignal.test(segment))continue;
   if(preferredSignal.test(segment))priority='preferred';else if(requiredSignal.test(segment))priority='core';
   for(const name of rawSkills(segment)){if(!priorities[name]||priority==='core')priorities[name]=priority;}
  }
 }
 return priorities;
}
const has=(text:string,re:RegExp)=>re.test(text);
const coverage=(skills:string[],owned:string[])=>skills.length?Math.round(100*skills.filter(s=>owned.includes(s)).length/skills.length):null;
export function scoreResume(cv:string,job:string):ScoreResult{
 const priorities=jobRequirements(job),required=SKILLS.filter(s=>priorities[s.name]).map(s=>s.name);
 const {evidence,uncertain}=skillEvidence(cv);
 const owned=SKILLS.filter(s=>evidence[s.name]).map(s=>s.name);
 const matched=required.filter(s=>owned.includes(s)),missing=required.filter(s=>!owned.includes(s));
 const core=required.filter(s=>priorities[s]==='core'),preferred=required.filter(s=>priorities[s]==='preferred');
 const total=core.length*2+preferred.length;
 const score=total?Math.round(100*matched.reduce((n,s)=>n+(priorities[s]==='core'?2:1),0)/total):0;
 const keywordCoverage=coverage(required,owned)??0;
 const components={skills:keywordCoverage,
  experience:has(cv,/(?:layihə|project|portfolio|təcrübə|experience|internship)/i)?100:0,
  education:has(cv,/(?:təhsil|education|university|universitet|bachelor|bakalavr|degree)/i)?100:0,
  certifications:has(cv,/(?:sertifikat|certificat|certified|diploma|ccna|az-900)/i)?100:0};
 const suggestions:string[]=[];
 const missingCore=missing.filter(s=>priorities[s]==='core');
 if(missingCore.length)suggestions.push('Əsas tələblərdə görünməyənlər: '+missingCore.slice(0,5).join(', ')+'. Yalnız real bacarıqları əlavə edin.');
 if(uncertain.some(s=>required.includes(s)))suggestions.push('Öyrənmə mərhələsində və ya qeyri-müəyyən qeyd olunan bacarıqlar ayrıca göstərilir; təcrübə kimi hesablanmır.');
 if(matched.length)suggestions.push('Bu bacarıqları konkret layihə və nəticə ilə əsaslandırın: '+matched.slice(0,4).join(', ')+'.');
 if(!/\d+\s*(?:%|il|ay|layihə|project|users)/i.test(cv))suggestions.push('Mövcud nəticələri yalnız doğru və yoxlanıla bilən rəqəmlərlə göstərin.');
 if(required.length<3)suggestions.push('Tanınan vakansiya tələbləri azdır. Nəticə məhdud göstəricidir; tam elan mətnini əlavə edin.');
 return {score,keywordCoverage,matched,missing,required,owned,components,suggestions,evidence,priorities,uncertain,coreCoverage:coverage(core,owned),preferredCoverage:coverage(preferred,owned),confidence:required.length>=3?'normal':'limited'};
}
