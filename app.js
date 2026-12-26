'use strict';
// все размеры в мм; план снят со скриншотов, поэтому приблизительный
const ROOMS={
 wood:[['Спальня',0,1745,3630,5370],['',0,5370,2450,7280],['',2650,5370,3475,5510],['Коридор',2550,5510,5090,7280],['',4115,5370,4985,5510],['Кухня',3960,0,7190,5370]],
 tile:[['Санузел',5190,5530,7190,7280],['Комната 5',0,0,3520,1110]]};
const PL=600,PW=100,PACK=20,TW=1200,TH=600,G=1,TPACK=2;
const N=PL/PW,S=Math.SQRT1_2,STEP=N*PW*S,PHASE=-PW*S/2;
const DOOR={x:3062,y:5440,w:825};
let st={wood:[0,0],tile:[[0,0],[0,0]],furn:true};
try{Object.assign(st,JSON.parse(localStorage.getItem('laminat'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('laminat',JSON.stringify(st))}catch(e){}};
const $=id=>document.getElementById(id),cv=$('c'),g=cv.getContext('2d');
let ruler=false,tilt=false,s=1,ox=0,oy=0,drag=null;

// пересекает ли повёрнутая планка прямоугольник комнаты (разделяющие оси)
function hit(p,[,x0,y0,x1,y1]){
  const r=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  return [[1,0],[0,1],[S,S],[-S,S]].every(([ax,ay])=>{
    const a=p.map(q=>q[0]*ax+q[1]*ay),b=r.map(q=>q[0]*ax+q[1]*ay);
    return Math.min(Math.max(...a),Math.max(...b))-Math.max(Math.min(...a),Math.min(...b))>2;
  });
}
function planks(){
  const out=[],[dx,dy]=st.wood,R=110;
  const ux=((dx%(2*STEP))+2*STEP)%(2*STEP), uy=((dy%(2*PW/S))+2*PW/S)%(2*PW/S);
  for(let m=-14;m<=14;m++)for(let k=-R;k<=R+40;k++){
    const x=k+m*N,y=k-m*N;
    for(const [a,b,w,h] of [[x,y,N,1],[x,y+1,1,N]]){
      const p=[[a,b],[a+w,b],[a+w,b+h],[a,b+h]].map(([u,v])=>[(u-v)*S*PW+ux,(u+v)*S*PW+uy]);
      if(p[0][0]<-900||p[0][0]>8100||p[0][1]<-900||p[0][1]>8200)continue;
      if(ROOMS.wood.some(r=>hit(p,r)))out.push([p,((k*7+m*13+w)%5+5)%5]);
    }
  }
  return out;
}
function tiles(i){
  const [,x0,y0,x1,y1]=ROOMS.tile[i],[dx,dy]=st.tile[i],sx=TW+G,sy=TH+G,list=[];
  const bx=x0+((dx%sx)+sx)%sx-sx, by=y0+((dy%sy)+sy)%sy-sy;
  for(let x=bx;x<x1;x+=sx)for(let y=by;y<y1;y+=sy)
    if(Math.min(x+TW,x1)-Math.max(x,x0)>2&&Math.min(y+TH,y1)-Math.max(y,y0)>2)list.push([x,y]);
  const seams=[];for(let x=bx+TW;x<x1-2;x+=sx)if(x>x0+2)seams.push(x);
  return {list,seams};
}
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
function label(t,x,y){
  g.font=`600 ${13/s}px system-ui`;const w=g.measureText(t).width+16/s;
  rect(x-w/2,y-11/s,w,22/s,'#0f1d26e0');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);
}
function clip(rs){g.save();g.beginPath();rs.forEach(r=>g.rect(r[1],r[2],r[3]-r[1],r[4]-r[2]));g.clip()}

function draw(){
  const d=devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;
  cv.width=W*d;cv.height=H*d;
  if(ruler){s=Math.min(W,H)/1800;ox=W/2-DOOR.x*s;oy=H/2-DOOR.y*s}
  else{s=Math.min((W-16)/7490,(H-16)/7580);ox=(W-7190*s)/2;oy=(H-7280*s)/2}
  g.setTransform(d*s,0,0,d*s,d*ox,d*oy);
  rect(-150,-150,7490,7580,'#E8E4DE');
  const P=planks();
  clip(ROOMS.wood);g.lineWidth=4;g.strokeStyle='#6b4a2a';
  for(const [p,t] of P){g.fillStyle=['#c99d6b','#d4aa78','#bf935f','#dbb384','#c6a070'][t];g.beginPath();p.forEach(q=>g.lineTo(q[0],q[1]));g.closePath();g.fill();g.stroke()}
  g.restore();
  const T=ROOMS.tile.map((r,i)=>{
    const t=tiles(i);clip([r]);rect(r[1],r[2],r[3]-r[1],r[4]-r[2],'#2B2118');
    t.list.forEach(([x,y])=>rect(x,y,TW,TH,'#ddc6a2'));g.restore();return t;
  });
  rect(400,-150,2600,90,'#9EC7DC');rect(4300,-150,2500,90,'#9EC7DC');rect(900,1420,1700,180,'#9EC7DC');
  if(st.furn){rect(6590,0,600,4600,'#EFECE6');rect(6680,350,420,520,'#9AA4AA');rect(6660,2700,480,560,'#1F2428')}
  g.lineWidth=2/s;g.strokeStyle='#fff';
  if(ruler){
    g.setLineDash([8/s,6/s]);line(DOOR.x,4500,DOOR.x,6500);g.setLineDash([]);
    const a=DOOR.x-DOOR.w/2,b=DOOR.x+DOOR.w/2;
    line(a,DOOR.y,b,DOOR.y);line(a,DOOR.y-60,a,DOOR.y+60);line(b,DOOR.y-60,b,DOOR.y+60);
    label('82 см',DOOR.x,DOOR.y+190);label('Центр проёма',DOOR.x,4850);
  }else{
    [...ROOMS.wood,...ROOMS.tile].forEach(r=>r[0]&&label(r[0],(r[1]+r[3])/2,(r[2]+r[4])/2));
    T.forEach((t,i)=>{
      const [,x0,y0,x1,y1]=ROOMS.tile[i],y=y0+(y1-y0)*.22,v=t.seams;if(!v.length)return;
      const a=v[0],b=v[v.length-1]+G;
      g.strokeStyle='#08141B';line(x0,y,a,y);line(b,y,x1,y);
      label('≈'+Math.round(a-x0),(x0+a)/2,y);label('≈'+Math.round(x1-b),(b+x1)/2,y);
    });
  }
  const packs=Math.ceil(P.length/PACK),tc=T.map(t=>t.list.length);
  $('info').textContent=`Ламинат: ${P.length} планок, ${packs} пачек · Плитка: ${tc[0]+tc[1]} шт`;
  if(!$('sheet').hidden)$('sheet').innerHTML=`<b>Напольные покрытия</b> <button onclick="sheet.hidden=true" style="float:right">×</button>
  <div class="m"><b>Дуб Нордик</b><br>Английская ёлочка, 600 × 100 × 9 мм<div class="big">${P.length} планок · ${packs} пачек</div>${PACK} планок в пачке. Обрезки повторно не учтены.</div>
  <div class="m"><b>Сланец 60 × 120</b><br>Прямая раскладка, шов 1 мм${ROOMS.tile.map((r,i)=>`<div>${r[0]}: ${tc[i]} плиток, ${Math.ceil(tc[i]/TPACK)} пачек</div>`).join('')}</div>
  <button id="rst" style="margin-top:10px">Сбросить раскладку</button>`;
  const rs=$('rst');if(rs)rs.onclick=()=>{st.wood=[0,0];st.tile=[[0,0],[0,0]];save();draw()};
}
cv.onpointerdown=e=>{
  if(tilt)return;
  const x=(e.offsetX-ox)/s,y=(e.offsetY-oy)/s;
  const i=ROOMS.tile.findIndex(r=>x>=r[1]&&x<=r[3]&&y>=r[2]&&y<=r[4]);
  drag={v:i<0?st.wood:st.tile[i],x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);
};
cv.onpointermove=e=>{
  if(!drag)return;
  drag.v[0]+=(e.clientX-drag.x)/s;drag.v[1]+=(e.clientY-drag.y)/s;drag.x=e.clientX;drag.y=e.clientY;
  if(!drag.raf)drag.raf=requestAnimationFrame(()=>{if(drag)drag.raf=0;draw()});
};
cv.onpointerup=cv.onpointercancel=()=>{drag=null;save();draw()};
$('bF').onclick=e=>{st.furn=!st.furn;e.target.classList.toggle('on',st.furn);save();draw()};
$('bR').onclick=e=>{ruler=!ruler;e.target.classList.toggle('on',ruler);draw()};
$('bC').onclick=()=>{st.wood[0]=(DOOR.x-PHASE)%STEP;save();draw()};
$('b3').onclick=e=>{tilt=!tilt;e.target.classList.toggle('on',tilt);$('view').classList.toggle('tilt',tilt)};
$('bS').onclick=()=>{$('sheet').hidden=!$('sheet').hidden;draw()};
$('bF').classList.toggle('on',st.furn);
addEventListener('resize',draw);draw();
