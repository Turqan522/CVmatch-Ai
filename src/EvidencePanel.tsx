import {CheckCircle2,AlertCircle,BookOpen,ChevronDown,FileCheck2,Target} from 'lucide-react';
import type {ScoreResult} from './lib/scoring';
import {evaluateCV} from './lib/careerInsights';
export default function EvidencePanel({result,cv}:{result:ScoreResult;cv:string}){
 const quality=evaluateCV(cv);
 const ordered=[...result.required].sort((a,b)=>Number(result.priorities[a]==='preferred')-Number(result.priorities[b]==='preferred')||Number(result.missing.includes(b))-Number(result.missing.includes(a)));
 return <section className="evidence-panel" aria-label="Tələblər və CV sübutları">
  <div className="evidence-metrics">
   <div><Target size={17}/><span>Əsas tələblər</span><strong>{result.coreCoverage===null?'—':result.coreCoverage+'%'}</strong></div>
   <div><BookOpen size={17}/><span>Üstünlük verilən</span><strong>{result.preferredCoverage===null?'—':result.preferredCoverage+'%'}</strong></div>
   <div><FileCheck2 size={17}/><span>CV keyfiyyəti</span><strong>{quality.score}<small>/100</small></strong></div>
  </div>
  <h3>Vakansiya tələbləri və CV-dəki mənbələr</h3>
  {ordered.length? <div className="evidence-list">{ordered.map(skill=>{const found=result.matched.includes(skill),uncertain=result.uncertain.includes(skill);return <details className="evidence-row" key={skill}>
   <summary><span className={'evidence-state '+(found?'e-found':uncertain?'e-uncertain':'e-missing')}>{found?<CheckCircle2 size={18}/>:uncertain?<BookOpen size={18}/>:<AlertCircle size={18}/>}</span><span><strong>{skill}</strong><small>{result.priorities[skill]==='preferred'?'Üstünlük':'Əsas tələb'} · {found?'CV-də qeyd edilib':uncertain?'Öyrənmə / qeyri-müəyyən':'CV-də görünmür'}</small></span><ChevronDown size={15}/></summary>
   <div className="evidence-detail">{found?<><span>CV-dəki mətn</span><blockquote>{result.evidence[skill]}</blockquote><small>Mətn uyğunluğu bacarığın müstəqil təsdiqi deyil.</small></>:uncertain?'Bacarıq haqqında qeyd var, lakin hazır təcrübə kimi qiymətləndirilməyib.':'Əgər bu bacarığı həqiqətən bilirsinizsə, konkret nümunə ilə CV-yə əlavə edin. Əks halda inkişaf planına daxil edin.'}</div>
  </details>})}</div>:<p className="ci-hint">Tanınan tələb tapılmadı. Daha konkret vakansiya mətni daxil edin.</p>}
  <h3>CV-də ilk düzəlişlər</h3><div className="evidence-checks">{quality.findings.filter(f=>!f.passed).slice(0,3).map(f=><div key={f.id}><strong>{f.label}</strong><p>{f.detail}</p></div>)}{quality.findings.every(f=>f.passed)&&<p className="ci-hint">Əsas məzmun yoxlamaları tamamlanıb.</p>}</div>
 </section>
}
