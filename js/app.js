{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Karusel ---------- */
const track=$('#track'),dots=$$('.dot'),slides=$$('.slide'),pause=$('#pause');
let cur=0,auto=!calm,hold=false;
const go=i=>track.scrollTo({left:((i+2)%2)*track.clientWidth,behavior:calm?'auto':'smooth'});
const stop=()=>{auto=false;pause.hidden=true};
const mark=()=>{cur=Math.round(track.scrollLeft/track.clientWidth);dots.forEach((d,i)=>i===cur?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));slides.forEach((s,i)=>s.inert=i!==cur)};
track.addEventListener('scroll',mark,{passive:true});
$('#prev').onclick=()=>{stop();go(cur-1)};$('#next').onclick=()=>{stop();go(cur+1)};
dots.forEach((d,i)=>d.onclick=()=>{stop();go(i)});pause.onclick=stop;
track.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();stop();go(cur+d)}});
track.addEventListener('pointerdown',stop);track.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY))stop()},{passive:true});
const hero=$('.hero');
for(const[a,b]of[['pointerenter',1],['pointerleave',0],['focusin',1],['focusout',0]])hero.addEventListener(a,()=>hold=!!b);
setInterval(()=>{if(auto&&!hold&&!document.hidden&&scrollY<hero.offsetHeight/2)go(cur+1)},7000);
if(calm)pause.hidden=true;mark();

/* ---------- Ta’lim yöli ---------- */
const inner=`<div class="in"><svg class="net" viewBox="0 0 425 340"><path d="M255 170H290M290 65V255M290 65H312M290 160H312M290 255H312"/></svg>
<div class="node n1"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>Server</div>
<div class="node n2"><svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>Baza</div>
<div class="node n3"><svg viewBox="0 0 24 24"><circle cx="8" cy="15" r="5"/><path d="M12 11l8-8M16 7l3 3"/></svg>Token</div>
<div class="app"><div class="tab"><i></i><i></i><i></i></div><strong>Issiq non uyingizgaça</strong><div class="fig"></div><em>Buyurtma beriş</em>
<svg class="non" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#D98A2B"/><circle cx="50" cy="50" r="43" fill="#F0B252"/><circle cx="50" cy="50" r="27" fill="#E09A3A"/><g fill="#A9611A">${[0,60,120,180,240,300].map(a=>`<circle cx="50" cy="35" r="2.4" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="3"/></g><g fill="none" stroke="#C97C22" stroke-width="2.5" stroke-linecap="round">${[...Array(12)].map((_,i)=>`<path d="M50 11v8" transform="rotate(${i*30} 50 50)"/>`).join('')}</g></svg></div>
<div class="chat"><span>Qaysi non issiq?</span><span>AI: Patir hozir tandirdan çiqdi</span></div>
<div class="live">Işga tuşdi</div>
<svg class="cert" viewBox="0 0 200 140"><rect width="200" height="140" rx="10" fill="#fff"/><rect x="8" y="8" width="184" height="124" rx="6" fill="none" stroke="#071250" stroke-width="2"/><text x="100" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#071250">Sertifikat</text><rect x="45" y="62" width="110" height="8" rx="4" fill="#CFE0F5"/><rect x="24" y="106" width="50" height="6" rx="3" fill="#CFE0F5"/><circle cx="152" cy="102" r="17" fill="#FFB000"/><path d="M144 102l6 6 10-11" fill="none" stroke="#071250" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
const win=$('#win'),steps=$$('#steps li'),ol=$('#steps');win.innerHTML=inner;
steps.forEach((li,i)=>{const w=document.createElement('div');w.className='win';w.dataset.s=calm?i+1:Math.max(1,i);w.setAttribute('aria-hidden','true');w.innerHTML=inner;li.append(w);
 if(!calm)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(()=>w.dataset.s=i+1,350)}},{threshold:.55}).observe(w)});
const walk=()=>{const mid=innerHeight*.6;let k=0;steps.forEach((li,i)=>{const r=li.getBoundingClientRect();if(r.top+(innerWidth>820?r.height*.25:0)<mid)k=i});
 steps.forEach((li,i)=>li.classList.toggle('on',i<=k));win.dataset.s=k+1;ol.style.setProperty('--p',k/3)};

