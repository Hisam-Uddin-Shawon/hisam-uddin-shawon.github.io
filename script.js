{
const cv=document.getElementById('breath'),sr=4000,dur=3,N=sr*dur,x=new Float32Array(N);
let seed=7,ms=25;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647*2-1;
let lp=0;
for(let n=0;n<N;n++){const t=n/sr,inh=t<1.3?Math.sin(Math.PI*t/1.3)**2:0,exh=t>1.45?Math.sin(Math.PI*(t-1.45)/1.55)**2*.7:0;
 lp=.72*lp+.28*rnd();x[n]=lp*(inh+exh)*.9;
 if(t>1.75&&t<2.65){const e=Math.sin(Math.PI*(t-1.75)/.9);x[n]+=.22*e*Math.sin(2*Math.PI*420*t)+.09*e*Math.sin(2*Math.PI*840*t)}}
// crackles: very short decaying clicks
for(const c of [.42,.53,.61,.72,.83,.9])for(let k=0;k<50;k++)x[Math.round(c*sr)+k]+=.95*Math.exp(-k/11)*Math.sin(k*.95);
const B=26,mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(10**(m/2595)-1),cache={};
function spec(ms){if(cache[ms])return cache[ms];const L=sr*ms/1000,C=N/L,o=[];
 for(let c=0;c<C;c++)for(let b=0;b<B;b++){const f=hz(mel(60)+(mel(1900)-mel(60))*b/(B-1)),w=2*Math.PI*f/sr;let re=0,im=0;
  for(let k=0;k<L;k++){const h=.5-.5*Math.cos(2*Math.PI*k/L),v=x[c*L+k]*h;re+=v*Math.cos(w*k);im+=v*Math.sin(w*k)}
  o.push(Math.log10((re*re+im*im)/(L*L)+1e-7))}
 const hi=Math.max(...o);return cache[ms]={C,o:o.map(v=>Math.max(0,Math.min(1,1+(v-hi)/3.6)))}}
const stops=[[11,24,46],[35,76,132],[86,146,204],[180,215,240],[255,255,255]];
const col=v=>{const p=v*4,i=Math.min(3,p|0),f=p-i;return'rgb('+stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*f))+')'};
function draw(){const W=cv.clientWidth,H=cv.clientHeight,d=devicePixelRatio||1;if(!W)return;cv.width=W*d;cv.height=H*d;
 const g=cv.getContext('2d');g.scale(d,d);const top=24,wh=H*.34,mid=top+wh/2,sy=top+wh+12,sh=H-sy,{C,o}=spec(ms),cw=W/C,gap=cw>5?1:.5;
 g.fillStyle='#fff';for(let p=0;p<W;p++){let a=0,b=0;const s=Math.floor(p/W*N),e=Math.floor((p+1)/W*N);for(let n=s;n<=e&&n<N;n++){a=Math.min(a,x[n]);b=Math.max(b,x[n])}g.fillRect(p,mid-b*wh/2,1,Math.max(1,(b-a)*wh/2))}
 g.fillStyle='#ffffff30';for(let c=1;c<C;c++)g.fillRect(c*cw,top,.7,wh);
 for(let c=0;c<C;c++)for(let b=0;b<B;b++){g.fillStyle=col(o[c*B+b]);g.fillRect(c*cw,sy+sh*(1-(b+1)/B),cw-gap,sh/B-.6)}
 g.fillStyle='#fff';g.font='16px "STIX Two Text","Times New Roman",serif';g.textAlign='center';g.fillText('Crackles',W*.66/3,15);g.fillText('Wheeze',W*2.2/3,15)}
for(const v of [25,125])document.getElementById('p'+v).onclick=()=>{ms=v;for(const u of [25,125])document.getElementById('p'+u).setAttribute('aria-pressed',u===v);draw()};
// CV: read in a dialog; on claude.ai the file is saved through the viewer, elsewhere the link works by itself
const box=document.getElementById('cvbox'),dl=document.getElementById('cvdl'),msg=document.getElementById('cvmsg');
for(const e of document.querySelectorAll('#cvview,[data-cv]'))e.onclick=()=>box.showModal();
document.getElementById('cvclose').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};
if(window.claude?.use){let api=null;const file=fetch('Hisam_Uddin_CV.pdf').then(r=>r.ok?r.blob():null).catch(()=>null);claude.use('downloads').then(d=>api=d);
 dl.onclick=async e=>{e.preventDefault();const data=await file;if(!api||!data){msg.textContent='Download is not available in this view. You can read the CV here.';return}
  try{await api.save({filename:'Hisam_Uddin_CV.pdf',data});msg.textContent=''}catch{msg.textContent='The download was cancelled.'}}}
const ro=new ResizeObserver(draw);ro.observe(cv);document.fonts?.ready.then(draw);
// mark the section being read in the top bar
const io=new IntersectionObserver(es=>{for(const e of es){const a=document.querySelector('nav a[href="#'+e.target.id+'"]');if(a)e.isIntersecting?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')}},{rootMargin:'-30% 0px -69% 0px'});
document.querySelectorAll('section[id],header[id],footer[id]').forEach(e=>io.observe(e));
}
