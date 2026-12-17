import {Atmosphere,Landing} from './Aurora'
import {Twin,Plans} from './StudioPlus';
import {useEffect,useState,lazy,Suspense,type FormEvent} from 'react';
import {createUserWithEmailAndPassword,onAuthStateChanged,signInWithEmailAndPassword,signOut,updateProfile} from 'firebase/auth';
import {doc,getDoc,setDoc,updateDoc} from 'firebase/firestore';
const App=lazy(()=>import('./App'));
const Career=lazy(()=>import('./Career'));
const AIAssistant=lazy(()=>import('./AIAssistant'));
const Interview=lazy(()=>import('./Interview'));
const Roadmap=lazy(()=>import('./Roadmap'));
const Applications=lazy(()=>import('./Applications'));
const CoverLetter=lazy(()=>import('./CoverLetter'));
const CVVersions=lazy(()=>import('./CVVersions'));
const CareerAnalytics=lazy(()=>import('./CareerAnalytics'));
const FollowUp=lazy(()=>import('./FollowUp'));
const MultilingualCV=lazy(()=>import('./MultilingualCV'));
const CareerIntelligence=lazy(()=>import('./CareerIntelligence'));
const CareerCommandCenter=lazy(()=>import('./CareerCommandCenter'));
const CloudSync=lazy(()=>import('./CloudSync'));
const VisualCVBuilder=lazy(()=>import('./VisualCVBuilder'));
const SkillGapAnalyzer=lazy(()=>import('./SkillGapAnalyzer'));
const PortfolioGenerator=lazy(()=>import('./PortfolioGenerator'));
import WorkspaceNav from './WorkspaceNav';
import {auth,db} from './firebase';
import './account.css';
import './product-ui.css';

