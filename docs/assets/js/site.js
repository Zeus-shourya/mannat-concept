/* Mannat Group: one day on the highway */
(function(){
'use strict';
const H=document.documentElement,$=(s,c)=>(c||document).querySelector(s),$$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,map=(v,a,b)=>clamp((v-a)/(b-a)),ease=t=>t*t*(3-2*t),out3=t=>1-Math.pow(1-t,3);
const box=k=>{try{return window[k]}catch(e){return null}},LS=box('localStorage'),SS=box('sessionStorage');
const get=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},put=(s,k,v)=>{try{v===null?s.removeItem(k):s.setItem(k,v)}catch(e){}};
let motion=H.classList.contains('motion')&&!!window.gsap;
if(!motion){H.classList.remove('motion');H.classList.add('still')}
const coarse=matchMedia('(pointer:coarse)').matches,narrow=()=>innerWidth<=900&&innerWidth<=innerHeight;
const IMG='assets/img/';
let vw=H.clientWidth,vh=innerHeight,sy=0,lenis=null;

/* ------------------------------------------------ split headings into words / letters */
function words(el){let i=0;const go=n=>{Array.from(n.childNodes).forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.append(' ');return}const s=document.createElement('span');s.className='w';s.style.setProperty('--i',i++);s.textContent=w;f.append(s)});c.replaceWith(f)}else if(c.nodeType===1)go(c)})};go(el);el.classList.add('sp')}
function chars(el){let i=0;const t=el.textContent;el.textContent='';for(const c of t){const s=document.createElement('span');s.className='c';s.style.setProperty('--i',i++);s.textContent=c;if(c===' '){s.style.width='.27em'}el.append(s)}el.classList.add('sp')}

/* ------------------------------------------------ horn */
let ac;
function horn(){
  H.classList.remove('honk');void H.offsetWidth;H.classList.add('honk');clearTimeout(horn.t);horn.t=setTimeout(()=>H.classList.remove('honk'),1250);
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();
    const t=ac.currentTime+.02,g=ac.createGain(),bp=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),ws=ac.createWaveShaper(),cv=new Float32Array(257);
    for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.tanh(x*2.6)}ws.curve=cv;bp.type='peaking';bp.frequency.value=1150;bp.Q.value=1.1;bp.gain.value=9;hp.type='highpass';hp.frequency.value=230;g.gain.value=0;ws.connect(bp);bp.connect(hp);hp.connect(g);g.connect(ac.destination);
    const seq=[[0,.13,1],[.21,.42,1]];
    [440,554.4].forEach((f,k)=>[-5,6].forEach(d=>{const o=ac.createOscillator(),og=ac.createGain();o.type='sawtooth';o.detune.value=d+k*2;og.gain.value=.2;seq.forEach(([a,l,r])=>{o.frequency.setValueAtTime(f*r*.975,t+a);o.frequency.linearRampToValueAtTime(f*r,t+a+.035)});o.connect(og);og.connect(ws);o.start(t);o.stop(t+1.2)}));
    seq.forEach(([a,l])=>{g.gain.setValueAtTime(0,t+a);g.gain.linearRampToValueAtTime(.2,t+a+.012);g.gain.setValueAtTime(.2,t+a+l-.03);g.gain.linearRampToValueAtTime(0,t+a+l)});
  }catch(e){}
}
$$('[data-horn]').forEach(b=>b.addEventListener('click',horn));

/* ------------------------------------------------ clock, header, menu */
const stops=$$('[data-t]').map(e=>{const [a,b]=e.dataset.t.split(',').map(Number);return{e,a,b,w:e.dataset.w,id:e.id,y:0}});
const cT=$('.hud-t'),cA=$('.hud-ap'),cW=$('.hud-w'),cM=$('.mini-t'),top_=$('.top'),links=$$('.board a');
let lastT='',lastS=null,maxY=1;
function offsets(){lenis&&lenis.resize();const s=window.scrollY;stops.forEach((o,i)=>{o.top=o.e.getBoundingClientRect().top+s;o.y=i?o.top-vh*.5:0});maxY=H.scrollHeight-vh;scenes.forEach(o=>{const r=o.sec.getBoundingClientRect();o.top=r.top+s;o.h=r.height})}
function clock(y){
  let k=0;for(let i=0;i<stops.length;i++)if(y>=stops[i].y)k=i;const o=stops[k],n=stops[k+1],p=!k&&road?road.day(y,n.y,(12+1/6-o.a)/(o.b-o.a)):map(y,o.y,n?n.y:maxY),h=lerp(o.a,o.b,p),m=Math.round(h*12)*5,hh=Math.floor(m/60)%24,mm=m%60,t=((hh+11)%12+1)+':'+String(mm).padStart(2,'0'),ap=hh<12?'AM':'PM';
  if(t!==lastT){lastT=t;cT.textContent=t;cA.textContent=ap;cM.textContent=t+' '+ap}
  if(o!==lastS){lastS=o;cW.textContent=o.w;let id=o.id;if(id==='tower'||id==='menu')id='food';links.forEach(a=>a.classList.toggle('here',a.hash==='#'+id))}
}
let py=0;function header(y){if(Math.abs(y-py)<8)return;top_.classList.toggle('up',y>py&&y>vh*.6&&!top_.contains(document.activeElement));py=y}
const sheet=$('#sheet'),mb=$('.menu-btn');
function menu(o){sheet.hidden=!o;mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu';H.style.overflow=o?'hidden':'';$('main').inert=o;$('.tail').inert=o;lenis&&(o?lenis.stop():lenis.start());if(o)$('a',sheet).focus({preventScroll:true})}
mb.addEventListener('click',()=>menu(sheet.hidden));addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden){menu(false);mb.focus()}});
const jump=y=>{lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)};

/* keyboard: the header and the hero come back when focus reaches them */
top_.addEventListener('focusin',()=>top_.classList.remove('up'));$('.hero').addEventListener('focusin',()=>{if(motion&&scrollY>vh*.4)jump(0)});

/* motion switch: remembers the choice and comes back to the same place */
$('.hud-m').setAttribute('aria-pressed',String(!motion));
$('.hud-m').addEventListener('click',()=>{put(LS,'mannat-motion',motion?'off':'on');put(SS,'mannat-at',lastS?lastS.id:'');const u=new URL(location.href);u.searchParams.delete('motion');u.hash='';history.replaceState(null,'',u);location.reload()});

