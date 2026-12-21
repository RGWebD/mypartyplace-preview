(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
/* intro */
const intro=$('.intro');
function startPage(){document.body.classList.add('go')}
if(intro){
  let seen=false;try{seen=sessionStorage.getItem('mpp-intro')}catch(e){}
  if(RM||seen){intro.remove();startPage()}
  else{try{sessionStorage.setItem('mpp-intro','1')}catch(e){}
    intro.hidden=false;let done=false;
    const end=()=>{if(done)return;done=true;intro.classList.add('out');startPage();setTimeout(()=>intro.remove(),600);removeEventListener('keydown',end)};
    intro.addEventListener('click',end);addEventListener('keydown',end);setTimeout(end,2300);}
}else startPage();
/* header */
const hdr=$('.hdr'),prog=$('.prog'),mbar=$('.mbar');
const onScroll=()=>{const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  hdr&&hdr.classList.toggle('solid',y>30);document.documentElement.style.setProperty('--sp',h>0?Math.min(1,y/h):0);
  mbar&&mbar.classList.toggle('show',y>innerHeight*.5)};
addEventListener('scroll',onScroll,{passive:true});onScroll();
/* mobile nav */
const bg=$('.burger'),mn=$('#mnav');
if(bg&&mn){const set=o=>{bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Close menu':'Open menu');mn.classList.toggle('open',o);mn.setAttribute('aria-hidden',!o);document.body.classList.toggle('menu-open',o);document.body.style.overflow=o?'hidden':'';if(o)$('a',mn).focus()};
  bg.addEventListener('click',()=>set(bg.getAttribute('aria-expanded')!=='true'));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('open')){set(false);bg.focus()}});
  $$('a',mn).forEach(a=>a.addEventListener('click',()=>set(false)));}
addEventListener('pageshow',e=>{if(e.persisted&&bg&&mn){bg.setAttribute('aria-expanded','false');bg.setAttribute('aria-label','Open menu');mn.classList.remove('open');mn.setAttribute('aria-hidden','true');document.body.classList.remove('menu-open');document.body.style.overflow=''}});
/* reveal */
const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('[data-r]').forEach(el=>RM?el.classList.add('in'):io.observe(el));
/* counters (place cards) */
const cio=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;cio.unobserve(el);
  const v=parseFloat(el.dataset.v),dec=(el.dataset.v.split('.')[1]||'').length,t0=performance.now(),D=1300;
  const tick=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=(v*e).toFixed(dec);if(p<1)requestAnimationFrame(tick);else el.textContent=el.dataset.v};requestAnimationFrame(tick)}),{threshold:.4});
$$('.num[data-v]').forEach(el=>{if(RM)el.textContent=el.dataset.v;else{el.textContent=(0).toFixed((el.dataset.v.split('.')[1]||'').length);cio.observe(el)}});
/* confetti canvas */
function confettiCanvas(cv,{count=0,burst=false}={}){
  const ctx=cv.getContext('2d'),cols=['#FF5A4E','#FFB627','#3CC7D6','#FFF6E6','#5E9F3E'];let W,H,P=[],raf=0,vis=true;
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);const w=cv.clientWidth,h=cv.clientHeight;if(w===W&&h===H)return;W=w;H=h;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)};
  const mk=(b)=>({x:b?W/2+(Math.random()-.5)*80:Math.random()*W,y:b?H*.45:Math.random()*H,vx:b?(Math.random()-.5)*9:(Math.random()-.5)*.3,vy:b?-Math.random()*8-2:Math.random()*.5+.25,r:Math.random()*Math.PI,vr:(Math.random()-.5)*.12,w:Math.random()*7+4,h:Math.random()*4+3,c:cols[Math.random()*cols.length|0],life:b?70+Math.random()*30:1e9,round:Math.random()<.35});
  size();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,150)});if(window.ResizeObserver)new ResizeObserver(()=>size()).observe(cv);
  if(!burst){const n=count||Math.min(90,Math.round(W*H/16000));for(let i=0;i<n;i++)P.push(mk(false))}
  const draw=()=>{ctx.clearRect(0,0,W,H);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;if(burst){p.vy+=.25;p.vx*=.98;p.life--}else{if(p.y>H+10){p.y=-10;p.x=Math.random()*W}}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.globalAlpha=burst?Math.max(0,Math.min(1,p.life/30)):.75;
      if(p.round){ctx.beginPath();ctx.arc(0,0,p.h*.7,0,7);ctx.fill()}else ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}
    if(burst)P=P.filter(p=>p.life>0)};
  const loop=()=>{draw();if(vis&&(!burst||P.length))raf=requestAnimationFrame(loop);else raf=0};
  if(RM){draw();return{burst(){}}}
  if(!burst){new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis&&!raf)loop()}).observe(cv);loop()}
  return{burst(n=60){for(let i=0;i<n;i++)P.push(mk(true));if(!raf)loop()}};
}
$$('canvas.confetti').forEach(cv=>confettiCanvas(cv));
/* invitation prop */
$$('.inv[data-slides]').forEach(inv=>{
  const imgs=$$('.inv-win img',inv),dots=$$('.inv-dots i',inv),what=$('[data-f=what]',inv),when=$('[data-f=where]',inv),cv=$('.inv-win canvas',inv);
  const S=JSON.parse(inv.dataset.slides);let i=0,tm=0,hover=false;const fx=cv&&!RM?confettiCanvas(cv,{burst:true}):null;
  const show=n=>{i=(n+imgs.length)%imgs.length;imgs.forEach((im,k)=>{if(k===i&&im.loading==='lazy')im.loading='eager';im.classList.toggle('on',k===i)});dots.forEach((d,k)=>d.classList.toggle('on',k===i));
    if(what)what.textContent=S[i][0];if(when)when.textContent=S[i][1];fx&&fx.burst(26)};
  setTimeout(()=>imgs.forEach(im=>im.loading='eager'),1200);
  const auto=()=>{clearInterval(tm);if(!RM&&imgs.length>1)tm=setInterval(()=>{if(!hover&&!document.hidden)show(i+1)},4800)};
  $('[data-a=prev]',inv)?.addEventListener('click',()=>{show(i-1);auto()});$('[data-a=next]',inv)?.addEventListener('click',()=>{show(i+1);auto()});
  inv.addEventListener('mouseenter',()=>hover=true);inv.addEventListener('mouseleave',()=>hover=false);inv.addEventListener('focusin',()=>hover=true);inv.addEventListener('focusout',()=>hover=false);
  auto();
});
/* string lights */
const lights=$('.lights');
if(lights){const bs=$$('.bulb',lights);
  if(RM)bs.forEach(b=>b.classList.add('on'));
  else{const f=()=>{const r=lights.getBoundingClientRect(),p=(innerHeight*.85-r.top)/(r.height+innerHeight*.2);bs.forEach((b,k)=>{if(p>k/bs.length)b.classList.add('on')})};addEventListener('scroll',f,{passive:true});f()}}
