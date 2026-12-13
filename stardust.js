// Points keep their own identities as the cloud folds into a heart and a fir.
function stardust(create,star,compact){
 const {sin,cos,sqrt,exp,PI,min,max,abs,pow}=Math,turn=2*PI;
 let seed=372;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const fade=u=>(u=min(1,max(0,u)),u*u*(3-2*u));
 const mix=(a,b,u)=>a+(b-a)*u;
 function spark(rgb,soft){
  const tile=create(64,64),g=tile.getContext('2d'),a=g.createRadialGradient(32,32,0,32,32,32);
  for(const [r,col] of soft?[[0,rgb+'a0'],[.36,rgb+'4f'],[.63,rgb+'18'],[1,rgb+'00']]:
    [[0,'#fffdf7'],[.12,'#fff6eb'],[.21,rgb+'fd'],[.29,rgb+'95'],[.47,rgb+'35'],[1,rgb+'00']])a.addColorStop(r,col);
  g.fillStyle=a;g.fillRect(0,0,64,64);return tile
 }
 const colors=['#ff3771','#ff91ad','#ffbd5e','#fff3ca','#90dfff','#af86ff','#33efbd','#04a984','#ff2934'];
 const dots=colors.map(c=>spark(c,false)),fog=colors.map(c=>spark(c,true));
 const n=compact?2140:3270;
 const points=Array.from({length:n},(_,i)=>{
  // Sample the edge and both curved faces independently, preserving a clean cleft.
  let a=turn*rand();
  const edge=rand()<.22;
  if(!edge){
   // Weight the polar sample by its area to avoid a bright seam under the notch.
   while(rand()>.06+.94*abs(sin(a)))a=turn*rand()
  }
  const r=edge?1-rand()*.038:sqrt(rand()),z=(rand()<.5?-1:1)*sqrt(1-r*r);
  const x=sin(a)**3*r,y=(-13*cos(a)+5*cos(2*a)+2*cos(3*a)+cos(4*a))*r/16-.12;
  const band=i%9===0,orb=i%18===1,level=sqrt(rand()),branch=(level*9)%1;
  const radius=(.031+.93*level)*(band?1.055:orb?.98:(.48+.52*sqrt(rand()))*(.76+.24*branch));
  const az=band?level*turn*4.3:turn*rand(),glow=rand()**3;
  const tc=band?i%2?2:3:orb?[8,2,5,4,0][i%5]:[7,7,6,7,6,4,7,2,7][i%9];
  return {x,y,z:z*(.22+.19*abs(x)),a:rand()*turn,phase:rand()*turn,depth:rand(),reach:rand(),speed:rand(),r:glow,edge,
    level,radius,az,band,orb,tc,hc:edge?[0,0,1,2][i%4]:[0,0,1,1,0,2,0,5,1,3][i%10],
    gc:[4,5,2,1,0,3,4,5,6][i%9]}
 });
 const satellites=Array.from({length:compact?490:810},()=>[rand(),rand(),rand(),rand(),rand()]);
 function draw(c,t,w,h,tx,ty,th,tw,tilt,fromTree){
  if(t>9.68)return;
  const f=fade((t-3.92)/1.44),align=fade((t-5.42)/1.22),dark=(1-fade((t-5.4)/1.67))*(fromTree?fade(t/.76):1);
  const short=min(w,h),s=short/460,unit=s*(compact?1.13:1),cx=mix(w*.5,tx,align),cy=mix(h*.49,ty+th*.5,align);
  const beat=exp(-(((t-2.71)*8)**2))+.62*exp(-(((t-2.99)*10)**2))+.78*exp(-(((t-3.62)*8)**2));
  const hr=short*.305*(1+beat*.07+.019*sin(t*5));
  const height=mix(min(h*.66,w*1.03),th,align),width=mix(min(h*.66,w*1.03)*.493,tw,align);
  const spin=.29*sin((t-2.1)*1.88)+tilt*.66,rot=t*1.47+tilt*1.3+2.9*f;
  const ca=cos(spin),sa=sin(spin),full=fade((t-1.3)/1.1),start=fromTree?fade(t/.96):1;
  const scatter=1-fade((t-5.27)/1.63),sweep=fade((t-6.19)/3.32);
  c.save();c.globalCompositeOperation='source-over';
  if(dark>.001){c.globalAlpha=.979*dark;c.fillStyle='#030720';c.fillRect(0,0,w,h)}
  c.globalCompositeOperation='lighter';
  function light(x,y,r,a,k,soft=false){
   if(a<.01||x<-r||x>w+r||y<-r||y>h+r)return;
   c.globalAlpha=min(1,a);c.drawImage((soft?fog:dots)[k],x-r,y-r,r*2,r*2)
  }
  const halo=dark*start;
  light(cx,cy,short*.94,.44*halo,5,true);
  light(cx,cy+short*.11,short*.53,.44*halo*(1-full+f),4,true);
  light(cx,cy,hr*1.65,(.49+beat*.18)*halo*full*(1-f),0,true);
  light(cx,cy,short*.56,halo*f*.48,6,true);
  if(scatter>0){
   for(let i=0;i<satellites.length;i++){
    const [u,v,b,d,q]=satellites[i],a=u*turn+t*(.06+.12*q)+tilt*.32;
    const z=(d+t*(.042+.083*q))%1,k=1/(1.38-z),r=(.24+.45*v)*k;
    const x=w*(.5+cos(a)*r),y=h*(.49+sin(a)*r);
    const col=[1,2,4,5,3,0,6][i%7],alpha=(.48+.48*sin(q*26+t*2.3)**2)*scatter*start*fade(z*7)*fade((1-z)*8);
    light(x,y,unit*(1.35+7*b**5)*k,alpha,col);
    if(b>.91)light(x,y,unit*18*k,alpha*.39,col,true);
    if(i%29===0)star(c,x,y,unit*(2+q*5),alpha*.87,a)
   }
  }
  for(let i=0;i<n;i++){
   const p=points[i],u=fade((t-.78-.6*p.speed)/1.19),v=fade((t-3.9-.43*p.speed)/1.09);
   const ph=p.phase,flash=.68+.31*sin(ph+t*(2.83+2*p.speed)),lightness=(.52+.47*p.r)*flash;
   const k=1/(1-(p.z*ca-p.x*sa)*.32),dz=sin(p.az+rot),treeZ=dz*p.radius;
   const peak=height*(p.level-.5+.043*treeZ),bx=cos(p.az+rot)*p.radius*width*(1+treeZ*.1);
   let x=cx+mix((p.x*ca+p.z*sa)*k*hr,bx,v),y=cy+mix(p.y*k*hr,peak,v);
   const arch=sin(v*PI)*short*.195;
   x+=arch*cos(ph+v*3.8);y+=arch*sin(ph+v*3.8);
   let size=unit*(1.47+3.89*p.r)*(p.edge?1.2:1)*k,opacity=lightness*(p.edge?1.42:1.32),color=p.hc;
   if(u<1){
    const z=(p.depth+t*(.114+.07*p.speed))%1,large=1/(1.19-z),r=(.026+p.reach*.54)*large;
    const a=p.a+t*(.17+.24*p.speed)+1.48*u+tilt*.42;
    const ox=w*(.5+r*cos(a)),oy=h*(.49+r*sin(a));
    x=mix(mix(tx+bx,ox,start),x,u);y=mix(mix(ty+th*.5+peak,oy,start),y,u);
    size=mix(unit*(1.24+4.4*p.r)*large,size,u);
    opacity*=mix(fade(z*9)*fade((1-z)*10)*(.78+.22*start),1,u);
    if(u<p.depth)color=p.gc;
   }
   if(v>0){
    size=mix(size,unit*(p.orb?8.3:p.band?4.55:1.44+3.61*p.r)*(1+.32*treeZ),v);
    opacity*=mix(1,(p.orb||p.band?1.54:1.12)*(.74+.37*treeZ),v);
    if(v>p.depth)color=p.tc;
    opacity*=(1-fade((sweep+p.level-.86)/.29)*fade((t-6.2)/.58))*(1-fade((t-8.8)/.82));
   }
   x+=unit*1.18*sin(t*2.52+ph);y+=unit*1.38*cos(t*2.33+ph);
   light(x,y,size,opacity,color);
   if(i%67===0&&opacity>.28)star(c,x,y,size*1.43,opacity*.87,t*.39+ph);
   if((p.r>.94||p.orb)&&size>unit*3)light(x,y,size*2.85,opacity*.22,color,true)
  }
  const topY=cy-height*.5,topA=fade((t-5.02)/.36)*(1-fade((t-8.8)/.82));
  if(topA>0){
   light(cx,topY,short*.16,topA,2,true);
   star(c,cx,topY,unit*(17.5+3*sin(5*t)),topA,t*.48);
  }
  c.restore();
 }
 return draw
}
