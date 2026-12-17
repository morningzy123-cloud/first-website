
window.startGlobe = function(root,markets,go){
const $=s=>root.querySelector(s);
const loc=markets.map(m=>m.xy),countries=markets.map(m=>m.name);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pi=Math.PI,tau=2*pi,rad=pi/180;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const state={market:-1,mode:0,play:!reduced,zoom:false};
const theme={speed:.55,paths:true,hot:'#1462ff',stars:true};
const power=$('#oc-play'),world=$('.world'),sky=$('.sky'),earth=$('.earth'),light=$('.light'),paint=earth.getContext('2d',{alpha:false}),fx=light.getContext('2d');
const baseAngle=79,tilt=16*rad,roll=-.16,cs=Math.cos(tilt),sn=Math.sin(tilt),cr=Math.cos(roll),sr=Math.sin(roll);
const target=()=>state.market<0?(state.zoom?88:baseAngle):loc[state.market][0]-7;
let angle=target(),W,H,R,X,Y,n,small,pixels,u,v,shade,keyMap,tex,focus=null,time=0,active=true,drag=null,rest=0,burst=0,camera=0,opened=-1;
const texture=new Image();
const skyLayer=sky.getContext('2d');
const pts=loc.map(([lon,lat])=>({lon:lon*rad,lat:lat*rad}));
const point=(lon,lat,r=1)=>{
 const a=lon-angle*rad,c=Math.cos(lat),b=Math.sin(lat),x=c*Math.sin(a),z=c*Math.cos(a),y=sn*z-cs*b;
 return [X+R*r*(x*cr-y*sr),Y+R*r*(x*sr+y*cr),r*(z*cs+b*sn)]
};
const shine=(ctx,x,y,r,stops)=>{
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 stops.forEach(([d,color])=>g.addColorStop(d,color));
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
};
const resizeCanvas=(c,w,h,k)=>{
 c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').setTransform(k,0,0,k,0,0)
};
function skyPaint(){
 const ctx=skyLayer;
 ctx.clearRect(0,0,W,H);
 let seed=881282;
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 ctx.save();
 shine(ctx,X+R*.12,Y+R*.23,R*1.28,[[0,'#2566db80'],[.61,'#306dde65'],[.8,'#467ded2a'],[1,'#4e94ff00']]);
 shine(ctx,X-R*.48,Y-R*.56,R*.91,[[0,'#fff'],[.62,'#ffffff9e'],[1,'#ffffff00']]);
 if(theme.stars){
 for(let j=0;j<W*H*.00155;j++){
 const x=random()*W,y=random()*H;
 ctx.globalAlpha=(.12+random()**4*.85)*(small?1:clamp(x/W*1.8,.2,1));
 ctx.fillStyle='#5e9ce1';let len=.25+random()**4*.95;ctx.beginPath();ctx.arc(x,y,len*.64,0,tau);ctx.fill();
 if(j%31===0)shine(ctx,x,y,4.6,[[0,'#b5d8ffbb'],[.26,'#87b5ff3b'],[1,'#447aff00']]);
 }
 }
 ctx.globalAlpha=1;
 const ax=X-R*.63,ay=Y-R*.775;
 let g=ctx.createRadialGradient(X,Y,R*.978,X,Y,R*1.305);
 [[0,'#fff'],[.065,'#ffffff93'],[.23,'#ffffff20'],[1,'#ffffff00']].forEach(([d,c])=>g.addColorStop(d,c));ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 shine(ctx,ax,ay,R*.46,[[0,'#fff'],[.26,'#ffffffe2'],[1,'#ffffff00']]);
 ctx.restore()
}
function sphereMath(){
 const r=n/2,data=pixels=paint.createImageData(n,n);u=new Int32Array(n*n);v=new Uint32Array(n*n);shade=new Uint8Array(n*n);keyMap=new Uint32Array(65536);
 const d=data.data;
 for(let i=0;i<256;i++){
 const lum=i/255;
 for(let q=0;q<256;q++){
 const city=clamp((q-108)/147,0,1),m=clamp(q/22,0,1),land=q>106?48:q;
 const h=Math.pow(lum,.79),sea=1-m;
 const relief=(land-44)*.84;
 let a=sea*(30+100*h)+m*(150+97*h+relief-city*66);
 let b=sea*(95+91*h)+m*(184+66*h+relief*.71-city*39);
 let c=sea*(185+60*h)+m*(222+32*h+relief*.46-city*7);
 keyMap[i*256+q]=(255<<24)|(Math.min(c,255)<<16)|(Math.min(b,255)<<8)|Math.min(a,255)
 }}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 const i=x+y*n,px=(x+.5-r)/r,py=(y+.5-r)/r,z=Math.sqrt(Math.max(0,1-px*px-py*py)),dx=px*cr+py*sr,dy=py*cr-px*sr;
 const b=z*sn-dy*cs;
 u[i]=Math.floor((.5+Math.atan2(dx,dy*sn+z*cs)/tau)*4096*256);
 v[i]=clamp(Math.floor((.5-Math.asin(b)/pi)*2048),0,2047)*4096;
 const direct=-.5*px-.67*py+z*.33;
 shade[i]=clamp((.46+direct*.53+Math.pow(1-z,3)*.13)*255,0,255);
 const rim=Math.pow(1-z,3),a=(1-px*.63-py*.775)*.5,bloom=.08+.92*a**3,sheen=Math.exp(-Math.max(0,z*z)*64),core=Math.exp(-Math.max(0,z*z)*240),sun=Math.exp(-Math.abs(1-a)*85);
 const shine=(.38+.55*bloom)*(125*rim+115*sheen+116*core+sun*120*rim);
 d[4*i]=shine;d[4*i+1]=shine*.91;d[4*i+2]=shine*.57;d[4*i+3]=255
 }
 const buf=new Uint32Array(data.data.buffer);baseLight=buf.slice();surface=buf;
}
let baseLight,surface,lastAngle=Infinity;
function paintEarth(){
 if(!tex||!pixels||angle===lastAngle)return;
 lastAngle=angle;
 const off=Math.floor(angle/360*1048576),len=n*n;
 for(let i=0;i<len;i++){
 const px=u[i]+off,j=px>>8,y=v[i],a=tex[y+(j&4095)],b=tex[y+((j+1)&4095)];
 const color=keyMap[(shade[i]<<8)+a+(((b-a)*(px&255))>>8)],shine=baseLight[i];
 if(!(shine&16777215)){surface[i]=color;continue}
 const red=(color&255)+(shine&255),green=(color&65280)+(shine&65280),blue=(color&16711680)+(shine&16711680);
 surface[i]=-16777216|Math.min(red,255)|Math.min(green,65280)|Math.min(blue,16711680)
 }
 paint.putImageData(pixels,0,0)
}
let close=state.zoom?1:0,zooming=null,rise=null;
const offset=()=>state.market<0?0:Math.max(0,Math.sin(tilt-loc[state.market][1]*rad));
let dy=offset();
function position(){
 const rad0=small?Math.min(W*.42,H*.435):Math.min(W*.239,H*.449);
 const rad1=small?W*.56:W*.418,center0=small?W*.5:W*.718;
 const bias=dy;
 R=rad0+(rad1-rad0)*close;
 X=center0+((small?.52:.838)*W-center0)*close;
 const y0=small?.493:.49,y1=(small?.62:.71)-bias*.54;
 Y=H*(y0+(y1-y0)*close);
 Object.assign(earth.style,{left:(X-R)+'px',top:(Y-R)+'px',width:2*R+'px',height:2*R+'px'});
 skyPaint()
}
function layout(){
 W=world.clientWidth;H=world.clientHeight;if(!W||!H)return;
 small=W<=720;
 const k=Math.min(2,Math.max(1.6,devicePixelRatio||1));
 resizeCanvas(sky,W,H,k);resizeCanvas(light,W,H,k);
 position();
 n=Math.round(Math.min(845,2*R*k));earth.width=earth.height=n;
 lastAngle=Infinity;sphereMath();paintEarth();updateLabels();animateLayers();
}
texture.onload=()=>{
 const c=document.createElement('canvas');c.width=4096;c.height=2048;
 const ctx=c.getContext('2d');ctx.drawImage(texture,0,0);
 const data=ctx.getImageData(0,0,4096,2048).data;tex=new Uint8Array(4096*2048);
 for(let i=0;i<tex.length;i++)tex[i]=data[i*4];
 c.width=c.height=1;paintEarth();animateLayers();
 if(!state.mode&&state.play&&!state.zoom&&state.market<0&&!drag&&!focus){
 close=.25;angle=106;
 const start=performance.now();
 zooming={from:.25,start,duration:1650};
 focus={from:angle,start,duration:1650,diff:target()-angle,q:0,intro:true};
 root.dataset.zoom=true;position();paintEarth();animateLayers()
 }
};
const connect=[[4,0,.28],[4,1,.22],[4,2,.17],[4,3,.16]];
const routes=connect.map(([from,to,alt])=>{
 const vector=i=>{let {lon:a,lat:b}=pts[i];return [Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)]};
 const a=vector(from),b=vector(to);
 return Array.from({length:85},(_,i)=>{
 let t=i/84,p=a.map((x,j)=>(1-t)*x+t*b[j]);
 return [Math.atan2(p[1],p[0]),Math.atan2(p[2],Math.hypot(p[0],p[1])),1+4*t*(1-t)*alt]
 })
});
const strokeLine=(p,c,w)=>{
 fx.beginPath();fx.lineWidth=w;fx.strokeStyle=c;
 for(let i=0;i<p.length;i++){const v=p[i];if(!v)continue;
 if(i&&p[i-1])fx.lineTo(v[0],v[1]);else fx.moveTo(v[0],v[1])}
 fx.stroke()
};
const circle=(x,y,r,c,w=0)=>{
 fx.beginPath();fx.arc(x,y,r,0,tau);
 if(w){fx.strokeStyle=c;fx.lineWidth=w;fx.stroke()}else{fx.fillStyle=c;fx.fill()}
};
function stream(path,phase,strength){
 const p=phase*path.length;
 let i=Math.floor(p),a=path[i],b=path[i+1];if(!a||!b)return;
 let x=a[0]+(b[0]-a[0])*(p-i),y=a[1]+(b[1]-a[1])*(p-i);
 fx.save();fx.globalAlpha*=strength;
 const part=path.slice(Math.max(0,i-13),i+1);part.push([x,y]);
 if(part[0]){
 const g=fx.createLinearGradient(part[0][0],part[0][1],x,y);g.addColorStop(0,'#5390ff00');g.addColorStop(.8,'#2155ffd4');g.addColorStop(1,'#164fff');
 strokeLine(part,g,1.15)
 }
 shine(fx,x,y,7,[[0,'#e0f3ff'],[.22,'#6aa4ff8c'],[1,'#368eff00']]);circle(x,y,1.35,'#fff');fx.restore()
}
function orbitTrail(back,angle,r,tilt,strength,phase){
 const c=Math.cos(angle),s=Math.sin(angle);
 const p=Array.from({length:191},(_,i)=>{
 const a=(i/190+(back?1:0))*pi,x=r*Math.cos(a),y=r*tilt*Math.sin(a);
 if(back&&x*x+y*y<R*R)return null;
 return [X+x*c-y*s,Y+x*s+y*c]
 });
 fx.save();fx.globalAlpha=strength;
 const grad=fx.createLinearGradient(X-r*c,Y-r*s,X+r*c,Y+r*s);
 grad.addColorStop(0,'#0a55ee40');grad.addColorStop(.18,'#397be6d0');grad.addColorStop(.52,'#ffffffbc');grad.addColorStop(.85,'#3262dc99');grad.addColorStop(1,'#3876f670');
 strokeLine(p,grad,.72);
 if(!back)stream(p,phase,.94);
 fx.restore()
}
const nodeData=pts.map((o,i)=>{
 const holder=document.createElement('div');holder.className='node';
 holder.innerHTML=`<button class="label" data-place="${i}"></button>`;$('.places').append(holder);
 return {holder,button:holder.firstChild}
});
function animateLayers(){
 if(!W||!H||state.mode||stopped)return;
 fx.clearRect(0,0,W,H);
 const t=time;
 if(theme.paths){
 for(const back of [true,false]){
 orbitTrail(back,-.39,R*1.455,.325,.82,(t*.074+.67)%1);
 orbitTrail(back,-.39,R*1.495,.355,.31,(t*.054+.3)%1)
 }
 routes.forEach((route,j)=>{
 const p=route.map(([a,b,r])=>{
 const q=point(a,b,r);
 return q[2]<0&&Math.hypot(q[0]-X,q[1]-Y)<R?null:q
 });
 fx.save();
 const hi=state.market>=0&&connect[j].slice(0,2).includes(state.market);
 fx.globalAlpha=hi?.89:.55;
 strokeLine(p,hi?'#1845e3':'#2162e7ce',hi?1.25:.94);
 stream(p,(j*.278+t*(.112+.027*(j%4)))%1,.95);
 fx.restore()
 })
 }
 const ax=X-R*.63,ay=Y-R*.775;
 fx.save();fx.globalAlpha=.81+.12*Math.sin(time*1.4);
 shine(fx,ax,ay,R*.24,[[0,'#ffffffe8'],[.48,'#ffffff70'],[1,'#ffffff00']]);
 fx.translate(ax,ay);fx.rotate(-.2);fx.scale(1,.018);
 shine(fx,0,0,R*.66,[[0,'#cdeaff9a'],[.36,'#72a8fd35'],[1,'#426ff900']]);fx.restore();
 const centers=pts.map(p=>point(p.lon,p.lat));
 const prime=state.market===-1?4:state.market;
 const order=[prime,...[0,1,2,3,4].filter(i=>i!==prime)];
 const boxes=[];let count=0;
 for(const i of order){
 const {holder,button}=nodeData[i],a=centers[i],[x,y,z]=a;
 const is=prime===i,hot=is?theme.hot:'#135aff';
 if(z<.035){holder.style.display='none';continue}
 fx.save();fx.globalAlpha=clamp((z-.035)*6,0,1);
 const pulse=(time*.48+i*.21)%1;
 const r=is?7:4;
 shine(fx,x,y,r*4,[[0,hot],[.33,hot+'72'],[1,hot+'00']]);
 circle(x,y,is?8:5.8,'#ffffff');circle(x,y,is?5.5:3.8,hot);circle(x,y,r+4,hot+'ea',1);
 fx.globalAlpha*=1-pulse;circle(x,y,r+3+pulse*(is?20:10),hot,1);
 fx.restore();
 const w=nodeData[i].width||72,h=nodeData[i].height||26;
 const xdir=x>X?1:-1,dir=i===2||i===4?1:-1,dx=is?R*.1+7:12,dy=is?R*.13+4:3;
 let pos=null;
 if(z>.17&&count<(small?4:4)&&(!focus||focus.intro||Math.abs(focus.diff)<40||focus.q>.84)){
 for(let [sx,sy] of [[xdir,dir],[-xdir,dir],[xdir,-dir],[-xdir,-dir]]){
 let l=x+(sx>0?dx:-dx-w),u=y+(sy>0?dy:-dy-h);
 const minX=small?6:W*.426;
 if(l<minX||l+w>W-9||u<(small?7:H*.06)||u+h>H-(small?8:32))continue;
 if(boxes.some(b=>l+w>b[0]-6&&l<b[2]+6&&u+h>b[1]-6&&u<b[3]+6))continue;
 if(centers.some(([tx,ty,tz],k)=>k!==i&&tz>0&&tx>l-9&&tx<l+w+9&&ty>u-9&&ty<u+h+9))continue;
 pos=[l,u,sx,sy];break
 }}
 if(!pos){holder.style.display='none';continue}
 const [l,top,sx,sy]=pos;
 boxes.push([l,top,l+w,top+h]);count++;
 if(is){
 const ex=l+(sx>0?0:w),ey=top+(sy>0?h*.27:h*.76);
 strokeLine([[x,y],[ex-9*sx,ey],[ex,ey]],hot+'ca',.85)
 }
 holder.style.display='block';holder.style.transform='translate3d('+Math.round(l)+'px,'+Math.round(top)+'px,0)';
 holder.style.opacity=clamp((z-.17)*7,0,1)
 }
}
function updateLabels(){
 nodeData.forEach(({holder,button},i)=>{
  holder.style.display='block';button.textContent=countries[i];button.className='label'+(i===4?' origin':'');
  button.setAttribute('aria-label','查看'+countries[i]+(i===4?'出发的航线':'市场'));
 });
 nodeData.forEach(n=>{n.width=n.button.offsetWidth;n.height=n.button.offsetHeight})
}
let raf=0,stopped=false,suspended=false;
let frame=0;
function tick(now){
 if(stopped)return;raf=requestAnimationFrame(tick);
 if(suspended||document.hidden||state.mode){frame=now;return}
 const ms=now-frame;
 if(ms<31||!focus&&!drag&&!state.play&&!burst&&!zooming&&!rise)return;
 frame=now;
 const dt=Math.min(.16,ms*.001);
 if(state.play)time+=dt*theme.speed;
 if(rise){
 const z=clamp((now-rise.start)/rise.duration,0,1);
 dy=rise.from+(rise.to-rise.from)*z*z*(3-2*z);
 if(z===1)rise=null;
 if(!zooming)position()
 }
 if(zooming){
 const z=clamp((now-zooming.start)/(zooming.duration||1100),0,1);
 close=zooming.from+(Number(state.zoom)-zooming.from)*(z*z*(3-2*z));
 if(z>=1){zooming=null;root.dataset.zoom=state.zoom;layout()}else position();
 }
 if(focus){
 const s=clamp((now-focus.start)/focus.duration,0,1);
 focus.q=s;angle=focus.from+focus.diff*(s<.5?4*s*s*s:1-4*(1-s)**3);
 if(s>=1){focus=null;rest=0}
 }else if(!drag&&Math.abs(camera)>.04){
 angle+=camera;camera*=.86
 }else if(state.play&&!drag&&now>rest){
 if(state.market===-1)angle=(angle+dt*(state.zoom?3.25:4.6)*theme.speed)%360;
 else angle+=Math.cos(time*.32)*dt*1.85*theme.speed
 }
 if(!drag&&!focus&&burst)burst--;
 paintEarth();animateLayers()
}
function fly(){
 if(state.mode){focus=null;zooming=null;rise=null;angle=target();dy=offset();close=Number(state.zoom);return}
 const diff=((target()-angle)%360+540)%360-180;
 camera=0;
 if(!state.play){angle=target();dy=offset();position();focus=null;rise=null;paintEarth();animateLayers();return}
 focus={from:angle,start:performance.now(),diff,duration:650+Math.abs(diff)*4,q:0};
 if(state.zoom&&dy!==offset()){rise={from:dy,to:offset(),duration:focus.duration,start:focus.start}}
 else{dy=offset();rise=null}
}
world.onpointerdown=e=>{
 if(e.target.closest('button'))return;state.market=-1;
 world.setPointerCapture(e.pointerId);drag={x:e.clientX,start:e.clientX};focus=null;camera=0
};
world.onpointermove=e=>{
 if(!drag)return;
 camera=-(e.clientX-drag.x)*64/R;angle+=camera;drag.x=e.clientX;burst=2
};
world.onpointerup=world.onpointercancel=e=>{
 if(!drag)return;
 if(e.type!=="pointercancel"&&Math.abs(drag.start-drag.x)<4){
 const b=world.getBoundingClientRect();
 const idx=pts.findIndex(p=>{const [x,y,z]=point(p.lon,p.lat);return z>0&&Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y)<18});
 if(idx>=0)selectCountry(idx)
 }
 rest=performance.now()+700;drag=null;if(!state.play)camera=0;burst=2
};
function selectCountry(i){go(markets[i].code)}
$('.places').addEventListener('click',e=>{const b=e.target.closest('button');if(b)selectCountry(+b.dataset.place)});
function syncPlay(){
 power.setAttribute('aria-label',state.play?'暂停地球动效':'播放地球动效');
 power.title=power.ariaLabel;power.innerHTML=icon(state.play?'pause':'play',16);
}
power.onclick=()=>{state.play=!state.play;focus=null;rest=0;camera=0;syncPlay()};
const reset=$('#oc-reset');
reset.onclick=()=>{state.market=-1;zooming=null;close=0;position();fly()};
world.addEventListener('lostpointercapture',()=>{if(drag){drag=null;camera=0;rest=0}});
const observer=new ResizeObserver(()=>{if(!stopped&&world.clientWidth&&(W!==world.clientWidth||H!==world.clientHeight))layout()});
observer.observe(world);
const io=new IntersectionObserver(([e])=>{suspended=!e.isIntersecting});
io.observe(world);
document.fonts.ready.then(()=>{if(!stopped){updateLabels();animateLayers()}});
syncPlay();layout();texture.src=window.airTexture;raf=requestAnimationFrame(tick);
return {stop(){stopped=true;cancelAnimationFrame(raf);observer.disconnect();io.disconnect();texture.onload=null},resume(){state.market=-1;focus=null;rest=performance.now()+700},focus(code){if(!state.play)return;state.market=markets.findIndex(x=>x.code===code);fly()}};
};

