const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=$('sky'), pen=canvas.getContext('2d');
let w,h,scene,snow=[],dust=[],ripple=[],stars=[],snowing=!reduced,toastTimer;
const srcX=x=>scene.left+scene.width*x/1672,srcY=y=>scene.top+scene.height*y/941;
const rand=(min,max)=>min+Math.random()*(max-min);
function fit(){
  scene=$('land').getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,1.75);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=w*dpr;canvas.height=h*dpr;pen.setTransform(dpr,0,0,dpr,0,0);
  snow=Array.from({length:Math.min(220,Math.floor(w*h/5400)+52)},()=>{
    const z=Math.random()**3;
    return {x:rand(0,w),y:rand(0,h),r:.46+z*1.6,v:10+z*34,phase:rand(0,7),a:rand(.27,.86)}
  });
  stars=Array.from({length:62},()=>{const y=rand(143,770);return [1186+(y-80)*rand(-.54,.54),y,rand(1.5,6),rand(0,7),rand(.8,2.4)]});
  for(let j=0;j<27;j++)stars.push([rand(5,1650),rand(8,594),rand(1.2,3.6),rand(0,7),rand(.6,1.8)]);
}
function glow(x,y,size,color){
 const grad=pen.createRadialGradient(x,y,0,x,y,size);
 grad.addColorStop(0,color);grad.addColorStop(1,'rgba(255,171,60,0)');
 pen.fillStyle=grad;pen.fillRect(x-size,y-size,size*2,size*2)
}
function glint(x,y,r,a){
 pen.globalAlpha=a;
 glow(x,y,2.5*r,'rgba(255,186,55,.56)');
 pen.fillStyle='#fffad7';pen.beginPath();
 pen.moveTo(x,y-r*1.6);pen.quadraticCurveTo(x+.08*r,y-.08*r,x+r,y);
 pen.quadraticCurveTo(x+.08*r,y+.08*r,x,y+r*1.6);
 pen.quadraticCurveTo(x-.08*r,y+.08*r,x-r,y);
 pen.quadraticCurveTo(x-.08*r,y-.08*r,x,y-r*1.6);pen.fill();
}
function burst(x,y,amount=54){
 if(reduced)return;
 for(let i=0;i<amount;i++){
  const a=rand(0,6.283),s=rand(30,165);
  dust.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1,d:rand(.55,1.3),size:rand(1.3,5.4)});
 }
 if(dust.length>320)dust.splice(0,dust.length-320);
}
const prelude=4.85;
let dream,tilt=0,aim=0,fromTree=false;
let running=false,openingTime=0,film,stamp,emergency;
const startScene=$('lake'),stage=$('scene'),ground=stage.getContext('2d');
const story=document.querySelector('main'),heading=document.querySelector('h1 img'),line=document.querySelector('h1 span');
function endFilm(){
 clearTimeout(emergency);
 running=false;stamp=null;
 document.body.classList.remove('opening','loading');
 for(const node of [heading,line,$('make')])node.removeAttribute('style');
 story.inert=false;
 if(document.activeElement===$('skip'))$('again').focus({preventScroll:true});
 then=0;
}
function replay(tap=false){
 fromTree=tap===true;aim=tilt=0;
 clearTimeout(emergency);
 if(!film){endFilm();return}
 story.inert=true;
 document.body.classList.add('opening');
 running=true;stamp=null;openingTime=0;ripple=[];dust=[];then=0;
 emergency=setTimeout(endFilm,20000);
}
function movieFrame(now){
 if(!running)return;
 if(stamp===null){stamp=now;document.body.classList.remove('loading')}
 openingTime+=Math.min(.16,(now-stamp)/1000);stamp=now;
 const t=openingTime-prelude;
 if(t>=7.12){endFilm();return}
 ground.clearRect(0,0,1672,941);
 if(t<0){
  if(fromTree&&openingTime<1.8) {
   ground.save();ground.globalAlpha=1-film.ease(openingTime/1.8);ground.drawImage($('night'),0,0,1672,941);ground.restore()
  }
  return
 }
 film.landscape(ground,t);
 pen.save();pen.translate(scene.left,scene.top);pen.scale(scene.width/1672,scene.height/941);
 film.lights(pen,t,w>=h*1.1?false:true);
 pen.restore();
 const s=film.ease((t-4.67)/1.63),b=film.ease((t-5.38)/1.02),d=film.ease((t-5.87)/.78);
 heading.style.opacity=film.ease(s*2);
 heading.style.maskImage='linear-gradient(105deg,#000 '+(s*146-46)+'%,transparent '+(s*146)+'%)';
 heading.style.transform='translateY('+18*(1-s)+'px)';
 line.style.opacity=b;line.style.transform='translateY('+14*(1-b)+'px)';
 $('make').style.opacity=d;$('make').style.transform='translateY('+13*(1-d)+'px)';
 if(s>0&&s<1){
  const box=heading.getBoundingClientRect();
  pen.save();pen.globalCompositeOperation='lighter';
  film.star(pen,box.left+box.width*s,box.top+box.height*(.58+.16*Math.cos(Math.PI*s)),box.width*.055,Math.sin(s*Math.PI));
  pen.restore()
 }
}
$('again').onclick=replay;
$('skip').onclick=endFilm;
document.addEventListener('keydown',e=>{if(running&&e.key==='Escape')endFilm()});
function playOpening(){
 let wait=true;
 $('skip').onclick=()=>{wait=false;endFilm()};
 if(reduced){wait=false;endFilm()}
 emergency=setTimeout(()=>{if(wait){wait=false;endFilm()}},8500);
 Promise.all([startScene,$('night'),heading].map(img=>img.decode?img.decode():new Promise((resolve,reject)=>{
  if(img.complete){img.naturalWidth?resolve():reject();return}img.onload=resolve;img.onerror=reject
 }))).then(()=>{
  clearTimeout(emergency);
  film=winterFilm((w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv},$('night'));
  $('skip').onclick=endFilm;
  dream=stardust((w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv},film.star,w<720);
  if(wait)replay()
 }).catch(()=>{$('again').hidden=true;endFilm()})
}