type User={id:string;name:string;email:string;title:string;bio:string;createdAt:string};
function savedCv(userId:string):string{try{const draft=JSON.parse(localStorage.getItem('cvmatch_draft_v1_'+userId)||'{}');return typeof draft.cv==='string'?draft.cv:'';}catch{return '';}}
function savedJob(userId:string):string{try{const draft=JSON.parse(localStorage.getItem('cvmatch_draft_v1_'+userId)||'{}');return typeof draft.job==='string'?draft.job:'';}catch{return '';}}
function readableError(error:unknown){
  const code=(error as {code?:string})?.code;
  const messages:Record<string,string>={
    'auth/email-already-in-use':'Bu e-poçt artıq qeydiyyatdan keçib.',
    'auth/invalid-email':'E-poçt ünvanı düzgün deyil.',
    'auth/weak-password':'Daha güclü şifrə seçin.',
    'auth/invalid-credential':'E-poçt və ya şifrə yanlışdır.',
    'auth/too-many-requests':'Çox sayda cəhd edildi. Bir az sonra yenidən yoxlayın.',
    'auth/network-request-failed':'İnternet bağlantısını yoxlayın.',
    'permission-denied':'Profil məlumatlarına giriş icazəsi yoxdur.'
  };
  return messages[code||'']||(error instanceof Error?error.message:'Xəta baş verdi.');
}
async function loadUser(firebaseUser:NonNullable<typeof auth.currentUser>):Promise<User>{
  const snapshot=await getDoc(doc(db,'users',firebaseUser.uid));
  const profile=snapshot.exists()?snapshot.data():{};
  return {id:firebaseUser.uid,name:String(profile.name||firebaseUser.displayName||firebaseUser.email?.split('@')[0]||'İstifadəçi'),email:firebaseUser.email||'',title:String(profile.title||''),bio:String(profile.bio||''),createdAt:String(profile.createdAt||firebaseUser.metadata.creationTime||'')};
}
export default function Account(){
  const [theme,setTheme]=useState<'dark'|'saas'>(()=>{try{return localStorage.getItem('cvmatch_theme')==='saas'?'saas':'dark';}catch{return 'dark';}});
  useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('cvmatch_theme',theme);}catch{/* storage unavailable */}},[theme]);
  const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const currentPage=()=>location.hash.slice(1)||'/';
  const [page,setPage]=useState(currentPage),[notice,setNotice]=useState('');
  const go=(path:string)=>{location.hash=path;setPage(path);setError('');setNotice('');window.scrollTo({top:0,behavior:'smooth'});};
  useEffect(()=>{
    if(currentPage().startsWith('/admin'))location.hash='/login';
    const pop=()=>{setPage(currentPage());setError('');};
    window.addEventListener('hashchange',pop);
    let active=true;
    const unsubscribe=onAuthStateChanged(auth,async firebaseUser=>{
      if(!firebaseUser){if(active){setUser(null);setReady(true);}return;}
      try{const profile=await loadUser(firebaseUser);if(active)setUser(profile);}
      catch(e){if(active)setError(readableError(e));}
      finally{if(active)setReady(true);}
    });
    return()=>{active=false;unsubscribe();window.removeEventListener('hashchange',pop);};
  },[]);
  async function submit(event:FormEvent<HTMLFormElement>,kind:string){
    event.preventDefault();setBusy(true);setError('');setNotice('');const data=Object.fromEntries(new FormData(event.currentTarget));
    try{
      if(kind==='register' && data.password!==data.confirm)throw new Error('Şifrələr uyğun gəlmir.');
      if(kind==='profile'){
        if(!auth.currentUser)throw new Error('Əvvəlcə hesabınıza daxil olun.');
        await updateDoc(doc(db,'users',auth.currentUser.uid),{name:String(data.name).trim(),title:String(data.title||'').trim(),bio:String(data.bio||'').trim(),updatedAt:new Date().toISOString()});
        setUser(await loadUser(auth.currentUser));setNotice('Profiliniz yadda saxlanıldı.');
      }else if(kind==='register'){
        const credential=await createUserWithEmailAndPassword(auth,String(data.email).trim(),String(data.password));
        const name=String(data.name).trim();
        await updateProfile(credential.user,{displayName:name});
        await setDoc(doc(db,'users',credential.user.uid),{name,email:credential.user.email,title:'',bio:'',createdAt:new Date().toISOString()});
        setUser(await loadUser(credential.user));go('/');
      }else{
        const credential=await signInWithEmailAndPassword(auth,String(data.email).trim(),String(data.password));
        setUser(await loadUser(credential.user));go('/');
      }
    }catch(e){setError(readableError(e));}finally{setBusy(false);}
  }
  async function logout(){setBusy(true);setError('');try{await signOut(auth);setUser(null);go('/login');}catch(e){setError(readableError(e));}finally{setBusy(false);}}
  if(!ready)return <div className="account-shell"><p role="status">Hesab yoxlanılır…</p></div>;
  const register=page==='/register';
  const demo=page==='/demo'&&!user;
  const authPage=!user||page==='/login'||page==='/register';
  return <><Atmosphere page={page} user={!!user}/><WorkspaceNav user={user} page={page} theme={theme} onNavigate={go} onToggleTheme={()=>setTheme(value=>value==='dark'?'saas':'dark')} onLogout={()=>void logout()} busy={busy}/>
    {error&&<div className="account-alert" role="alert">{error}</div>}
    <Suspense fallback={<main className="account-shell" role="status"><div className="skeleton"/>Bölmə yüklənir…</main>}>{!user&&page==='/'?<Landing/>:demo?<App key="public-demo" userId="public-demo" demo/>:authPage?<main className="account-shell auth-layout"><section className="account-intro"><h1>Bir profil. <span>Hər vakansiyaya uyğun CV.</span></h1><p>Real bacarıqlarına əsaslanan CV-ni hazırla, vakansiya tələblərini anla və müraciətə daha hazırlıqlı ol.</p><a className="btn secondary auth-demo" href="#/demo" onClick={e=>{e.preventDefault();go('/demo')}}>Qeydiyyatsız nümunəni sına <span aria-hidden="true">↗</span></a><div className="auth-visual" aria-hidden="true"><div className="auth-doc"><span className="auth-doc-head"/><span className="auth-doc-sub"/><i/><i/><b/><i/><i/><i/><b/><i/><i/></div><div className="auth-match"><strong>CV və vakansiya</strong><span>✓ Bacarıq uyğunluğu</span><span>✓ Faktlara əsaslanan məzmun</span><span>✓ Yığcam CV</span></div></div></section><section className="work-card account-form"><h2>{register?'Hesab yarat':'Hesabına daxil ol'}</h2><p className="account-muted">{register?'Başlamaq üçün məlumatlarınızı daxil edin.':'E-poçt və şifrənizlə davam edin.'}</p><form key={page} onSubmit={e=>void submit(e,register?'register':'login')}>
      {register&&<label>Ad və soyad<input name="name" autoComplete="name" minLength={2} maxLength={100} required/></label>}
      <label>E-poçt<input name="email" type="email" autoComplete="username" maxLength={254} required/></label>
      <label>Şifrə<input name="password" type="password" autoComplete={register?'new-password':'current-password'} minLength={register?10:undefined} maxLength={128} required/></label>
      {register&&<><small>Ən azı 10 simvol istifadə edin.</small><label>Şifrəni təkrarla<input name="confirm" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></label></>}
      <button className="btn primary" disabled={busy}>{busy?'Gözləyin…':register?'Hesabımı yarat':'Daxil ol'}</button>
    </form><button className="text-button" onClick={()=>go(register?'/login':'/register')}>{register?'Hesabınız var? Daxil olun':'Hesabınız yoxdur? Qeydiyyatdan keçin'}</button></section></main>:page==='/profile'?<main className="account-shell"><section className="work-card account-form profile-form"><span className="eyebrow">ŞƏXSİ HESAB</span><h1>Profilim</h1><p className="account-muted">{user.email} · İstifadəçi</p>{notice&&<p role="status" className="info-box success">{notice}</p>}<form onSubmit={e=>void submit(e,'profile')}><label>Ad və soyad<input name="name" defaultValue={user.name} minLength={2} maxLength={100} autoComplete="name" required/></label><label>İxtisas / peşə<input name="title" defaultValue={user.title} maxLength={120} placeholder="Məsələn, Frontend developer"/></label><label>Haqqımda<textarea name="bio" defaultValue={user.bio} maxLength={2000} rows={5} placeholder="Təcrübə və karyera hədəfləriniz"/></label><button disabled={busy} className="btn primary">{busy?'Saxlanılır…':'Dəyişiklikləri saxla'}</button></form></section><CloudSync userId={user.id}/></main>:page==='/twin'?<Twin cv={savedCv(user.id)}/>:page==='/plans'?<Plans uid={user.id}/>:page==='/builder'?<VisualCVBuilder key={user.id} userId={user.id}/>:page==='/skillgap'?<SkillGapAnalyzer key={user.id} userId={user.id}/>:page==='/portfolio'?<PortfolioGenerator key={user.id} userId={user.id} name={user.name}/>:page==='/dashboard'?<CareerCommandCenter key={user.id} userId={user.id} name={user.name}/>:page==='/quality'?<CareerIntelligence key={user.id} userId={user.id} mode="quality"/>:page==='/match'?<CareerIntelligence key={user.id} userId={user.id} mode="match"/>:page.startsWith('/applications')?<Applications key={`${user.id}-${page}`} userId={user.id} mode={page==='/dashboard'?'dashboard':'tracker'}/>:page==='/followup'?<FollowUp key={user.id} userId={user.id} name={user.name}/>:page==='/multilingual'?<MultilingualCV key={user.id} userId={user.id}/>:page==='/versions'?<CVVersions key={user.id} userId={user.id}/>:page==='/analytics'?<CareerAnalytics key={user.id} userId={user.id}/>:page==='/letter'?<CoverLetter key={user.id} userId={user.id} name={user.name} cv={savedCv(user.id)} job={savedJob(user.id)}/>:page==='/roadmap'?<Roadmap key={user.id} userId={user.id} cv={savedCv(user.id)}/>:page==='/interview'?<main className="app-shell interview-page"><div className="interview-page-heading"><span className="eyebrow">CVMatch AI · KARYERA MƏRKƏZİ</span><h1>HR müsahibəsinə hazırlaşın</h1><p>CV və vakansiya məlumatlarınıza əsaslanan suallarla özünüzü yoxlayın.</p></div><Interview cv={savedCv(user.id)} job={savedJob(user.id)} userId={user.id}/></main>:page==='/ai'?<AIAssistant key={user.id} userId={user.id}/>:page==='/profiles'||page==='/jobs'?<main className="app-shell career-page"><Career key={`${user.id}-${page}`} userId={user.id} cv={savedCv(user.id)} mode={page==='/jobs'?'jobs':'profiles'}/></main>:<App key={user.id+page} userId={user.id}/>}</Suspense></>;
}