/* ---------- Pastki panel ---------- */
const dock=$('#dock');
const place=()=>{const f=$('#trial').getBoundingClientRect().top;dock.classList.toggle('show',scrollY>hero.offsetHeight*.8&&f>innerHeight*.7)};
let tick=0;const onScroll=()=>{if(!tick){tick=1;requestAnimationFrame(()=>{tick=0;walk();place()})}};
addEventListener('scroll',onScroll,{passive:true});
/* ölçam özgarganda slayd yana joyiga tuşsin */
addEventListener('resize',()=>{track.scrollLeft=cur*track.clientWidth;onScroll()});
walk();place();

/* ---------- Kurslar röyxati ---------- */
const shut=c=>{c.classList.remove('open');c.querySelector('.ctab').setAttribute('aria-expanded','false');c.querySelector('.cbody').style.maxHeight=null};
const show=c=>{c.classList.add('open');c.querySelector('.ctab').setAttribute('aria-expanded','true');const b=c.querySelector('.cbody');b.style.maxHeight=b.scrollHeight+'px'};
$$('.ctab').forEach(t=>t.onclick=()=>{const c=t.closest('.course'),open=c.classList.contains('open');
 $$('.course.open').forEach(o=>{if(o!==c)shut(o)});open?shut(c):show(c)});
if(innerWidth>820)show($('.course'));
addEventListener('resize',()=>$$('.course.open .cbody').forEach(b=>b.style.maxHeight=b.scrollHeight+'px'));

/* ---------- Kursni oldindan tanlaş ---------- */
const sel=$('#trialCourse');
$$('a[href="#trial"][data-course]').forEach(a=>a.addEventListener('click',()=>{
 const v=a.dataset.course;if([...sel.options].some(o=>o.value===v))sel.value=v}));

/* ---------- Forma ---------- */
const form=$('#trialForm'),okBox=$('#trialSuccess'),msg=$('#trialFormMsg'),send=$('#trialSubmitBtn'),lab=send.querySelector('.btn-label');
const F={name:[$('#trialName'),$('#trialNameErr')],phone:[$('#trialPhone'),$('#trialPhoneErr')],course:[sel,$('#trialCourseErr')]};
const PHONE=/^\+?[0-9\s\-()]{9,17}$/;
const err=(k,t)=>{const[i,e]=F[k];e.textContent=t||'';t?i.setAttribute('aria-invalid','true'):i.removeAttribute('aria-invalid')};
for(const k in F)for(const ev of['input','change'])F[k][0].addEventListener(ev,()=>err(k,''));
form.addEventListener('submit',e=>{e.preventDefault();
 const hp=$('#trialWebsite');if(hp.value)return;
 const name=F.name[0].value.trim(),phone=F.phone[0].value.trim(),course=sel.value;
 for(const k in F)err(k,'');msg.textContent='';msg.classList.remove('is-error');
 if(name.length<2)return err('name','Iltimos, ismingizni töliq kiriting.'),F.name[0].focus();
 if(!PHONE.test(phone))return err('phone','Telefon raqamni töğri formatda kiriting.'),F.phone[0].focus();
 if(!course)return err('course','Iltimos, kursni tanlang.'),sel.focus();
 send.disabled=true;lab.textContent='Yuborilmoqda...';
 fetch('/api/send-application',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({name,phone,course,website:hp.value})})
  .then(r=>{if(!r.ok)throw 0;return r.json()})
  .then(d=>{if(!d||!d.ok)throw 0;form.hidden=true;okBox.hidden=false;okBox.tabIndex=-1;okBox.focus()})
  .catch(()=>{msg.textContent='Xatolik yuz berdi. Iltimos qayta urinib köring yoki qönğiroq qiling: +998 94 045 07 60';
   msg.classList.add('is-error');send.disabled=false;lab.textContent='Bepul darsga yoziliş'})});