/* party map */
$$('[data-map]').forEach(m=>{
  const D=JSON.parse(m.dataset.map),pins=$$('.pin',m),btns=$$('.pmap-list button',m),card=$('.pcard',m),img=$('img',card),sm=$('small',card),h=$('h3',card),p=$('p',card);
  let cur=-1,user=false,tm;
  const sel=(k,focus)=>{cur=k;const d=D[k];pins.forEach((x,j)=>{x.setAttribute('aria-selected',j===k);x.setAttribute('tabindex',j===k?0:-1)});btns.forEach((x,j)=>x.setAttribute('aria-selected',j===k));
    img.src=d.src;img.srcset=d.srcset;img.alt=d.alt;img.width=d.w;img.height=d.h;sm.textContent=(k+1)+' · '+d.short;h.textContent=d.name;p.textContent=d.long;if(focus)pins[k].focus()};
  const stop=()=>{user=true;clearInterval(tm)};
  pins.forEach((x,k)=>{x.addEventListener('click',()=>{stop();sel(k)});x.addEventListener('keydown',e=>{let n=null;if(e.key==='ArrowRight'||e.key==='ArrowDown')n=(k+1)%pins.length;if(e.key==='ArrowLeft'||e.key==='ArrowUp')n=(k-1+pins.length)%pins.length;if(e.key==='Home')n=0;if(e.key==='End')n=pins.length-1;if(e.key==='Enter'||e.key===' '){e.preventDefault();stop();sel(k)}if(n!==null){e.preventDefault();stop();sel(n,true)}})});
  btns.forEach((x,k)=>x.addEventListener('click',()=>{stop();sel(k)}));
  sel(0);
  if(!RM){let vis=false;new IntersectionObserver(([e])=>vis=e.isIntersecting).observe(m);tm=setInterval(()=>{if(vis&&!user&&!document.hidden)sel((cur+1)%pins.length)},4200)}
});
/* planner */
const pf=$('#planner-form');
if(pf){const T=JSON.parse(pf.dataset.tiers),HR=+pf.dataset.hourly,g=$('#guests',pf),go=$('#gout'),ho=$('#hout'),heads=$('.heads',pf);let hrs=4;
  const money=n=>'$'+n.toLocaleString('en-US');
  const tier=n=>T.find(t=>n<=t[1]);
  const upd=()=>{const n=+g.value;go.textContent=n>100?'100+':n;const t=n>100?null:tier(n);ho.textContent=hrs;
    heads.innerHTML='<i></i>'.repeat(Math.min(100,n));
    $('#r-tier').textContent=t?t[0]:'More than 100 guests';$('#r-gfee').textContent=t?money(t[2]):'Call us';$('#r-hours').textContent=hrs+' × '+money(HR);$('#r-hfee').textContent=money(hrs*HR);
    $('#r-tot').textContent=t?money(t[2]+hrs*HR):'Let’s talk';
    const ev=$('#ev',pf).value,dt=$('#dt',pf).value,nm=$('#nm',pf).value.trim(),ph=$('#ph',pf).value.trim(),rent=$$('input[name=rent]:checked',pf).map(x=>x.value),msg=$('#msg',pf).value.trim();
    const body=['Hi Reba,','',"I'd like to check availability at My Party Place.",'','Event: '+(ev||'(not sure yet)'),'Date: '+(dt||'(flexible)'),'Guests: '+(n>100?'more than 100':n),'Hours: '+hrs,'Estimate from your site: '+(t?money(t[2])+' guest fee + '+money(hrs*HR)+' for '+hrs+' hours = '+money(t[2]+hrs*HR):'please call me'),rent.length?'Interested in renting: '+rent.join(', '):'','',msg,'','Name: '+(nm||''),'Phone: '+(ph||'')].filter((l,k,a)=>!(l===''&&a[k-1]==='')).join('\n');
    $('#send').href='mailto:'+pf.dataset.email+'?subject='+encodeURIComponent('Party inquiry: '+(ev||'event')+(dt?' on '+dt:''))+'&body='+encodeURIComponent(body)};
  g.addEventListener('input',upd);pf.addEventListener('input',upd);pf.addEventListener('change',upd);
  $('[data-hr=minus]',pf).addEventListener('click',()=>{hrs=Math.max(1,hrs-1);upd()});$('[data-hr=plus]',pf).addEventListener('click',()=>{hrs=Math.min(12,hrs+1);upd()});
  const q=new URLSearchParams(location.search).get('event');if(q){const o=[...$('#ev',pf).options].find(o=>o.value.toLowerCase().startsWith(q.toLowerCase()));if(o)$('#ev',pf).value=o.value}
  pf.addEventListener('submit',e=>{e.preventDefault();location.href=$('#send').href});
  upd();}
