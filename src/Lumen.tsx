import {useEffect,useRef,type CSSProperties} from 'react'
import {Sparkles,Orbit,ScanLine,FileCheck2,Globe2,Layers,ChartNoAxesCombined,Route,Mail,Languages,FolderOpen,Target,UserRound,Code2,Send,Compass,BriefcaseBusiness,PenLine,ShieldCheck,AudioLines} from 'lucide-react'
import './lumen.css'
const motifs={
 overview:[Orbit,163,'orbit'],cv:[FileCheck2,168,'scan'],jobs:[BriefcaseBusiness,204,'radar'],match:[Target,188,'radar'],builder:[PenLine,173,'scan'],quality:[ScanLine,156,'scan'],versions:[Layers,209,'scan'],stats:[ChartNoAxesCombined,194,'chart'],tracker:[Layers,219,'chart'],profiles:[Code2,261,'stars'],skills:[Target,255,'stars'],plan:[Route,270,'stars'],galaxy:[Compass,268,'orbit'],ai:[Sparkles,249,'wave'],letter:[Mail,192,'wave'],follow:[Send,207,'wave'],languages:[Languages,174,'globe'],portfolio:[FolderOpen,282,'orbit'],account:[UserRound,179,'orbit'],welcome:[Globe2,166,'globe'],login:[ShieldCheck,167,'orbit'],voice:[AudioLines,258,'wave'],pricing:[Sparkles,183,'orbit']
} as const
export default function Lumen({kind}:{kind:keyof typeof motifs}){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [Glyph,h,mode]=motifs[kind]
 useEffect(()=>{
  const node=canvas.current!,c=node.getContext('2d')
  if(!c)return
  const ctx=c,tau=Math.PI*2,motion=matchMedia('(prefers-reduced-motion: reduce)'),light=()=>document.documentElement.dataset.theme==='saas'
  let frame=0,last=-100,visible=true,dx=0,dy=0
  const host=node.parentElement!.parentElement!
  function pointer(e:PointerEvent){const box=node.getBoundingClientRect();dx=Math.max(-1,Math.min(1,(e.clientX-box.left)/box.width*2-1));dy=Math.max(-1,Math.min(1,(e.clientY-box.top)/box.height*2-1))}
  function reset(){dx=dy=0}
  const color=(a:number,shift=0,l=68)=>'hsla('+(h+shift)+',96%,'+l+'%,'+a+')'
  function dot(x:number,y:number,r:number,a:number,s=0){
   ctx.fillStyle=color(a,s,88);ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
   if(r>1.4){const g=ctx.createRadialGradient(x,y,0,x,y,r*5);g.addColorStop(0,color(a*.7,s));g.addColorStop(1,color(0,s));ctx.fillStyle=g;ctx.fillRect(x-r*5,y-r*5,r*10,r*10)}
  }
  function line(points:number[][],a=.55,s=0,w=1){
   ctx.strokeStyle=color(a,s);ctx.lineWidth=w;ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.stroke()
  }
  function draw(time:number){
   const t=motion.matches?1.4:time/1000
   ctx.setTransform(1.4,0,0,1.4,280,140);ctx.clearRect(-200,-100,400,200)
   ctx.globalCompositeOperation='source-over'
   const g=ctx.createRadialGradient(0,0,10,0,0,166)
   g.addColorStop(0,color(.45));g.addColorStop(.48,color(.14,24));g.addColorStop(1,color(0,24))
   ctx.fillStyle=g;ctx.fillRect(-200,-100,400,200)
   ctx.globalCompositeOperation=light()?'source-over':'lighter'
   if(!motion.matches)ctx.translate(dx*5,dy*4)
   for(let i=1;i<=76;i++){
    const x=Math.sin(i*430)*177,y=Math.cos(i*277)*83
    dot(x,y+.9*Math.sin(t+i),.35+(i%6)*.13,.32+.25*Math.cos(i+t),i%45)
   }
   if(mode==='orbit'||mode==='globe'){
    for(let j=0;j<5;j++){
     ctx.save();ctx.rotate(mode==='globe'?-.32:(j-2)*.28+.08*Math.sin(t*.5+j))
     const rx=mode==='globe'?80*Math.abs(Math.sin(j*.62+t*.35)):122-j*7,ry=mode==='globe'?78:36+j*3
     ctx.strokeStyle=color(.38,j*8);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,tau);ctx.stroke()
     const u=t*(j%2?.54:-.44)+j*1.3
     dot(rx*Math.cos(u),ry*Math.sin(u),2+j*.42,.95,j*8);ctx.restore()
    }
   }else if(mode==='radar'){
    for(let r=46;r<=92;r+=15){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.strokeStyle=color(.34);ctx.stroke()}
    for(let i=0;i<60;i++){const u=i*tau/60;line([[94*Math.cos(u),94*Math.sin(u)],[98*Math.cos(u),98*Math.sin(u)]],.48)}
    const a=t*.9
    for(let j=0;j<65;j++){const u=a-j*.014;line([[0,0],[92*Math.cos(u),92*Math.sin(u)]],j?.22*(1-j/65):1)}
    for(let j=0;j<7;j++)dot((65+j%3*10)*Math.sin(j*5),68*Math.cos(j*5),2.7,.62+.35*Math.cos(a+j*5-1.57),-28)
   }else if(mode==='scan'){
    for(const side of [-1,1]){
     ctx.save();ctx.translate(side*70,1);ctx.rotate(side*.21)
     ctx.fillStyle=color(.1,22);ctx.strokeStyle=color(.58);ctx.beginPath();ctx.roundRect(-39,-54,78,108,10);ctx.fill();ctx.stroke()
     for(let j=0;j<7;j++)line([[-27,j*12-36],[j%3?26:8,j*12-36]],j===0?.88:.35,12,j===0?5:2)
     ctx.restore()
    }
    const y=55*Math.sin(t*1.3)
    for(let j=0;j<14;j++)line([[-133,y+j],[133,y+j]],j?.12*(1-j/14):.9,0,j?1:1.6)
    dot(133,y,2.2,1);dot(-133,y,2.2,1)
   }else if(mode==='stars'){
    const points=[[-152,27],[-113,-37],[-98,52],[-62,-65],[-60,8],[0,0],[66,39],[79,-44],[125,16],[158,-49],[136,65]].map(([x,y],i)=>[x,y+6*Math.sin(i+t*.63)])
    for(const [i,j] of [[0,1],[0,2],[1,3],[1,4],[2,4],[3,4],[3,5],[4,5],[5,6],[5,7],[6,7],[6,10],[6,8],[7,9],[7,8],[8,9],[8,10]])line([points[i],points[j]],.44,16)
    points.forEach(([x,y],i)=>dot(x,y,3+Math.sin(t+i),1,i%2?30:-38))
   }else if(mode==='chart'){
    for(let i=0;i<29;i++){const x=i*10-140,y=25*Math.sin(i*.38+t)+17*Math.cos(i*.6+t*.4)-x*.13
     line([[x,62],[x,y]],.24,20,6);line([[x,y],[x,y+8]],.8,-16,6)}
   }else{
    for(let j=0;j<19;j++)line(Array.from({length:121},(_,i)=>{const x=i*3-180;return [x,(32*Math.sin(x*.035+t*1.65+j*.13)+15*Math.cos(x*.022-t)+j-9)*Math.sin(Math.PI*i/120)]}),.24,j*2-25)
   }
  }
  function tick(now:number){if(now-last>55){last=now;draw(now)}frame=requestAnimationFrame(tick)}
  function start(){cancelAnimationFrame(frame);if(!visible||document.hidden)return;draw(performance.now());if(!motion.matches)frame=requestAnimationFrame(tick)}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});observer.observe(node)
  const theme=new MutationObserver(start);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
  host.addEventListener('pointermove',pointer);host.addEventListener('pointerleave',reset);document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);start()
  return()=>{cancelAnimationFrame(frame);observer.disconnect();theme.disconnect();motion.removeEventListener('change',start);document.removeEventListener('visibilitychange',start);host.removeEventListener('pointermove',pointer);host.removeEventListener('pointerleave',reset)}
 },[h,mode])
 return <div className={'lumen lumen-'+kind} aria-hidden="true" style={{'--hue':h} as CSSProperties}><canvas ref={canvas} width="560" height="280"/><div className="gem"><Glyph strokeWidth={1.65}/></div></div>
}