/* ---------- Qor ---------- */
const MONTHS=[11,0,1]; // dekabr, yanvar, fevral
if(MONTHS.includes(new Date().getMonth())){
 const c=$('#snow'),x=c.getContext('2d');let W=0,H=0,D=1,fl=[],last=0,raf=0,mode='';
 const sprite=(col,star)=>{const s=document.createElement('canvas');s.width=s.height=96;const g=s.getContext('2d');g.translate(48,48);
  if(star){g.strokeStyle=col;g.lineWidth=5;g.lineCap='round';for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-42);g.moveTo(0,-20);g.lineTo(-11,-31);g.moveTo(0,-20);g.lineTo(11,-31);g.stroke()}}
  else{const r=g.createRadialGradient(0,0,6,0,0,44);r.addColorStop(0,col);r.addColorStop(.55,col);r.addColorStop(1,col+'00');g.fillStyle=r;g.fillRect(-48,-48,96,96)}return s};
 /* w — keng ekranda hero ustida, b — oq fon ustida, m — telefon uçun küçliroq kök */
 const set={w:[sprite('#ffffff',0),sprite('#ffffff',1)],b:[sprite('#A6CBF5',0),sprite('#86B6EE',1)],m:[sprite('#7FB2EC',0),sprite('#5B9BE0',1)]};
 /* reduced-motion: qor öçmaydi, faqat kam sonli, mayda, juda sekin va tebranmasdan tuşadi */
 const conf=()=>{const m=W<820;
  return calm?{k:'calm',n:14,r:[6,8,11],v:[8,11,14],o:[.7,.78,.85],sway:0,spin:0}
             :{k:m?'mob':'wide',n:m?30:70,r:m?[9,14,22]:[5,8,24],v:[22,38,58],o:[.8,.88,.95],sway:1,spin:1}};
 const build=()=>{const q=conf();mode=q.k;
  fl=Array.from({length:q.n},(_,i)=>{const z=i%3;return{x:Math.random()*W,y:Math.random()*H,z,
   r:q.r[z]*(.8+Math.random()*.5),v:q.v[z]*(.8+Math.random()*.4),o:q.o[z],
   a:q.spin?Math.random()*6:0,w:q.spin?(Math.random()-.5)*.8:0,s:q.sway?1:0,p:Math.random()*6}})};
 /* ölçamni canvasning özidan olamiz: telefonda brauzer paneli yaşiringanda ham töğri çiqadi */
 const measure=()=>{const b=c.getBoundingClientRect();
  const w=Math.round(b.width)||innerWidth||document.documentElement.clientWidth||320;
  const h=Math.round(b.height)||innerHeight||document.documentElement.clientHeight||480;
  D=Math.min(devicePixelRatio||1,2);
  if(w===W&&h===H)return false;
  W=w;H=h;c.width=Math.max(1,Math.round(W*D));c.height=Math.max(1,Math.round(H*D));return true};
 const fit=()=>{measure();if(mode!==conf().k||!fl.length)build();else for(const f of fl){if(f.x>W)f.x=Math.random()*W;if(f.y>H+30)f.y=Math.random()*H}};
 const draw=t=>{raf=0;const d=Math.min((t-last)/1e3,.05);last=t;
  x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
  const edge=hero.getBoundingClientRect().bottom-40,narrow=W<820;
  for(const f of fl){f.y+=f.v*d;f.a+=f.w*d;const X=f.s?f.x+Math.sin(t/1700+f.p)*(8+f.z*9):f.x;
   if(f.y>H+30){f.y=-30;f.x=Math.random()*W}
   x.save();x.globalAlpha=f.o;x.translate(X,f.y);if(f.a)x.rotate(f.a);
   x.drawImage((narrow?set.m:f.y<edge?set.w:set.b)[+(f.z===2)],-f.r/2,-f.r/2,f.r,f.r);x.restore()}
  if(!document.hidden)raf=requestAnimationFrame(draw)};
 const run=()=>{if(raf)return;last=performance.now();raf=requestAnimationFrame(draw)};
 const start=()=>{fit();run()};
 let rt=0;const onResize=()=>{clearTimeout(rt);rt=setTimeout(()=>{fit();run()},120);fit()};
 addEventListener('resize',onResize);addEventListener('orientationchange',onResize);
 if(window.visualViewport)visualViewport.addEventListener('resize',onResize);
 addEventListener('pageshow',()=>{fit();run()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else run()});
 document.readyState==='complete'?start():addEventListener('load',start,{once:true});
}

/* ---------- Meta Pixel (sahifa yuklangandan keyin) ---------- */
const pixel=()=>{
 !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;
  s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
 fbq('init','1730163984773987');fbq('track','PageView')};
document.readyState==='complete'?pixel():addEventListener('load',pixel,{once:true});
}