/* gallery + lightbox */
const gal=$('.gal');
if(gal){const fb=$$('.filters button');const items=$$('figure',gal);
  fb.forEach(b=>b.addEventListener('click',()=>{fb.forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.c;items.forEach(f=>f.hidden=!(c==='all'||f.dataset.c===c))}));
  const lb=$('.tlb'),li=$('img',lb),lc=$('figcaption',lb);let list=[],k=0,last;
  const open=(arr,i)=>{list=arr;k=i;last=document.activeElement;lb.hidden=false;document.body.style.overflow='hidden';set();$('.x',lb).focus()};
  const set=()=>{const f=list[k],im=$('img',f);li.src=im.dataset.full;li.alt=im.alt;lc.textContent=$('figcaption',f).textContent};
  const close=()=>{lb.hidden=true;document.body.style.overflow='';li.removeAttribute('src');last&&last.focus()};
  items.forEach(f=>$('button',f).addEventListener('click',()=>{const vis=items.filter(x=>!x.hidden);open(vis,vis.indexOf(f))}));
  $('.x',lb).addEventListener('click',close);$('.pv',lb).addEventListener('click',()=>{k=(k-1+list.length)%list.length;set()});$('.nx',lb).addEventListener('click',()=>{k=(k+1)%list.length;set()});
  lb.addEventListener('click',e=>{if(e.target===lb)close()});
  addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'){k=(k+1)%list.length;set()}if(e.key==='ArrowLeft'){k=(k-1+list.length)%list.length;set()}
    if(e.key==='Tab'){const f=$$('button',lb);const a=f.indexOf(document.activeElement);e.preventDefault();f[(a+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
  let sx=null;lb.addEventListener('touchstart',e=>sx=e.touches[0].clientX,{passive:true});lb.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50){k=(k+(dx<0?1:-1)+list.length)%list.length;set()}sx=null});}
/* save-the-date calendar: today */
$$('.cal[data-today]').forEach(c=>{const d=new Date();$('.m',c).textContent=d.toLocaleString('en-US',{month:'long'});$('.d',c).textContent=d.getDate();});
/* demo pill */
const dm=$('.demo');if(dm){try{if(sessionStorage.getItem('mpp-demo'))dm.remove()}catch(e){}$('button',dm)?.addEventListener('click',()=>{dm.remove();try{sessionStorage.setItem('mpp-demo',1)}catch(e){}})}
/* easter egg: pop the balloon */
const pb=$('.popb');if(pb){let n=0;const cv=document.createElement('canvas');
  pb.addEventListener('click',()=>{n++;pb.style.transform=`scale(${1+n*.25})`;if(n>=3){n=0;pb.style.transform='';const t=document.createElement('div');t.className='pop';t.textContent='Pop! See you at the party';const r=pb.getBoundingClientRect();t.style.left=Math.max(10,Math.min(innerWidth-360,r.left-120))+'px';t.style.top=(r.top-60)+'px';document.body.appendChild(t);
    if(!RM){Object.assign(cv.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:499,pointerEvents:'none'});document.body.appendChild(cv);confettiCanvas(cv,{burst:true}).burst(160);setTimeout(()=>cv.remove(),4000)}setTimeout(()=>t.remove(),3000)}})}
})();
