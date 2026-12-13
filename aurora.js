// All coordinates are relative to the 1672 by 941 snowfield.
function winterFilm(create, night) {
 const pi=Math.PI, tau=2*pi, {sin,cos,pow,exp,sqrt}=Math;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>(x=clamp(x),x*x*(3-2*x));
 const mix=(a,b,p)=>a+(b-a)*p;
 let seed=177;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sparks=Array.from({length:1040},()=>[random(),random(),random(),random(),random()]);
 const halo=(color)=>{
  const spr=create(128,128),c=spr.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#fffdeb');g.addColorStop(.09,color+'ee');g.addColorStop(.26,color+'66');g.addColorStop(.6,color+'18');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(0,0,128,128);return spr
 };
 const gold=halo('#ffad33'),warm=halo('#ffdb7a'),ice=halo('#75cfff'),pink=halo('#ff649b');
 const source=create(1672,941),layer=source.getContext('2d');
 function beam(c,x,y,r,alpha,sprite=gold){
  if(alpha<.008||r<.1)return;
  c.globalAlpha=clamp(alpha);c.drawImage(sprite,x-r,y-r,r*2,r*2)
 }
 function star(c,x,y,r,alpha,rotate=0){
  c.save();c.translate(x,y);c.rotate(rotate);
  beam(c,0,0,r*2.5,alpha);beam(c,0,0,r,alpha,warm);
  c.globalAlpha=clamp(alpha);c.fillStyle='#fffbe1';
  for(let j=0;j<2;j++){
   c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.06,-r*.03,0,-r*1.27);
   c.quadraticCurveTo(r*.06,-r*.03,r,0);c.quadraticCurveTo(r*.06,r*.03,0,r*1.27);
   c.quadraticCurveTo(-r*.06,r*.03,-r,0);c.fill();c.rotate(pi/4);c.scale(.49,.49)
  }c.restore()
 }
 // Perspective of the helical flight. A light falls from above and banks over the ice.
 function point(t,portrait){
  if(t<1.36){
   const u=clamp(t/1.36),v=1-u;
   return [v*v*v*(portrait?828:100)+3*v*v*u*(portrait?1480:790)+3*v*u*u*1505+1188*u*u*u,
   v*v*v*(portrait?-345:85)+3*v*v*u*(portrait?175:160)+3*v*u*u*725+820*u*u*u,1]
  }
  let p=clamp((t-1.36)/3.25);
  p=p*(.65+.35*p);
  const angle=-tau*3.67*p;
  const radius=472*pow(1-p,.89),z=cos(angle)*radius;
  const k=1/(1-z*.00023);
  return [1188+sin(angle)*radius*k,82+738*(1-p)+z*.092*(1-exp(-p*35)),.73+cos(angle)*.27]
 }
 function landscape(c,t){
  if(t<1.3)return;
  if(t>4.94){c.drawImage(night,0,0,1672,941);return}
  layer.clearRect(0,0,1672,941);layer.drawImage(night,0,0,1672,941);
  let edge=point(t,false)[1]+38+120*(1-ease((t-1.3)/.55));
  edge=Math.max(174,edge)-385*ease((t-4.49)/.45);
  layer.save();layer.globalCompositeOperation='destination-in';
  // A feathered wave of light sweeps over branches at different heights.
  const mask=layer.createLinearGradient(0,edge-90,0,edge+129);
  mask.addColorStop(0,'rgba(0,0,0,0)');mask.addColorStop(.45,'rgba(0,0,0,.65)');mask.addColorStop(1,'rgba(0,0,0,1)');
  layer.fillStyle=mask;layer.fillRect(0,0,1672,941);layer.restore();
  c.drawImage(source,0,0)
 }
 function lights(c,t,portrait){
  c.save();c.globalCompositeOperation='lighter';
  if(t>1.03&&t<2.65){
   const r=t-1.03,k=exp(-((r-.36)**2)*9);
   c.save();c.translate(1188,839);c.scale(1,.15);
   beam(c,0,0,530,k);beam(c,0,0,185,k,warm);
   c.globalAlpha=.85*exp(-Math.abs(r-.36)*4);
   c.strokeStyle='#ffda74';c.lineWidth=3.7;c.beginPath();c.arc(0,0,Math.max(1,550*(1-exp(-Math.max(0,r-.25)*4))),0,tau);c.stroke();c.restore()
  }
  const end=Math.min(4.61,t);
  if(t<5.6){
   // Several filaments circle the same flight line. The luminous core leads the mist.
   for(let j=0;j<8;j++){
    const trail=j<3?.59:.77;
    c.beginPath();
    for(let i=0;i<=105;i++){
     const age=i/105*trail,at=end-age;
     if(at<0)break;
     const [x,y]=point(at,portrait),s=age*(j<3?3:34);
     c.lineTo(x+sin(at*10+j*3.3)*s,y+cos(at*9+j*2.3)*s)
    }
    c.lineWidth=[28,9,2.4,1,.7,1.6,1,.9][j];c.strokeStyle=j===2?'#fffadd':'#ffb847';
    let [x,y]=point(end,portrait),[a,b]=point(Math.max(0,end-trail),portrait);
    const gradient=c.createLinearGradient(x,y,a,b+1);
    gradient.addColorStop(0,j===2?'#fffee8':'#ffac32');gradient.addColorStop(1,'#ffac3200');
    c.strokeStyle=gradient;c.globalAlpha=[.055,.19,.94,.5,.5,.6,.62,.51][j]*ease((5.4-t)/.79)*ease(t/.25);
    c.stroke()
   }
   for(let i=0;i<780;i++){
    const [age,v,b,d,q]=sparks[i],life=.48+.85*d,elapsed=age*life,t0=t-elapsed;
    if(t0<0||t0>4.61)continue;
    const [x,y,k]=point(t0,portrait);
    const radius=pow(v,2)*(12+elapsed*112);
    const X=x+sin(tau*b)*radius,Y=y+cos(tau*b)*radius+elapsed*(elapsed*60-43);
    const alpha=(1-age)*k*(.7+.3*cos(t*10+d*45))*ease(t/.24);
    if(i%41===0)star(c,X,Y,2+7*q,alpha);
    else beam(c,X,Y,(1.6+6*q)*k,alpha*1.42,i%12===0?ice:i%3?warm:gold)
   }
   const [x,y,k]=point(end,portrait),a=ease(t/.32)*ease((4.89-t)/.28);
   beam(c,x,y,144*k,a*.75);star(c,x,y,31*k,a,t*.7)
  }
  if(t>1.34&&t<5.8){
   const intensity=ease((t-1.34)/.35)*ease((5.8-t)/1.2);
   const y0=point(end,portrait)[1];
   for(let j=0;j<385;j++){
    const [u,d,z,f,v]=sparks[j];
    const age=(f+t*.77)%1,y=y0-160*age+(z-.48)*135;
    const x=1188+(u-.5)*(Math.max(0,y0-50)*1.18+90)+18*sin(t*3+v*27);
    const a=sin(pi*age)*intensity;
    beam(c,x,y,1.2+5*v,a,j%13===0?ice:j%11===0?pink:warm);
    if(j%22===0)star(c,x,y,6+d*4,a)
   }
  }
  if(t>4.48){
   const u=t-4.61,a=ease((u+.13)/.15)*exp(-Math.max(0,u)*3.5);
   beam(c,1188,82,530,a*.87);beam(c,1188,82,209,a);
   c.save();c.translate(1188,82);c.scale(1,.033);beam(c,0,0,1110,a);c.restore();
   star(c,1188,82,108,a,.25*u);
   if(u>0&&u<2.55){
    for(let i=0;i<480;i++){
     const [v,b,d,z,q]=sparks[i],theta=v*tau,phi=2*b-1;
     const age=u/(.45+q*2.1);if(age>=1)continue;
     const r=(45+d*435)*(1-exp(-u*2.3)),k=1/(1-phi*r*.00085);
     const X=1188+cos(theta)*sqrt(1-phi*phi)*r*k;
     const Y=82+sin(theta)*r*k*sqrt(1-phi*phi)+90*u*u;
     beam(c,X,Y,k*(3+z*8),(1-age)*(.75+.25*cos(u*16+d*20)),i%9===0?ice:i%7===0?pink:warm);
     if(i%19===0)star(c,X,Y,8*k,1-age,u)
    }
   }
  }
  c.restore()
 }
 return {landscape,lights,ease,star}
}