// The tilt follows the pointer during the opening, even though the scene is inert.
window.addEventListener('pointermove',e=>{
 if(running)aim=Math.max(-1,Math.min(1,2*e.clientX/w-1))
},{passive:true});
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>aim=0);
let then=0;
function paint(now){
 requestAnimationFrame(paint);
 if(now-then<(running?14:30)||!running&&reduced&&!snowing&&then)return;
 const dt=Math.min(.07,(now-then)/1000),t=reduced?0:now/1000;then=now;
 pen.clearRect(0,0,w,h);
 if(running)movieFrame(now);
 pen.globalCompositeOperation='lighter';
 const scale=Math.min(1.4,scene.height/800);
 pen.globalAlpha=.45+.23*Math.sin(t*1.9);
 if(!running||openingTime>prelude+4.62)glow(srcX(1189),srcY(82),84*scale,'#ffb02a');
 for(const [u,v,r,p,f] of stars){
  if(running&&openingTime<prelude+4.64&&Math.abs(u-1186)<(v+5)*.6)continue;
  const k=(.5+.5*Math.sin(t*f+p))**5;
  if(k>.05)glint(srcX(u),srcY(v),r*(.45+1.6*k)*scale,k*.96)
 }
 for(const q of dust){
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=60*dt;q.life-=dt*q.d;
  if(q.life>0)glint(q.x,q.y,q.size*q.life,q.life)
 }
 dust=dust.filter(q=>q.life>0);
 if(ripple.length){
  const progress=(now-ripple[0])/1450;
  if(progress>1){ripple=[];burst(srcX(1189),srcY(82),120)}
  else for(let i=0;i<30;i++){
   const f=Math.max(0,progress-i*.003),a=f*6.28*3.8;
   glint(srcX(1189+Math.sin(a)*446*(1-f)),srcY(785-703*f+Math.cos(a)*38*(1-f)),(9-i*.24)*scale,.96-i*.03)
  }
 }
 pen.globalAlpha=1;
 if(running&&dream&&openingTime<9.7){
  tilt+=(aim-tilt)*(1-Math.exp(-dt*7));
  dream(pen,openingTime,w,h,srcX(1188),srcY(82),scene.height*718/941,scene.width*403/1672,tilt,fromTree)
 }
 pen.globalCompositeOperation='source-over';
 if(snowing)for(const q of snow){
  q.y+=dt*q.v;q.x+=dt*(Math.cos(q.phase+t*.68)*9+4);
  if(q.y>h+4){q.y=-4;q.x=rand(0,w)}
  if(q.x>w+4)q.x=-3;
  pen.fillStyle='#f0f7ff';pen.globalAlpha=q.a*(.81+.18*Math.sin(q.phase+t*1.2));
  pen.beginPath();pen.arc(q.x,q.y,q.r,0,Math.PI*2);pen.fill()
 }
 pen.globalAlpha=1;
}
function size(){fit();then=0}
size();playOpening();window.addEventListener('resize',size);
requestAnimationFrame(paint);
function tip(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').classList.add('show');toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2900)}
function status(btn,on,label){btn.setAttribute('aria-pressed',on);btn.title=label;btn.setAttribute('aria-label',label)}
function setSnow(on){snowing=on;then=0;status($('flakes'),on,on?'暂停飘雪':'开启飘雪')}
setSnow(snowing);$('flakes').onclick=()=>setSnow(!snowing);
function sparkle(e){if(reduced){tip('圣诞快乐，愿你所愿皆成真');return}burst(e?.detail?e.clientX:srcX(1188),e?.detail?e.clientY:srcY(380));ripple=[performance.now()]};
$('tree').onclick=e=>{if(reduced||!dream)sparkle(e);else replay(true)};
const panel=$('panel');
panel.querySelector('.close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}};
function show(title,icon,note,buttons){
 $('title').textContent=title;$('crest').setAttribute('href','#'+icon);$('read').hidden=!buttons;$('write').hidden=!!buttons;
 $('note').textContent=note||'';$('actions').replaceChildren();
 if(buttons)buttons.forEach(([name,act],index)=>{
  const b=document.createElement('button');b.textContent=name;b.className=index?'small':'gold';b.onclick=act;$('actions').append(b)
 });
 if(!panel.open)panel.showModal();
 if(!buttons)$('words').focus()
}
let wish='';
try{wish=localStorage.getItem('noel-wish')||''}catch{}
function label(){$('make').querySelector('span').textContent=wish?'我的心愿':'许个心愿'}
function edit(){$('words').value=wish;show(wish?'改写心愿':'许个心愿','spark')}
label();
$('make').onclick=()=>wish?show('我的圣诞心愿','spark',wish,[['改写心愿',edit],['摘下心愿',()=>{wish='';try{localStorage.removeItem('noel-wish')}catch{}label();panel.close();tip('心愿已摘下')}]]):edit();
$('write').onsubmit=e=>{
 e.preventDefault();wish=$('words').value.trim();
 if(!wish){$('words').value='';$('words').reportValidity();return}
 let saved=true;try{localStorage.setItem('noel-wish',wish)}catch{saved=false}
 label();panel.close();sparkle();
 setTimeout(()=>tip(saved?'心愿已挂上圣诞树，愿你如愿以偿':'心愿已挂上，关闭页面后将消失'),reduced?0:1380)
};
const cards=[
 '愿你回家的路上，有雪可看，\n推开门时，有人给你留着灯。\n\n圣诞快乐！',
 '送你一张「慢一点」的车票。\n今晚就把时间留给喜欢的人，\n也留一点给自己。',
 '愿你这一年偷偷努力过的事，\n都在下一个春天，\n给你一个意想不到的好消息。',
 '愿你总有热气腾腾的晚饭，\n有聊不完天的朋友，\n还有一觉睡到自然醒的周末。'
];
let last=-1;
function gift(){
 last=last<0?Math.floor(Math.random()*cards.length):(last+1)%cards.length;
 show('给你的圣诞信','gift',cards[last],[['收下祝福',()=>{panel.close();sparkle()}],['再拆一份',gift]])
}
$('presents').onclick=gift;
$('send').onclick=async()=>{
 const url=location.protocol==='https:'?location.origin+location.pathname:'https://noel-starlit-wishes.love01823.chatgpt.site/';
 if(navigator.share){
  try{await navigator.share({title:'圣诞快乐 · Noël',text:'送你一棵会发光的圣诞树，记得许个愿。',url});return}
  catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);tip('网页链接已复制，可以分享给朋友了')}
 catch{show('分享圣诞树','share',url,[['关闭',()=>panel.close()]])}
};
// Attempt audible playback immediately. Keep the animation independent of audio policy.
const song=$('carol'), introAudio=$('openingAudio'), audioButton=$('audio');
let needsGesture=true,manualPause=false,requestNo=0;
function syncMusic(){
 const active=!song.paused&&!song.ended&&!song.error;
 const label=active?'暂停《铃儿响叮当》':'播放《铃儿响叮当》';
 for(const button of [introAudio,audioButton])status(button,active,label);
 introAudio.querySelector('span').textContent=manualPause?'开启音乐':'轻触画面开启音乐';
}
function startMusic(tapped=false){
 if(!song.paused){syncMusic();return}
 const id=++requestNo;
 manualPause=false;
 function refused(error){
  if(id!==requestNo)return;
  needsGesture=true;syncMusic();
  if(tapped&&error.name!=='AbortError')tip('音乐暂未播放，请再点一下音符')
 }
 try{
  if(song.error&&tapped)song.load();
  const result=song.play();
  if(result)result.catch(refused)
 }catch(e){refused(e)}
}
song.addEventListener('playing',()=>{needsGesture=false;syncMusic()});
song.addEventListener('pause',syncMusic);
song.addEventListener('error',syncMusic);
function toggleMusic(){
 if(song.paused)startMusic(true);
 else{
  requestNo++;manualPause=true;needsGesture=false;
  song.autoplay=false;song.pause();syncMusic()
 }
}
introAudio.onclick=audioButton.onclick=toggleMusic;
function firstTap(e){
 if(!needsGesture||manualPause||introAudio.contains(e.target)||audioButton.contains(e.target))return;
 startMusic(true)
}
document.addEventListener('click',firstTap,true);
document.addEventListener('pointerup',e=>{
 if(e.pointerType==='touch'&&document.body.classList.contains('opening'))firstTap(e)
},true);
syncMusic();
startMusic();
