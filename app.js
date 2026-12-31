const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],W=window.W;
const q=new URLSearchParams(location.search),to=q.get('to')||W.to,from=q.get('from')||W.from;
$('#hello').textContent=`${to}, yeh tumhare liye. ${from}`;

// music
const music=$('#music');
const toggle=()=>music.paused?music.play().catch(()=>{}):music.pause();
$('#sound').onclick=toggle;
addEventListener('click',e=>{if(e.target.id!=='sound'&&music.paused)music.play().catch(()=>{})},{once:true});

// pages
function route(){
  const id=location.hash.slice(1)||'home',page=$('section#'+id)?id:'home';
  all('section').forEach(s=>s.classList.toggle('on',s.id===page));
  all('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+page));
  scrollTo({top:0,behavior:'instant'});
  if(page!=='film')stop();
  if(page==='letter')type();
}

// handwriting follows scroll
const draw=()=>{const w=$('.write'),p=scrollY/(w.offsetHeight-innerHeight);$('#ink').style.strokeDashoffset=1-Math.min(1,Math.max(.03,p*1.15))};
addEventListener('scroll',draw,{passive:true});

// gallery
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('seen')),{threshold:.15});
for(let i=1;i<=8;i++){const m=new Image();m.src=`assets/p${i}.jpg`;m.alt='Promise '+i;$('#gallery').append(m);io.observe(m)}

// film: 8 scenes x 8s = 64s
let n=0,t=0,timer;
const scr=$('#screen'),frame=$('#frame'),bar=$('#bar i');
function show(i){n=(i+8)%8;t=0;frame.src=$('#bg').src=`assets/p${n+1}.jpg`;frame.classList.remove('go');void frame.offsetWidth;frame.classList.add('go');bar.style.width=n*12.5+'%'}
function stop(){clearInterval(timer);timer=0;scr.classList.add('paused');$('#play').textContent='▶ Play'}
function play(){
  scr.classList.remove('paused');$('#play').textContent='❚❚ Pause';
  timer=setInterval(()=>{t+=.1;bar.style.width=(n+t/8)*12.5+'%';
    if(t>=8){if(n===7){stop();location.hash='wish';for(let i=0;i<5;i++)setTimeout(burst,i*500)}else show(n+1)}},100);
}
$('#play').onclick=()=>timer?stop():play();
scr.onclick=()=>show(n+1);
all('[data-f]').forEach(b=>b.onclick=()=>show(n+ +b.dataset.f));
show(0);scr.classList.add('paused');

// shayari, ghazal
let s=0;const sher=()=>$('#sher').textContent=W.shayari[s++%W.shayari.length];
$('#next').onclick=sher;sher();
W.ghazals.forEach(([h,b])=>$('#ghazals').insertAdjacentHTML('beforeend',`<details class="card"><summary>${h}</summary>${b}</details>`));

// game
let hunt;
W.moods.forEach(([name,song,by,line])=>{
  const b=document.createElement('button');b.textContent=name;$('#moods').append(b);
  b.onclick=()=>{
    const a=$('#arena'),r=$('#result');let got=0;r.hidden=true;a.innerHTML='';clearInterval(hunt);
    const h=document.createElement('button');h.textContent='💗';a.append(h);
    const move=()=>{h.style.left=Math.random()*80+'%';h.style.top=Math.random()*75+'%'};
    move();hunt=setInterval(move,1100);
    h.onclick=()=>{
      if(++got<5){h.textContent='💗 '+(5-got);move();return}
      clearInterval(hunt);a.innerHTML='';r.hidden=false;
      r.innerHTML=`<h2>${song}</h2>${by}<br><i>${line}</i><br><a class="btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(song+' '+by)}">Gaana suno</a>`;
    };
  };
});

// letter
let typing;
function type(){
  const text=W.letter.join('\n\n')+`\n\nSirf tumhara,\n${from}`;let i=0;clearInterval(typing);
  typing=setInterval(()=>{$('#typed').textContent=text.slice(0,++i);if(i>=text.length)clearInterval(typing)},30);
}

$('#wa').onclick=()=>open(`https://wa.me/${W.whatsapp}?text=${encodeURIComponent($('#msg').value)}`,'_blank');

// hearts + fireworks
const c=$('#fx'),x=c.getContext('2d');let ps=[];
const size=()=>{c.width=innerWidth;c.height=innerHeight};addEventListener('resize',size);size();
function burst(px=Math.random()*c.width,py=Math.random()*c.height*.6){
  const h=Math.random()*360;
  for(let i=0;i<50;i++){const a=i/50*6.28,v=1+Math.random()*3;ps.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:80,c:`hsl(${h} 90% 70%)`})}
}
$('#wish').onclick=e=>burst(e.clientX,e.clientY);
(function loop(){
  x.clearRect(0,0,c.width,c.height);
  if(Math.random()<.05)ps.push({x:Math.random()*c.width,y:c.height,vx:0,vy:-1,l:400,c:'#ff9bb5',heart:1});
  ps=ps.filter(p=>--p.l>0);
  for(const p of ps){p.x+=p.vx;p.y+=p.vy;if(!p.heart)p.vy+=.03;x.globalAlpha=Math.min(1,p.l/60)*.85;x.fillStyle=p.c;
    if(p.heart){x.font='16px serif';x.fillText('♥',p.x,p.y)}else x.fillRect(p.x,p.y,3,3)}
  requestAnimationFrame(loop);
})();
addEventListener('hashchange',route);route();draw();