/* ------------------------------------------------ shared small things that work with or without motion */
const wall=$('.wall'),mis=$$('.mi',wall),dishes=$$('.dish',wall);let cur=-1;
function dish(i){if(i===cur)return;const o=cur;cur=i;mis.forEach((m,k)=>m.classList.toggle('on',k===i));dishes.forEach((d,k)=>{d.classList.toggle('on',k===i);d.classList.toggle('was',k===o)})}
let held=0;mis.forEach((m,i)=>{const f=()=>{held=performance.now()+3500;dish(i)};m.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')f()});$('button',m).addEventListener('focus',f);$('button',m).addEventListener('click',f)});dish(0);

/* route map */
const NS='http://www.w3.org/2000/svg',svg=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
const names=JSON.parse($('#route-names').textContent),rts={},rig=$('.rig');
$$('.rt').forEach(g=>{const k=g.dataset.r,lit=$('.rt-lit',g),L=lit.getTotalLength(),fr=g.dataset.stops.split(',').map(Number),sg=$('.rt-stops',g);
  fr.forEach((f,i)=>{const p=lit.getPointAtLength(L*f),t=g.dataset.side==='t';sg.append(svg('circle',{cx:p.x,cy:p.y,r:9}));const x=svg('text',t?{x:p.x,y:p.y+(i%2?38:-24),'text-anchor':'middle'}:{x:p.x+22,y:p.y+6});x.textContent=names[k][i];sg.append(x)});
  lit.style.strokeDasharray=L;lit.style.strokeDashoffset=L;rts[k]={g,lit,L,fr,end:1}});
let rTw=null,rNow='';
function rigAt(r,f){const l=r.L*f,p=r.lit.getPointAtLength(l),q=r.lit.getPointAtLength(Math.min(l+4,r.L)),o=r.lit.getPointAtLength(Math.max(l-4,0)),dx=q.x-o.x,dy=q.y-o.y;const a=clamp(Math.atan2(dy,Math.abs(dx)+.001)*57.3,-24,24);rig.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${dx<-.2?-1:1} 1) rotate(${a.toFixed(1)})`);r.lit.style.strokeDashoffset=r.L*(1-f)}
function route(k,go){rNow=k;Object.keys(rts).forEach(j=>rts[j].g.classList.toggle('on',j===k));$$('.routes [role=tab]').forEach(b=>{const on=b.dataset.r===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1});$$('.stops').forEach(o=>o.hidden=o.dataset.r!==k);
  const r=rts[k],li=$$('.stops[data-r='+k+'] li');rTw&&rTw.kill();
  if(!motion||!go){rigAt(r,r.end);li.forEach(l=>l.classList.add('hit'));return}
  li.forEach(l=>l.classList.remove('hit'));if(narrow())li.forEach((l,i)=>setTimeout(()=>{if(rNow===k)l.classList.add('hit')},200+i*120));const s={f:0};rTw=gsap.to(s,{f:r.end,duration:1.1+r.fr.length*.42,ease:'power1.inOut',onUpdate(){rigAt(r,s.f);r.fr.forEach((f,i)=>{if(s.f>=f-.012&&li[i])li[i].classList.add('hit')})}})}
const tabs=$$('.routes [role=tab]');tabs.forEach((b,i)=>{b.addEventListener('click',()=>route(b.dataset.r,true));b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=tabs[(i+d+tabs.length)%tabs.length];n.focus();route(n.dataset.r,true)}})});
route('hills',false);

let road=null;const scenes=[],safe=f=>{try{f()}catch(e){console.error(e)}};
/* once the page is up, fetch the later pictures quietly so nothing arrives blank */
addEventListener('load',()=>{const near=e=>e.closest('.world,.thali')?1:0,q=$$('img[loading=lazy]').sort((a,b)=>near(b)-near(a));let i=0;const n=()=>{const e=q[i++];if(!e)return;e.loading='eager';(e.decode?e.decode():Promise.resolve()).catch(()=>{}).then(()=>setTimeout(n,14))};n();n();n()});

/* ================================================= still version ends here */
if(!motion){
  $('.toll').classList.add('gone');
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const w=$('.world');if(a.dataset.go==='drive'){e.preventDefault();w.scrollBy({left:innerWidth*.98})}if(!sheet.hidden)menu(false)}));
  $('.hud-a')&&$('.hud-a').remove();
  const pile=()=>{const cv=$('.pile'),im=new Image(),d=Math.min(devicePixelRatio||1,2),c=cv.getContext('2d');im.onload=()=>{const W=cv.offsetWidth,m=$('.tw-marks'),G=m.offsetTop+m.offsetHeight,n=narrow(),w=n?W*.27:Math.min(W*.115,G*.21),h=w*283/440,x=n?W*.68:W*.715;cv.width=W*d;cv.height=cv.offsetHeight*d;c.setTransform(d,0,0,d,0,0);for(let i=0,k=Math.ceil(G*(n?.45:.7)/(w*.034));i<k;i++)c.drawImage(im,x-w/2+Math.sin(i*127.1)*w*.03,G-6-i*w*.034-h*.86,w,h)};im.src=IMG+'pile-0.webp'};pile();
  const on=()=>{clock(scrollY);header(scrollY)};addEventListener('scroll',on,{passive:true});addEventListener('resize',()=>{vh=innerHeight;offsets();on();pile()});addEventListener('load',()=>{offsets();on();const id=get(SS,'mannat-at');put(SS,'mannat-at',null);if(id&&$('#'+id))$('#'+id).scrollIntoView()});offsets();on();
  return;
}

/* ================================================= motion */
history.scrollRestoration='manual';
if(!coarse&&window.Lenis){lenis=new Lenis({lerp:.105,smoothWheel:true,wheelMultiplier:1});gsap.ticker.add(t=>lenis.raf(t*1000))}
gsap.ticker.lagSmoothing(0);
const dpr=Math.min(devicePixelRatio||1,narrow()?1.6:1.5);
const fit=(c)=>{const r=c.getBoundingClientRect(),w=Math.max(2,Math.round(c.offsetWidth*dpr)),h=Math.max(2,Math.round(c.offsetHeight*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[c.offsetWidth,c.offsetHeight]};
const pic=n=>{const i=new Image();i.src=IMG+n+'.webp';return i};
let mx=0,my=0,tmx=0,tmy=0;if(!coarse)addEventListener('pointermove',e=>{tmx=e.clientX/vw*2-1;tmy=e.clientY/vh*2-1},{passive:true});

$$('.txt h2,.board-ad .hoard-top,.outro p,.wall h2,.kitchen h2,.shops h2,.resort h2,.find h2,.nx-copy h2,.tail h2 span,.hall-copy h2,.thali-copy h2').forEach(words);
$$('.year,.hero .l1,.hero .l2').forEach(chars);
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.3});
$$('.wall header,.kitchen,.shops header,.resort-copy,.find header,.tail-mid,.cards,.thali-copy,.led,.nx-copy').forEach(e=>{e.classList.add('rv');io.observe(e)});
const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('open');io2.unobserve(e.target)}}),{threshold:.42});
$$('.shop').forEach((s,i)=>{s.style.setProperty('--i',i);io2.observe(s)});

/* ---------- the drive ---------- */
safe(function(){
  const sec=$('#journey'),q=s=>$(s,sec),world=q('.world'),car=q('.car'),sus=q('.car-sus'),wh=$$('.wheel',sec),sco=q('.scooter'),sun=q('.sun'),clo=q('.clouds'),dawn=q('.sk-dawn'),gold=q('.sk-gold'),stars=q('.stars'),front=q('.front'),tint=q('.tint'),kites=q('.kites');
  const T=[{e:q('.far'),k:.09,ar:2400/260},{e:q('.field'),k:.4,ar:2400/330},{e:q('.kerb'),k:1,w:128},{e:q('.dash'),k:1.12,w:176}];
  const beats=$$('.beat',world).map(e=>({e,in:false}));let dist=1,tw=1,FP=1;
  const SP=[['mustard-a',.30,1,0],['mustard-b',.66,.78,-1],['bush',1.18,.6,-2],['mustard-a',1.62,.86,-1],['mustard-b',2.14,1.02,0]];
  [0,1].forEach(r=>SP.forEach(s=>{const i=pic(s[0]);i.alt='';i._=[s[1],s[2],s[3],r];front.append(i)}));
  const S={intro:-1.25,auto:0,av:1,vel:0,x:0,dip:0,pv:0,fx:null};
  /* How the road is paced. The car slows down at every sign so there is time to read it (3.3 words a second), less so at the name of a place,
     and pulls up at the big board. to(x): how far to scroll to bring x to the left edge; at(s): the same backwards. While the car stands at the board,
     x does not move for `wait` px of scroll. */
  const count_=s=>$$(s,world).map(e=>({e,n:Array.from(e.children).reduce((n,c)=>n+c.textContent.trim().split(/\s+/).length,0)}));
  const board=q('.board-ad'),fam=q('.fam'),signs=count_('.txt-in'),places=count_('.lab');
  const px=e=>{let x=0;for(;e&&e!==world;e=e.offsetParent)x+=e.offsetLeft;return x};
  let G=[],SL=[],halt=0,b=1,soft=1,wait=0,full=1,acc=1,ax=0,av=0;
  const to=x=>{let s=b*x;for(const g of G)s+=g.k*ease(map(x,g.a,g.z));const r=Math.max(0,Math.sqrt(soft)-Math.sqrt(Math.abs(x-halt)));return s+(x<=halt?b*r*r:wait+b*(2*soft-r*r))};
  const at=s=>{let lo=0,hi=dist;for(let i=0;i<30;i++){const m=(lo+hi)/2;to(m)<s?lo=m:hi=m}return hi};
  const pace=x=>{let v=x<G[0].A?full*.6:full;for(const g of SL)if(x<=g.Z)v=Math.min(v,x<g.A?Math.sqrt(g.v*g.v+2*acc*(g.A-x)):g.v);return x<halt-.5?Math.min(v,Math.sqrt(2*acc*(halt-x))):v};
  const o=road={sec,stage:q('.stage'),sm:.0105,pace:.42,S,
    len(){const n=narrow();dist=world.scrollWidth-vw;b=n?.86:.66;soft=vw*.22;wait=vh*.5;full=dist/(n?30000:40000);acc=full/1100;
      const zone=(s,least,ms)=>{const w=s.e.offsetWidth,c=px(s.e)+(w-vw)/2,r=(vw-w)/2-vw*.015,h=Math.max(r,vw*least),m=Math.max(r,vw*.16);return{a:c-m,z:c+m,k:vh*(n?.4:.25),A:c-h,Z:c+h,v:h*2/ms}};
      G=signs.map(s=>zone(s,.05,s.n*300));SL=G.concat(places.map(s=>zone(s,.12,n?s.n*240+100:s.n*300+200)));
      const l=px(board),r=Math.max(l+board.offsetWidth,px(fam)+fam.offsetWidth);halt=l+Math.min((r-l-vw)/2,vw*.01);return to(dist)},
    /* driving by itself: roll() moves the car on by one moment and says when it has pulled up at the board */
    start(s){ax=at(s);av=0;if(Math.abs(ax-halt)<.5)ax=halt},
    roll(dt){const goal=ax<halt-.5?halt:dist;av=Math.min(av+acc*dt,pace(ax));ax=Math.min(goal,ax+Math.max(av,.004)*dt);if(goal!==halt||halt-ax>.5)return false;ax=halt;av=0;return true},
    now:()=>to(ax),rest:()=>to(halt)+wait*.7,parked(s){const d=s-to(halt);return d>-1&&d<wait+1},
    /* after the window changes size: the same place on the road, not the same number of pixels */
    mark(s){const x=at(s);if(Math.abs(x-halt)<1)return -1;let i=beats.length-1;while(i&&beats[i].l>x)i--;return i+(x-beats[i].l)/((beats[i+1]?beats[i+1].l:dist+vw)-beats[i].l)},
    back(k){if(k<0)return o.rest();const i=Math.floor(k),n=beats[i+1]?beats[i+1].l:dist+vw;return to(Math.min(dist,lerp(beats[i].l,n,k-i)))},
    day(y,end,noon){const s=y-o.top,x=at(s);return s>=o.L?map(y,0,end):x<halt?x/halt*noon:lerp(noon,o.L/end,(x-halt)/(dist-halt))},
    measure(){tw=car.offsetWidth;S.fx=null;T.forEach(t=>{t.p=t.w||t.e.offsetHeight*t.ar;t.e.style.width=Math.ceil(vw+t.p+2)+'px'});beats.forEach(b=>{b.l=b.e.offsetLeft;b.w=b.e.offsetWidth});FP=Math.max(vw,700)*2.6;const fh=front.offsetHeight;$$('img',front).forEach(i=>{const[a,s,d,r]=i._;i.style.cssText=`position:absolute;height:${fh*s}px;width:auto;bottom:${d}svh;left:${(a+r*2.6)*FP/2.6}px`})},
    tick(p,dt){
      const x=at(clamp(p)*o.L),v=(x-S.x)/Math.max(dt,1);p=x/dist;S.x=x;S.vel+=(v-S.vel)*.12;S.dip+=(clamp((S.pv-S.vel)/Math.max(dt,1)*1500,-1,1)-S.dip)*.08;S.pv=S.vel;S.av+=((p<.0015?1:0)-S.av)*.05;S.auto+=S.av*dt*.3;const X=x+S.auto;
      world.style.transform=`translate3d(${-x.toFixed(2)}px,0,0)`;
      for(const t of T)t.e.style.transform=`translate3d(${(-((X*t.k)%t.p)).toFixed(2)}px,0,0)`;
      const end=narrow()?.72:.66,s=lerp(1,end,ease(map(x,vw*.05,vw*.95))),go=ease(map(x,halt+(dist-halt)*.4,dist));
      /* the plants at the roadside: timed so that none of them hides the car when it stops */
      if(x<vw||S.fx===null){const w=(2.9/2.6*FP-(car.offsetLeft+tw*end+vw*.05)-(halt+S.auto)*1.55)%FP;S.fx=w>FP/2?w-FP:w<-FP/2?w+FP:w}
      front.style.transform=`translate3d(${(-((X*1.55+S.fx*ease(map(x,vw,halt-vw))+FP)%FP)).toFixed(2)}px,0,0)`;
      car.style.transform=`translate3d(${(S.intro*tw+go*vw*1.12).toFixed(1)}px,0,0) scale(${s.toFixed(4)})`;
      const rot=((X+S.intro*tw+go*vw)*1.06/(.0624*tw*s))*57.2958;for(const w of wh)w.style.transform=`rotate(${rot.toFixed(1)}deg)`;
      sus.style.transform=`rotate(${clamp(-S.vel*.34-S.av*.12+S.dip,-1.5,1.5).toFixed(2)}deg)`;
      dawn.style.opacity=(1-ease(narrow()?map(p,.07,.1):map(p,.05,.088))).toFixed(3);gold.style.opacity=(1-ease(map(p,.2,.42))).toFixed(3);stars.style.opacity=(1-map(p,.01,.06)).toFixed(3);tint.style.opacity=(1-ease(narrow()?map(p,.065,.11):map(p,.045,.1))).toFixed(3);
      const u=ease(map(p,0,.34));sun.style.transform=`translate3d(${(mx*14+u*vw*.13).toFixed(1)}px,${(my*8-u*vh*.4).toFixed(1)}px,0) scale(${lerp(1,.62,u).toFixed(3)})`;
      clo.style.transform=`translate3d(${(-x*.035-S.auto*.02+mx*20).toFixed(1)}px,0,0)`;clo.style.opacity=map(p,.03,.12).toFixed(2);kites.style.opacity=map(p,.09,.14).toFixed(2);
      const lap=(a,b)=>lerp(-.6,1.15,map(p,a,b)),sx=p<.4?lap(.055,.13):p<.7?lap(.45,.53):lap(.8,.9);sco.style.transform=`translate3d(${(sx*vw).toFixed(1)}px,0,0)`;
      const L=x+vw*.9,R=x-vw*.25;for(const b of beats){const n=b.l<L&&b.l+b.w>R;if(n!==b.in){b.in=n;b.e.classList.toggle('in',n);if(n&&b.e.classList.contains('hoard'))count(b.e)}}
    }};
  function count(e){$$('b',e).forEach(b=>{b.dataset.f=b.dataset.f||b.textContent;const m=/^(\d+)(.*)$/.exec(b.dataset.f);const s={v:0};gsap.to(s,{v:+m[1],duration:+m[1]>5?1.3:.4,ease:'power2.out',onUpdate(){b.textContent=Math.round(s.v)+m[2]}})})}
  scenes.push(o);
});

/* ---------- thali ---------- */
safe(function(){
  const sec=$('#food'),pl=$('.thali-plate',sec),plate=$('.t-plate',sec),its=$$('.t-it',sec),full=$('.t-full',sec),li=$$('.thali-names li',sec),done=$('.thali-done',sec),rays=$('.rays',sec);
  const dir=[[-260,-150,-160],[60,-330,120],[-330,-160,-220],[40,-420,160],[300,-260,240],[330,60,-200],[260,330,180],[-60,400,-160],[-260,340,220],[-420,120,-240]];
  const tl=gsap.timeline({paused:true,defaults:{ease:'none'}});
  tl.fromTo(pl,{xPercent:88,rotation:300},{xPercent:0,rotation:0,duration:2,ease:'power2.out'},0);
  its.forEach((e,i)=>{const t=1.7+i*.78,d=dir[i];
    tl.fromTo(e,{xPercent:d[0],yPercent:d[1],rotation:d[2],scale:1.9},{xPercent:0,yPercent:0,rotation:0,scale:1,duration:.82,ease:'power2.in'},t);tl.fromTo(e,{opacity:0},{opacity:1,duration:.2},t);
    tl.to(pl,{scale:.972,duration:.07,ease:'power2.out'},t+.8).to(pl,{scale:1,duration:.16,ease:'power1.out'},t+.87);
    tl.fromTo(li[i],{opacity:0,yPercent:70,rotation:-4},{opacity:1,yPercent:0,rotation:0,duration:.24,ease:'power2.out'},t+.62);if(i<its.length-1)tl.to(li[i],{opacity:0,yPercent:-60,duration:.18},t+1.3)});
  const E=1.7+its.length*.78;
  tl.to(li[li.length-1],{opacity:0,yPercent:-60,duration:.2},E+.2).to(full,{opacity:1,duration:.25},E+.25).set([plate].concat(its),{opacity:0},E+.55)
    .fromTo(done,{opacity:0,scale:2.1,rotation:-14},{opacity:1,scale:1,rotation:-5,duration:.34,ease:'power3.in'},E+.4).to(pl,{rotation:64,duration:2.3,ease:'power1.inOut'},E+.6).to(pl,{scale:1.07,duration:2.3},E+.6);
  scenes.push({sec,stage:$('.stage',sec),sm:.011,pace:.28,len:()=>vh*(narrow()?3.1:3.5),lead:()=>vh*.62,tick(p,dt,t){tl.progress(clamp(p));rays.style.transform=`rotate(${(t*3).toFixed(2)}deg)`}});
});

/* ---------- parantha tower ---------- */
safe(function(){
  const sec=$('#tower'),cv=$('.pile',sec),cx=cv.getContext('2d'),day=$('.tw-sky i:nth-child(2)',sec),st=$('.tw-sky i:nth-child(3)',sec),clo=$('.tw-clouds',sec),marks=$('.tw-marks',sec),lm=$$('.lm',sec).map(e=>({e,h:+e.dataset.h,s:$('span',e)})),jet=$('.jet',sec),cnt=$('.count',sec),alt=$('.alt',sec),tc=$('.tw-c',sec),P=[0,1,2,3].map(k=>pic('pile-'+k)),N=1052178,nf=new Intl.NumberFormat('en-IN'),ni=new Intl.NumberFormat('en-IN');
  let W=1,G=1,HM=1,TB=0,last=-1;const copy=$('.tower-copy',sec),man=$('.tw-man',sec);const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
  cnt.textContent='';const cells=[];'10,52,178'.split('').forEach(c=>{const i=document.createElement('i');i.className=c===','?'c':'d';cells.push(i);cnt.append(i)});
  function num(n){const s=nf.format(n);for(let i=0;i<9;i++){const c=s[i]||'';if(cells[i].textContent!==c){cells[i].textContent=c;cells[i].className=c===','?'c':c?'d':'e'}}}
  scenes.push({sec,stage:$('.stage',sec),sm:.009,pace:.32,len:()=>vh*(narrow()?3:3.4),lead:()=>vh*.35,
    measure(){const[w,h]=fit(cv);W=w;HM=marks.offsetHeight;G=marks.offsetTop+HM;TB=copy.offsetTop+copy.offsetHeight;last=-1},
    tick(p,dt,t){p=clamp(p);const nr=narrow(),e=Math.pow(map(p,.03,.9),3.4),n=Math.max(1,Math.round(lerp(1,N,e)*(p<.03?0:1)+(p<.03?map(p,0,.03)*4:4*(1-e))));const Hm=n/100;
      if(n!==last){last=n;num(n);alt.textContent=ni.format(Math.round(Hm))}
      const reach=lerp(.12,1,out3(map(p,0,.2)))*(nr?Math.min(G*.52,G-TB-14-W*.17):G*.7),want=Math.min(n*lerp(46,30,p),reach),sc=want/Hm;/* px per metre */
      day.style.opacity=(1-ease(map(Hm,900,9800))).toFixed(3);st.style.opacity=map(Hm,5000,10000).toFixed(2);clo.style.transform=`translate3d(0,${(map(Math.log10(Hm+1),.6,4)*vh*1.15).toFixed(1)}px,0)`;clo.style.opacity=(1-map(Hm,5200,9500)).toFixed(2);
      for(const m of lm){const k=m.h*sc/HM;const k1=nr?.98:2.5,k2=nr?1.14:3.4,vis=k<k2;m.e.style.visibility=vis?'visible':'hidden';if(vis){m.e.style.transform=`scale(${k.toFixed(4)})`;m.s.style.transform=`scale(${(1/k).toFixed(3)})`;m.e.style.opacity=(1-map(k,k1,k2)).toFixed(2);m.s.style.opacity=(map(k*HM,16,60)*(1-map(k,1.25,1.5))*(m.h<1e3?1-map(Hm,7400,8600):1)).toFixed(2)}}
      const j=map(p,.8,1);jet.style.transform=`translate3d(${(-j*vw*1.5).toFixed(1)}px,${(-j*vh*.03).toFixed(1)}px,0) scaleX(-1)`;jet.style.opacity=j>0&&j<1?1:0;
      tc.style.opacity=ease(map(Hm,8600,9100)).toFixed(2);tc.style.transform=`translateY(${((1-ease(map(Hm,8600,9100)))*24).toFixed(1)}px)`;
      man.classList.toggle('up',Hm>8700);
      /* pile */
      cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,G+60);const w=(nr?lerp(W*.5,W*.27,ease(p)):lerp(Math.min(W*.25,G*.46),Math.min(W*.115,G*.21),ease(p))),x0=nr?W*.68:W*.715,ih=w*283/440,sp=Math.max(want/n,w*.034),c=Math.min(n,Math.ceil(want/sp)),roll=n>c?(n%997):0;
      for(let i=0;i<c;i++){const y=G-6-i*sp-ih*.86,id=i+roll,im=P[(id*7)%4];if(y<-ih||!im.complete)continue;const sway=Math.sin(t*1.1+i*.05)*(i/c)*(i/c)*w*.05;cx.drawImage(im,x0-w/2+(rnd(id)-.5)*w*.06+sway,y,w,ih)}
      if(p<.9&&n>3&&P[0].complete){for(let k=0;k<3;k++){const f=((t*1.5+k/3)%1),y=lerp(-ih,G-want-ih*.86,f*f);cx.save();if(nr)cx.translate(lerp(W+w*.7,x0,1-Math.pow(1-f,1.6)),lerp(G*.5,G-want-ih*.36,f*f)-Math.sin(f*3.14)*G*.05);else cx.translate(x0+(rnd(k+Math.floor(t*1.5+k/3))-.5)*w*.5*(1-f),y+ih/2);cx.rotate((1-f)*(k-1)*1.1);cx.drawImage(P[k],-w/2,-ih/2,w,ih);cx.restore()}}
    }});
});

/* ---------- wall menu, kitchen reel ---------- */
scenes.push({sec:wall,sm:.02,pace:.2,tick(p){if(performance.now()<held)return;dish(clamp(Math.floor(map(p,narrow()?.22:.34,narrow()?.8:.7)*6),0,5))}});
safe(function(){const sec=$('.kitchen'),r=$('.reel',sec);let d=0;scenes.push({sec,sm:.011,pace:.22,measure(){d=Math.max(0,r.scrollWidth-vw)},tick(p){r.style.transform=`translate3d(${(-map(p,.16,.84)*d).toFixed(1)}px,0,0)`}})});
safe(function(){const sec=$('.more'),ul=$('ul',sec),pics=$$('i img',sec);let half=1;
  scenes.push({sec,sm:.012,pace:.24,measure(){half=ul.scrollWidth/2;pics.forEach(m=>m.r=m.offsetWidth/2)},tick(p,dt,t){const X=p*vw*(narrow()?2.6:1.5)+t*46;ul.style.transform=`translate3d(${(-(X%half)).toFixed(1)}px,0,0)`;
    pics.forEach((m,i)=>{m.style.transform=`rotate(${(i%5===1||i%5===3?-X/m.r*57.3%360:Math.sin(t*1.4+i*1.9)*6).toFixed(2)}deg)`})}});
});
scenes.push({sec:$('#shops'),sm:.02,pace:.2,tick(){}});

/* ---------- pool: ripples on the water only ---------- */
safe(function(){
  const sec=$('#resort'),cv=$('.pool canvas',sec),im=$('.pool img',sec),gl=cv.getContext('webgl',{premultipliedAlpha:false,antialias:false});let ok=false,U={},drops=[],di=0,W=1,HH=1,next=0,C=[1,1,0,0];for(let i=0;i<8;i++)drops.push([0,0,-9]);
  if(gl){const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}',
    FS='precision highp float;varying vec2 v;uniform sampler2D I,M;uniform vec4 C;uniform float t;uniform vec3 D[8];void main(){vec2 u=v*C.xy+C.zw;float m=texture2D(M,u).r;if(m<.02){gl_FragColor=vec4(0.);return;}float z=clamp((u.y-.58)/.18,0.,1.);vec2 q=vec2(u.x*1.777,u.y*3.1);float f=mix(150.,64.,z);vec2 o=vec2(sin(q.y*f+t*1.7+sin(q.x*17.+t*.6)*1.7),cos(q.x*f*.33-t*1.15+q.y*22.))*.5+vec2(sin(q.y*f*.52-t*1.1+q.x*9.),sin(q.x*31.+t*.9))*.5;o*=mix(.0011,.0046,z);float g=0.;for(int i=0;i<8;i++){vec2 d=(u-D[i].xy)*vec2(1.777,3.1);float a=t-D[i].z,l=length(d);float w=sin(l*120.-a*9.)*exp(-l*9.)*exp(-a*1.05)*step(l,a*.32)*step(0.,a);o+=normalize(d+1e-5)*w*.011;g+=w;}vec4 c=texture2D(I,u+o*vec2(1.,.62));c.rgb+=max(g,0.)*.2+smoothstep(.72,1.,sin(q.x*46.+o.x*900.)*sin(q.y*88.+t*1.3+o.y*700.))*.1*z;gl_FragColor=vec4(c.rgb,m);}';
    const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);return o};const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(gl.getProgramParameter(pr,gl.LINK_STATUS)){gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);['I','M','C','t','D[0]'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
      const tex=(u,s)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x);[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)};
      const start=()=>{const m=document.createElement('canvas');m.width=960;m.height=540;const c=m.getContext('2d'),P=a=>a.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0]*960,q[1]*540));c.fillStyle='#000';c.fillRect(0,0,960,540);c.filter='blur(2.5px)';c.fillStyle='#fff';c.beginPath();P([[.285,.7],[.302,.668],[.35,.654],[.4,.636],[.45,.622],[.55,.614],[.65,.603],[.755,.597],[.77,.607],[.93,.607],[.94,.602],[1,.6],[1,.684],[.95,.7],[.85,.735],[.75,.752],[.65,.756],[.6,.75],[.5,.746],[.42,.745],[.35,.737],[.3,.722]]);c.fill();c.strokeStyle='#000';c.lineWidth=5;c.beginPath();P([[.3,.7],[.34,.684],[.4,.675],[.5,.673],[.56,.68],[.6,.697]]);c.stroke();
        tex(0,im);tex(1,m);gl.uniform1i(U.I,0);gl.uniform1i(U.M,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);ok=true;size()};
      im.loading='eager';im.complete&&im.naturalWidth?start():im.addEventListener('load',start)}}
  function size(){if(!ok)return;const[w,h]=fit(cv);W=w;HH=h;const ia=1920/1080,ba=w/h;if(ba<ia){const s=ba/ia;C=[s,1,(1-s)*.62,0]}else{const s=ia/ba;C=[1,s,0,(1-s)*.5]}gl.viewport(0,0,cv.width,cv.height)}
  const T0=performance.now(),now=()=>(performance.now()-T0)/1000,drop=(x,y)=>{drops[di++%8]=[x*C[0]+C[2],y*C[1]+C[3],now()]};
  let lp=0;sec.addEventListener('pointermove',e=>{if(performance.now()-lp<140)return;lp=performance.now();const r=cv.getBoundingClientRect();drop((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:true});sec.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();drop((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:true});
  scenes.push({sec,sm:.012,pace:.18,measure:size,tick(p){const k=1.08-map(p,0,1)*.08;im.parentNode.style.transform=`scale(${k.toFixed(4)})`;if(!ok)return;const t=now();if(t>next){next=t+1.3+Math.random()*1.4;drops[di++%8]=[.38+Math.random()*.55,.64+Math.random()*.08,t]}gl.uniform1f(U.t,t);gl.uniform4f(U.C,C[0],C[1],C[2],C[3]);gl.uniform3fv(U['D[0]'],new Float32Array(drops.flat()));gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}});
});

/* ---------- haveli ---------- */
safe(function(){
  const sec=$('#havelis'),q=s=>$(s,sec),gate=q('.gate'),gi=q('.gate img'),hall=q('.hall img'),gl=q('.gd-l'),gr=q('.gd-r'),dv=$$('.doves img',sec),copy=q('.hall-copy'),night=q('.night'),pl=q('.players'),k1=q('.kg-1'),k2=q('.kg-2'),lamps=$$('.lamps li',sec),bul=q('.bulbs'),pc=q('.petals'),px=pc.getContext('2d'),ec=q('.embers'),ex=ec.getContext('2d');
  for(let i=0;i<34;i++){const x=(i+.5)/34,b=document.createElement('i');b.style.left=x*100+'%';b.style.setProperty('--d',-(i%7)*.2+'s');b.style.setProperty('--b',['#FFE38A','#FF8FB0','#8DF0D8','#FFC24A'][i%4]);bul.append(b)}
  let W=1,HH=1,pet=[],emb=[];const COL=['#E3121F','#FFC815','#FF7A1A','#FF5C8A','#FFE08A'];
  function bulbs(){const p=$('.lights path',sec),L=p.getTotalLength(),bs=$$('i',bul);bs.forEach((b,i)=>{const pt=p.getPointAtLength(L*(i+.5)/bs.length);b.style.left=pt.x/16+'%';b.style.top=pt.y/1.8+'%'})}
  scenes.push({sec,stage:q('.stage'),sm:.011,pace:.34,len:()=>vh*(narrow()?3.8:4.3),lead:()=>vh*.25,
    measure(){const[w,h]=fit(pc);fit(ec);W=w;HH=h;bulbs();const n=narrow()?26:46;pet=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*HH,s:5+Math.random()*9,v:30+Math.random()*50,a:Math.random()*6.3,w:.6+Math.random()*2,c:COL[Math.random()*5|0]}));emb=Array.from({length:narrow()?34:70},()=>({l:Math.random(),x:Math.random(),s:Math.random()}))},
    tick(p,dt,t){p=clamp(p);
      const z=map(p,.07,.36),k=Math.pow(9,ease(z)*z);gi.style.transform=`scale(${k.toFixed(3)})`;gate.style.opacity=(1-map(k,6.4,8.6)).toFixed(3);gate.style.visibility=k>8.7?'hidden':'visible';
      const s=ease(map(p,.05,.25));gl.style.transform=`translate3d(${(-s*115).toFixed(1)}%,0,0) rotate(${(-s*18).toFixed(1)}deg)`;gr.style.transform=`translate3d(${(s*115).toFixed(1)}%,0,0) rotate(${(s*18).toFixed(1)}deg)`;
      dv[0].style.transform=`translate3d(${(-s*vw*.42).toFixed(1)}px,${(-s*vh*.55).toFixed(1)}px,0)`;dv[1].style.transform=`translate3d(${(s*vw*.6).toFixed(1)}px,${(-s*vh*.7).toFixed(1)}px,0)`;
      hall.style.transform=`scale(${lerp(1.3,1.02,ease(map(p,.1,.6))).toFixed(4)})`;const c=p>.29&&p<.56;copy.classList.toggle('in',c);copy.style.opacity=(1-map(p,.52,.57)).toFixed(2);
      const n=ease(map(p,.54,.64));night.style.opacity=n.toFixed(3);night.style.visibility=n>0?'visible':'hidden';
      const a=out3(map(p,.57,.7));k1.style.transform=`translate3d(${((a-1)*110).toFixed(1)}%,0,0)`;k2.style.transform=`translate3d(${((1-a)*110).toFixed(1)}%,0,0)`;pl.style.transform=`translate3d(0,${((1-a)*60).toFixed(1)}%,0) scale(${lerp(.7,1,a).toFixed(3)})`;
      lamps.forEach((l,i)=>l.classList.toggle('in',p>.71+i*.06));
      px.setTransform(dpr,0,0,dpr,0,0);px.clearRect(0,0,W,HH);const d=dt/1000;for(const f of pet){f.y+=f.v*d;f.a+=f.w*d;f.x+=Math.sin(f.a*1.3)*22*d;if(f.y>HH+20){f.y=-20;f.x=Math.random()*W}px.save();px.translate(f.x,f.y);px.rotate(f.a);px.scale(1,Math.abs(Math.cos(f.a*1.7))*.8+.2);px.fillStyle=f.c;px.beginPath();px.moveTo(0,-f.s);px.quadraticCurveTo(f.s*.9,-f.s*.2,0,f.s);px.quadraticCurveTo(-f.s*.9,-f.s*.2,0,-f.s);px.fill();px.restore()}
      if(n>0){ex.setTransform(dpr,0,0,dpr,0,0);ex.clearRect(0,0,W,HH);ex.globalCompositeOperation='lighter';for(const b of emb){b.l+=d*(.16+b.s*.2);if(b.l>1){b.l=0;b.x=Math.random();b.s=Math.random()}const x=W*(.5+(b.x-.5)*(.34+b.l*.75))+Math.sin(b.l*9+b.s*20)*18,yy=HH*(.93-b.l*.86),r=(1+b.s*2.4)*(1-b.l*.6);ex.fillStyle=`rgba(255,${150+b.s*80|0},50,${(1-b.l)*.9})`;ex.beginPath();ex.arc(x,yy,r,0,7);ex.fill()}ex.globalCompositeOperation='source-over'}
    }});
});

/* ---------- find ---------- */
safe(function(){const sec=$('#stops');let seen=false;scenes.push({sec,sm:.02,pace:.2,tick(p){if(!seen&&p>.36){seen=true;route('hills',true)}}})});

/* ---------- next exits ---------- */
safe(function(){
  const sec=$('#next'),g=$$('.gan',sec),n=g.length,copy=$('.nx-copy',sec),dash=$('.nx-road i',sec),wh=$('.cab-wheel',sec),dv=$('.cab-dash',sec),mir=$('.mirror',sec);let ry=0,pp=0,ze=0;
  scenes.push({sec,stage:$('.stage',sec),sm:.0085,pace:.27,len:()=>vh*(narrow()?4.2:4.6),lead:()=>vh*.3,measure(){const P=narrow()?560:760,gw=narrow()?640:680,s=Math.min(1,vw*.88/gw,vh*.39/(330+vh*.02));ze=P-P/s},tick(p,dt,t){p=clamp(p);
    const v=(p-pp)/Math.max(dt,1);pp=p;ry+=dt*.34+Math.max(-.2,v)*26000;dash.style.setProperty('--ry',(ry%580).toFixed(1)+'px');
    copy.style.opacity=(1-ease(map(p,.13,.2))).toFixed(2);mir.classList.toggle('in',p>.18);copy.style.transform=`translateY(${(-ease(map(p,.13,.2))*50).toFixed(1)}px)`;
    const step=.148,dur=.3;g.forEach((e,i)=>{const l=(p-.09-i*step)/dur,lastOne=i===n-1,q=clamp(l,0,lastOne?1:1.12),z=ze-5200*Math.pow(1-Math.min(q,1),1.7)+(q>1?(q-1)*(5200-ze):0),o=map(q,0,.12)*(lastOne?1:1-map(q,1.0,1.1));e.style.transform=`translate3d(0,${(lastOne?0:-map(q,.9,1.12)*240).toFixed(1)}px,${z.toFixed(1)}px)`;e.style.opacity=o.toFixed(3);e.style.visibility=o>0?'visible':'hidden'});
    wh.style.transform=`rotate(${(Math.sin(t*.7)*7+mx*22).toFixed(2)}deg)`;dv.style.transform=`translate3d(0,${(Math.sin(t*23)*.8).toFixed(2)}px,0)`}});
});
scenes.push({sec:$('.tail'),sm:.02,tick(){}});

/* ---------- run ---------- */
let atTop=null;
function measure(){vw=H.clientWidth;vh=innerHeight;scenes.forEach(o=>{if(o.stage){o.st=o.stage.offsetHeight;o.L=o.len();o.sec.style.height=Math.round(o.st+o.L)+'px'}});offsets();scenes.forEach(o=>o.measure&&o.measure())}
measure();
let auto=false,ay=0,vy=0;
gsap.ticker.add((t,dt)=>{dt=Math.min(dt,60);sy=auto?ay:window.scrollY;mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
  for(const o of scenes){const on=sy+vh>o.top-80&&sy<o.top+o.h+80;if(on!==o.on){o.on=on;o.sec.classList.toggle('off',!on);if(on)o.fresh=true}if(!on)continue;
    const ld=o.lead?o.lead():0,tp=o.stage?(sy-o.top+ld)/(o.L+ld):(sy+vh-o.top)/(o.h+vh);if(o.fresh){o.p=tp;o.fresh=false}else o.p+=(tp-o.p)*(1-Math.exp(-dt*o.sm));o.tick(o.p,dt,t)}
  clock(sy);header(sy);const at=sy<vh*.12;if(at!==atTop){atTop=at;H.classList.toggle('at-top',at)}});
let lw=innerWidth,lh=innerHeight,rt=0;const re=()=>{const r=road&&sy<road.top+road.L,f=r?road.mark(sy-road.top):sy/Math.max(1,maxY);measure();if(r||Math.abs(innerWidth-lw)>2)jump(ay=r?road.top+road.back(f):f*maxY);if(auto&&r)road.start(ay-road.top);lw=innerWidth;lh=innerHeight};
addEventListener('resize',()=>{if(innerWidth===lw&&Math.abs(innerHeight-lh)<170&&coarse){vh=innerHeight;return}clearTimeout(rt);rt=setTimeout(re,160)});
if(document.fonts)document.fonts.ready.then(measure);
new ResizeObserver(()=>{if(Math.abs(H.scrollHeight-vh-maxY)>4)offsets()}).observe(document.body);
addEventListener('load',measure);

/* ---------- auto-drive: press once and watch. It stops at the big board; press again to go on ---------- */
const ab=$('.hud-a');
function label(){const l=auto?'Stop driving':road&&road.parked(sy-road.top)?'Keep driving':'Drive for me';if(ab.textContent!==l)ab.textContent=l}
function drive(on){auto=on;ay=window.scrollY;vy=0;if(on&&road)road.start(ay-road.top);ab.setAttribute('aria-pressed',on);H.classList.toggle('auto',on);label()}
gsap.ticker.add((t,dt)=>{if(!auto){label();return}dt=Math.max(1,Math.min(dt,60));
  if(road&&ay<road.top+road.L-1){const y=ay,there=road.roll(dt);ay=road.top+(there?road.rest():road.now());vy=(ay-y)/dt;jump(ay);if(there){sy=ay;drive(false)}return}
  const o=scenes.find(s=>ay>=s.top-vh*.35&&ay<s.top+s.h-vh*.35);vy+=(vh*(o&&o.pace||.22)/1000-vy)*(1-Math.exp(-dt/400));ay=Math.min(ay+vy*dt,maxY);jump(ay);if(ay>=maxY-1)drive(false)});
ab.addEventListener('click',()=>drive(!auto));['wheel','touchstart','keydown'].forEach(k=>addEventListener(k,e=>{if(auto&&!(e.target.closest&&e.target.closest('.hud')))drive(false)},{passive:true}));

/* ---------- jumping between scenes: the car wipes the road clean ---------- */
const wipe=$('.wipe');let busy=false;
function go(id){const t=$(id);if(!t||busy)return;busy=true;drive(false);wipe.style.visibility='visible';wipe.classList.add('run');
  gsap.timeline({onComplete(){busy=false;wipe.style.visibility='hidden';wipe.classList.remove('run')}}).fromTo(wipe,{xPercent:-118},{xPercent:0,duration:.52,ease:'power2.in'}).add(()=>{if(!sheet.hidden)menu(false);offsets();const y=id==='#top'||id==='#journey'?0:t.getBoundingClientRect().top+scrollY+(t.classList.contains('haveli')||t.classList.contains('next')?2:0);jump(y);scenes.forEach(o=>o.on=undefined);t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}).to(wipe,{xPercent:118,duration:.62,ease:'power2.out'},'+=.12')}
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(a.dataset.go==='drive'){drive(true);return}go(a.getAttribute('href'))}));

/* ---------- toll barrier, then the car pulls in ---------- */
const toll=$('.toll'),at=get(SS,'mannat-at')||(location.hash&&location.hash.length>1?location.hash.slice(1):'');put(SS,'mannat-at',null);
function enter(d){H.classList.add('go');const S=scenes[0].S;gsap.to(S,{intro:0,duration:2,ease:'power3.out',delay:d})}
if(at&&$('#'+at)&&at!=='journey'&&at!=='top'){toll.classList.add('gone');enter(0);const f=()=>{offsets();jump($('#'+at).getBoundingClientRect().top+scrollY)};f();addEventListener('load',()=>setTimeout(f,60))}
else{jump(0);const quick=get(SS,'mannat-toll');put(SS,'mannat-toll','1');const b=$('.toll-km b'),s={v:49},n=(document.fonts&&document.fonts.load)?Promise.race([Promise.all([document.fonts.load('40px Shrikhand'),document.fonts.load('700 20px "Anek Latin"')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
  n.then(()=>{const T=gsap.timeline({onComplete(){toll.classList.add('gone')}});if(!quick)T.to(s,{v:0,duration:.85,ease:'power2.in',onUpdate(){b.textContent=Math.round(s.v)}});T.to('.toll .arm',{rotation:-86,duration:.6,ease:'back.in(1.1)'},quick?0:'-=.12').to('.toll-km',{scale:0,duration:.3,ease:'back.in(2)'},'<.1').add(()=>enter(.05),'-=.12').to(toll,{clipPath:'inset(0 0 100% 0)',duration:.62,ease:'power3.inOut'},'-=.34')})}
})();
