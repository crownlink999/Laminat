'use strict';
// мм. Комната: [название, x, y, ширина, длина, материал, укладка]; дверь: [комната, стена t/r/b/l, отступ, ширина]
const T=120,H=400;
const MAT={lam:['Ламинат 1290×193',1290,193,8,0,'#c99d6b'],par:['Ламинат ёлочка 600×100',600,100,20,0,'#d2a672'],
 tleaf:['Плитка «Лепестки» 60×60',600,600,4,2,'#eee','tile-leaf.jpg'],tmarb:['Плитка белый мрамор 120×60',1200,600,2,2,'#e6e4e1','tile-marble.jpg'],tterr:['Плитка терраццо 60×60',600,600,4,2,'#8d8f95','tile-terrazzo.jpg'],
 t6060:['Плитка 60×60',600,600,4,2,'#cfc8bc'],t12060:['Плитка 120×60',1200,600,2,2,'#ddc6a2'],t4545:['Плитка 45×45',450,450,7,2,'#bfc5c6'],t3060:['Плитка 30×60',600,300,8,2,'#d6d2cb'],own:['Свой размер',800,800,3,2,'#c8b7a6']};
const PAT={herring:'Ёлочка английская',chev45:'Французская (шеврон 45°)',chev60:'Венгерская (шеврон 60°)',double:'Двойная ёлочка',third:'Вразбежку 1/3',half:'Вразбежку 1/2',straight:'Прямая'};
const DIR={0:'Обычно',90:'Повернуть',45:'По диагонали'},WET=/Ванн|Туалет|Сануз|Лодж|Балк|Вход/;
const R=(n,x,y,w,h,m='lam',p='herring')=>[n,x,y,w,h,m,p];
const wet=(n,x,y,w,h)=>R(n,x,y,w,h,'t6060','straight');
const TPL={
 'Мой объект 1 · 87 м²':{r:[R('Прихожая',6020,2000,2840,5970),R('Кухня',1850,8090,5880,3210),R('Гостиная',0,3330,5900,4640),R('Спальня',0,0,5900,3210),wet('Санузел',6320,0,2540,1880)],
  d:[[0,'t',400,800],[0,'l',200,900],[0,'l',2000,900],[1,'t',4500,1200]]},
 'Мой объект 2 · 82 м²':{r:[R('Комната',0,2390,6430,3330),R('Коридор',6550,2390,3280,3330),R('Коридор',8780,0,2280,2390),R('Коридор',9830,2390,1230,1080),R('Коридор',11060,1640,1550,1830),wet('Туалет',11180,0,1430,1520),R('Спальня',12730,0,5300,2720),R('Кухня-гостиная',13680,2840,5900,2880),R('Кухня-гостиная',12730,2840,950,980),wet('Санузел',9950,3590,1790,2130),wet('Санузел',11740,4020,1870,1700)],
  d:[[1,'l',900,900],[5,'b',300,700],[4,'r',100,900],[4,'r',1220,600],[3,'b',200,800]]},
 '2-комн. раздельная':{r:[R('Зал',0,0,3400,5200),R('Спальня',6340,0,3000,4200),R('Кухня',3520,0,2700,3000),R('Коридор',3520,3120,2700,2080),wet('Ванная',6340,4320,1700,1500),wet('Туалет',8160,4320,1180,1500)],
  d:[[0,'r',3600,900],[1,'l',3300,800],[2,'b',900,800],[3,'b',800,900],[4,'l',300,700],[4,'r',400,600]]},
 '2-комн. евро (кухня-гостиная)':{r:[R('Кухня-гостиная',0,0,4600,5000),R('Спальня 1',4720,0,3200,3600),R('Спальня 2',8040,0,2800,3600),R('Коридор',4720,3720,4000,1280),wet('Санузел',8840,3720,2000,1900)],
  d:[[0,'r',3900,900],[1,'b',300,800],[2,'b',100,600],[3,'b',1500,900],[4,'l',300,700]]},
 '2-комн. компактная':{r:[R('Зал',0,0,3100,4400),R('Спальня',3220,0,2700,3200),R('Прихожая',3220,3320,1500,2400),wet('Санузел',4840,3320,1700,2000),R('Кухня',0,4520,3100,2200)],
  d:[[0,'r',3400,800],[1,'b',200,800],[2,'r',300,700],[4,'r',300,800],[2,'b',300,900]]},
 '1-комн.':{r:[R('Спальня',0,1230,3500,5400),R('Кухня',3620,0,3200,5000),R('Коридор',3620,5120,1400,1900),wet('Санузел',5140,5120,1900,1800),wet('Лоджия',0,0,3500,1110)],
  d:[[0,'r',4200,820],[1,'b',300,900],[2,'b',250,900],[3,'l',500,700],[4,'r',150,750]]},
 'Пустой план':{r:[R('Комната 1',0,0,4000,3000)],d:[]}};
const ENTRY={'Мой объект 1 · 87 м²':[wet('Вход',7560,3300,1300,1400),'r'],'Мой объект 2 · 82 м²':[wet('Вход',8780,600,1300,1400),'l']};
for(const [n,[z,side]] of Object.entries(ENTRY)){TPL[n].d.push([TPL[n].r.length,side,200,1000]);TPL[n].r.push(z)}
// пол комнаты без плитки у входа
const floorRects=r=>WET.test(r[0])?[box(r)]:st.r.filter(q=>/Вход/.test(q[0])).reduce((a,q)=>a.flatMap(x=>sub(x,box(q))),[box(r)]);
const areaOf=r=>floorRects(r).reduce((a,[x0,y0,x1,y1])=>a+(x1-x0)*(y1-y0),0)/1e6;
const copy=o=>JSON.parse(JSON.stringify(o)),$=id=>document.getElementById(id);
let st={name:Object.keys(TPL)[0],...copy(Object.values(TPL)[0]),off:{},own:[800,800,3],m:'par',p:'herring',dir:0,wet:'tleaf',price:{},res:5};
try{Object.assign(st,JSON.parse(localStorage.getItem('laminat4'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('laminat4',JSON.stringify(st))}catch(e){}};
const cv=$('c'),g=cv.getContext('2d');
let tab='',sel=0,tilt=false,s=.05,ox=0,oy=0,drag=null,under=null,underW=10000,groups={};
const mat=k=>k==='own'?['Свой размер',st.own[0],st.own[1],st.own[2],2,'#c8b7a6']:MAT[k];
const box=r=>[r[1],r[2],r[1]+r[3],r[2]+r[4]];
function doorRect([i,side,at,w]){
  const [a,b,c,d]=box(st.r[i]);
  return side==='t'?[a+at,b-T,a+at+w,b]:side==='b'?[a+at,d,a+at+w,d+T]:side==='l'?[a-T,b+at,a,b+at+w]:[c,b+at,c+T,b+at+w];
}
function sub(a,h){
  const x0=Math.max(a[0],h[0]),y0=Math.max(a[1],h[1]),x1=Math.min(a[2],h[2]),y1=Math.min(a[3],h[3]);
  if(x0>=x1||y0>=y1)return[a];
  return [[a[0],a[1],a[2],y0],[a[0],y1,a[2],a[3]],[a[0],y0,x0,y1],[x1,y0,a[2],y1]].filter(r=>r[2]-r[0]>1&&r[3]-r[1]>1);
}
function walls(){
  let w=[];for(const r of st.r){const [a,b,c,d]=box(r);w.push([a-T,b-T,c+T,b],[a-T,d,c+T,d+T],[a-T,b,a,d],[c,b,c+T,d])}
  for(const h of [...st.d.map(doorRect),...st.r.map(box)])w=w.flatMap(q=>sub(q,h));
  return w.sort((p,q)=>p[3]-q[3]);
}
// элементы укладки, покрывающие прямоугольники rs
function lay(mk,pk,rs){
  const [,L,W,,gap]=mat(mk),[dx,dy]=st.off[mk+pk]||[0,0],l=L+gap,w=W+gap;
  const ang=((pk==='herring'||pk==='double'?45:0)+(gap?0:ANG))*Math.PI/180,C=Math.cos(ang),S=Math.sin(ang),out=[];
  const q=rs.flatMap(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]]).map(([x,y])=>[(x-dx)*C+(y-dy)*S,(y-dy)*C-(x-dx)*S]);
  const range=a=>[Math.min(...a),Math.max(...a)];
  const add=(u,v,a,b)=>poly([[u,v],[u+a,v],[u+a,v+b],[u,v+b]]);
  const poly=pts=>{
    const p=pts.map(([x,y])=>[x*C-y*S+dx,x*S+y*C+dy]);
    const nrm=i=>[p[i][1]-p[i+1][1],p[i+1][0]-p[i][0]].map((v,_,a)=>v/Math.hypot(...a));
    const axes=[[1,0],[0,1],nrm(0),nrm(1)];
    if(rs.some(([x0,y0,x1,y1])=>axes.every(([i,j])=>{
      const m=p.map(t=>t[0]*i+t[1]*j),n=[x0*i+y0*j,x1*i+y0*j,x1*i+y1*j,x0*i+y1*j];
      return Math.min(Math.max(...m),Math.max(...n))-Math.max(Math.min(...m),Math.min(...n))>2;
    }))){
      // доля длины доски, нужная на этот кусок (для прямой укладки досок)
      p.f=1;
      if(!gap&&['straight','half','third'].includes(pk)&&ANG!==45){
        const a=ANG===90?1:0,b=1-a,range=i=>[Math.min(...p.map(t=>t[i])),Math.max(...p.map(t=>t[i]))],[u0,u1]=range(a),[v0,v1]=range(b);
        const c=rs.map(r=>[Math.max(r[a],u0),Math.min(r[a+2],u1),Math.min(r[b+2],v1)-Math.max(r[b],v0)]).filter(t=>t[1]>t[0]&&t[2]>2);
        p.f=Math.min(1,(Math.max(...c.map(t=>t[1]))-Math.min(...c.map(t=>t[0])))/L);
      }
      out.push(p);
    }
  };
  if(pk==='herring'||pk==='double'){
    const n=pk==='double'?2:1,v2=w*n;
    const [m0,m1]=range(q.map(([x,y])=>(x-y)/(2*l))),[k0,k1]=range(q.map(([x,y])=>(x+y)/(2*v2))),e=Math.ceil(l/v2)+2;
    for(let m=Math.floor(m0)-2;m<=m1+2;m++)for(let k=Math.floor(k0)-e;k<=k1+e;k++){
      const x=k*v2+m*l,y=k*v2-m*l;
      for(let j=0;j<n;j++){add(x,y+j*w,L,W);add(x+j*w,y+v2,W,L)}
    }
  }else if(pk==='chev45'||pk==='chev60'){
    const th=(pk==='chev45'?45:30)*Math.PI/180,cw=L*Math.cos(th),h=w/Math.cos(th),d=cw*Math.tan(th);
    const [x0,x1]=range(q.map(t=>t[0])),[y0,y1]=range(q.map(t=>t[1]));
    for(let i=Math.floor(x0/cw)-1;i*cw<x1;i++)for(let j=Math.floor((y0-d)/h)-1;j*h<y1+d;j++){
      const up=i&1,a=j*h+(up?d:0),b=j*h+(up?0:d),t=h-gap;
      poly([[i*cw,a],[(i+1)*cw,b],[(i+1)*cw,b+t],[i*cw,a+t]]);
    }
  }else{
    const f=pk==='half'?.5:pk==='third'?1/3:0,[x0,x1]=range(q.map(t=>t[0])),[y0,y1]=range(q.map(t=>t[1]));
    for(let j=Math.floor(y0/w)-1;j*w<y1;j++){
      const sh=(((j*f)%1)+1)%1*l;
      for(let i=Math.floor((x0-sh)/l)-1;i*l+sh<x1;i++)add(i*l+sh,j*w,L,W);
    }
  }
  return out;
}
const IMG={};for(const m of Object.values(MAT))if(m[6]){IMG[m[6]]=new Image();IMG[m[6]].onload=()=>draw();IMG[m[6]].src=m[6]}
let ANG=0,rot=null,zoom=1,panx=0,pany=0,M=new DOMMatrix(),r90=false;
// угол узора, при котором он на экране стоит вертикально
const vert=()=>((['straight','half','third'].includes(st.p)?90:0)+(r90?90:0))%180;
function draw(){
  const dpr=devicePixelRatio||1,W=cv.clientWidth,Hc=cv.clientHeight;if(!W||!Hc)return;cv.width=W*dpr;cv.height=Hc*dpr;
  const all=st.r.map(box),x0=Math.min(...all.map(a=>a[0]))-T,y0=Math.min(...all.map(a=>a[1]))-T,x1=Math.max(...all.map(a=>a[2]))+T,y1=Math.max(...all.map(a=>a[3]))+T;
  const bw=x1-x0,bh=y1-y0,k=tilt?.75:1;
  r90=rot??((bw>bh*1.15&&Hc>W)||(bh>bw*1.15&&W>Hc));
  ANG=st.ang??vert();
  const vw=r90?bh:bw,vh=(r90?bw:bh)*k+(tilt?H:0);
  s=Math.min((W-12)/vw,(Hc-12)/vh)*zoom;
  M=new DOMMatrix().translate(W/2+panx,Hc/2+pany+(tilt?H*s/2:0)).scale(s,s*k).rotate(r90?90:0).translate(-(x0+x1)/2,-(y0+y1)/2);
  g.setTransform(new DOMMatrix().scale(dpr,dpr).multiply(M));
  if(under)g.drawImage(under,0,0,underW,underW*under.height/under.width);
  groups={};
  st.r.forEach((r,i)=>(groups[WET.test(r[0])?st.wet+'|straight':st.m+'|'+st.p]??=[]).push(i));
  for(const key in groups){
    const ids=groups[key],[mk,pk]=key.split('|'),m=mat(mk),img=IMG[m[6]];
    const rs=[...ids.flatMap(i=>floorRects(st.r[i])),...st.d.filter(d=>ids.includes(d[0])).map(doorRect)];
    const P=lay(mk,pk,rs),bins=[];
    P.map(p=>p.f).sort((a,b)=>b-a).forEach(f=>{const i=bins.findIndex(v=>v+f<=1.001);if(i<0)bins.push(f);else bins[i]+=f});
    groups[key]={ids,n:bins.length};
    g.save();g.beginPath();rs.forEach(a=>g.rect(a[0],a[1],a[2]-a[0],a[3]-a[1]));g.clip();
    g.globalAlpha=under&&tab==='plan'?.45:1;g.lineWidth=Math.max(3,.5/s);g.strokeStyle='#0005';
    P.forEach((p,n)=>{g.fillStyle=m[5];g.beginPath();p.forEach(t=>g.lineTo(t[0],t[1]));g.closePath();g.fill();
      if(img&&img.complete&&img.width&&pk==='straight')g.drawImage(img,p[0][0],p[0][1],m[1],m[2]);
      else if(n*7%5<2){g.fillStyle='#ffffff1c';g.fill()}g.stroke()});
    g.restore();
  }
  const W3=walls(),up=tilt?(r90?[-H,0]:[0,-H]):[0,0];
  for(const [a,b,c,d] of W3){
    if(tilt){g.fillStyle='#aaa296';for(let i=0;i<=10;i++)g.fillRect(a+up[0]*i/10,b+up[1]*i/10,c-a,d-b)}
    g.fillStyle='#f4f0e9';g.fillRect(a+up[0],b+up[1],c-a,d-b);
  }
  if(tab==='plan'&&st.r[sel]){const r=st.r[sel];g.strokeStyle='#F0BD4F';g.lineWidth=3/s;g.strokeRect(r[1],r[2],r[3],r[4])}
  g.setTransform(dpr,0,0,dpr,0,0);
  g.textAlign='center';g.font='600 11px system-ui';g.lineWidth=3;g.strokeStyle='#000b';g.fillStyle='#fff';
  const done=new Set();
  st.r.forEach(r=>{if(done.has(r[0]))return;done.add(r[0]);
    const area=st.r.filter(q=>q[0]===r[0]).reduce((a,q)=>a+areaOf(q),0),c=M.transformPoint(new DOMPoint(r[1]+r[3]/2,r[2]+r[4]/2));
    [r[0],area.toFixed(1)+' м²'].forEach((t,n)=>{g.strokeText(t,c.x,c.y+n*13);g.fillText(t,c.x,c.y+n*13)})});
}
function calc(){
  let total=0;const out=[];
  for(const key in groups){
    const {ids,n}=groups[key],[mk,pk]=key.split('|'),[name,,,pack]=mat(mk);
    const area=ids.reduce((a,i)=>a+areaOf(st.r[i]),0),need=Math.ceil(n*(1+st.res/100)),packs=Math.ceil(need/pack),price=+st.price[mk]||0;
    const [,L,W]=mat(mk),m2=packs*pack*L*W/1e6,sum=m2*price;total+=sum;
    const extra=MAT[mk]&&mk!=='lam'&&mk!=='par'||mk==='own'?`Клей ≈ ${Math.ceil(area*5/25)} меш. по 25 кг`:`Подложка ≈ ${Math.ceil(area*1.05)} м²`;
    out.push({mk,title:`${name}, ${PAT[pk].toLowerCase()}`,rooms:ids.map(i=>st.r[i][0].replace(/</g,'&lt;')).join(', '),line:`${area.toFixed(1)} м² · ${need} шт · ${packs} уп. (${m2.toFixed(1)} м²)`,extra,price,sum});
  }
  const per=st.r.filter(r=>!WET.test(r[0])).reduce((a,r)=>a+2*(r[3]+r[4]),0)-st.d.filter(d=>!WET.test(st.r[d[0]][0])).reduce((a,d)=>a+2*d[3],0);
  return {out,total,plinth:Math.max(0,per/1000),area:st.r.reduce((a,r)=>a+areaOf(r),0)};
}
const opt=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${n}</option>`).join('');
const inp=(label,id,v,type='number')=>`<label>${label}<input id="${id}" type="${type}" value="${String(v).replace(/"/g,'&quot;')}"></label>`;
const on=(id,fn,ev='onchange')=>{const e=$(id);if(e)e[ev]=()=>{fn(e);save();refresh()}};
function panel(){
  const p=$('panel'),r=st.r[sel=Math.min(sel,st.r.length-1)];p.hidden=!tab;
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
  const rooms=`<select id="sel">${opt(Object.fromEntries(st.r.map((r,i)=>[i,r[0].replace(/</g,'&lt;')])),String(sel))}</select>`;
  if(!tab)p.innerHTML='';
  else if(tab==='floor'){
    const chips=(o,v,id)=>`<div class="chips">${(Array.isArray(o)?o:Object.entries(o)).map(([k,n])=>`<button data-${id}="${k}" class="${k==v?'on':''}">${n}</button>`).join('')}</div>`;
    const mats=Object.fromEntries(Object.keys(MAT).map(k=>[k,MAT[k][0]]));
    p.innerHTML=`<label>Рисунок</label>${chips(PAT,st.p,'p')}<label>Направление</label>${chips([['v','По вертикали'],['h','По горизонтали'],['d','По диагонали']],ANG===45?'d':ANG===vert()?'v':'h','dir')}<div class="g"><label>Пол в квартире<select id="m">${opt(mats,st.m)}</select></label><label>Санузлы и лоджия<select id="wm">${opt(Object.fromEntries(Object.entries(mats).filter(([k])=>k[0]==='t')),st.wet)}</select></label>${inp('Цена пола за м², ₸','pf',st.price[st.m]||'')}${inp('Цена плитки за м², ₸','pw',st.price[st.wet]||'')}</div>`+
    (st.m==='own'?`<div class="g">${inp('Длина, мм','o0',st.own[0])}${inp('Ширина, мм','o1',st.own[1])}${inp('В упаковке, шт','o2',st.own[2])}</div>`:'')+(st.p.startsWith('chev')?'<label>Для шеврона нужны доски с косым торцом.</label>':'');
    p.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{const d=b.dataset.dir;if(d)st.ang=d==='d'?45:d==='v'?vert():(vert()+90)%180;else{st.p=b.dataset.p;if(st.ang!==45&&st.ang!=null){st.ang=null}}save();refresh()});
    on('m',e=>st.m=e.value);on('wm',e=>st.wet=e.value);on('pf',e=>st.price[st.m]=+e.value||0);on('pw',e=>st.price[st.wet]=+e.value||0);
    [0,1,2].forEach(i=>on('o'+i,e=>st.own[i]=Math.max(i<2?100:1,+e.value||1)));
  }else if(tab==='plan'){
    const doors=st.d.map((d,i)=>[d,i]).filter(([d])=>d[0]===sel);
    p.innerHTML=`<div class="g">${rooms}<button id="add">+ Комната</button>${inp('Название','n0',r[0],'text')}<button id="del">Удалить комнату</button>${inp('Ширина, мм','n3',r[3])}${inp('Длина, мм','n4',r[4])}${inp('Слева, мм','n1',r[1])}${inp('Сверху, мм','n2',r[2])}</div>`+
    doors.map(([d,i])=>`<div class="m">Дверь<div class="g"><select id="ds${i}">${opt({t:'Верхняя стена',b:'Нижняя стена',l:'Левая стена',r:'Правая стена'},d[1])}</select><button id="dx${i}">Убрать</button>${inp('От угла, мм','da'+i,d[2])}${inp('Ширина, мм','dw'+i,d[3])}</div></div>`).join('')+
    `<div class="g"><button id="door">+ Дверь</button><button id="entry">+ Плитка у входа</button><button id="exp">Сохранить план в файл</button><label>Фото техпаспорта (подложка)<input id="img" type="file" accept="image/*"></label>${inp('Ширина фото в жизни, мм','uw',underW)}<label>Открыть план<input id="imp" type="file" accept=".json"></label></div>`;
    on('n0',e=>r[0]=e.value||'Комната');[1,2,3,4].forEach(i=>on('n'+i,e=>r[i]=i>2?Math.max(500,+e.value||500):+e.value||0));
    on('add',()=>{st.r.push(R('Комната '+(st.r.length+1),Math.max(...st.r.map(q=>q[1]+q[3]))+T,r[2],3000,3000));sel=st.r.length-1},'onclick');
    on('del',()=>{if(st.r.length<2)return;st.r.splice(sel,1);st.d=st.d.filter(d=>d[0]!==sel).map(d=>[d[0]>sel?d[0]-1:d[0],...d.slice(1)])},'onclick');
    on('entry',()=>{st.r.push(wet('Вход',r[1],r[2],Math.min(1300,r[3]),Math.min(1400,r[4])));sel=st.r.length-1},'onclick');
    on('door',()=>st.d.push([sel,'b',200,800]),'onclick');
    doors.forEach(([d,i])=>{on('ds'+i,e=>d[1]=e.value);on('da'+i,e=>d[2]=+e.value||0);on('dw'+i,e=>d[3]=Math.max(400,+e.value||800));on('dx'+i,()=>st.d.splice(i,1),'onclick')});
    on('uw',e=>underW=+e.value||10000);
    $('img').onchange=e=>{const i=new Image();i.onload=()=>{under=i;draw()};i.src=URL.createObjectURL(e.target.files[0])};
    $('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(st)]));a.download='plan.laminat.json';a.click()};
    $('imp').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(!j.r?.length||!Array.isArray(j.d))throw 0;Object.assign(st,j);sel=0;save();refresh()}catch(x){e.target.value='';$('imp').parentNode.append(' — это не файл плана')}};
  }else{
    const c=calc(),f=n=>Math.round(n).toLocaleString('ru');
    p.innerHTML=`<div class="g">${inp('Запас, %','res',st.res)}<button id="cp">Скопировать расчёт</button></div>`+
    c.out.map((o,i)=>`<div class="m"><b>${o.title}</b><br><label>${o.rooms}</label><div class="big">${o.line}</div>${o.extra}${inp('Цена за м², ₸','pr'+i,o.price||'')}${o.sum?`Сумма: <b>${f(o.sum)} ₸</b>`:''}</div>`).join('')+
    `<div class="m">Пол всего: <b>${c.area.toFixed(1)} м²</b><br>Плинтус ≈ ${c.plinth.toFixed(1)} м (${Math.ceil(c.plinth/2.5)} шт по 2,5 м)<div class="big">Материалы: ${f(c.total)} ₸</div></div>`;
    on('res',e=>st.res=Math.max(0,+e.value||0));c.out.forEach((o,i)=>on('pr'+i,e=>st.price[o.mk]=+e.value||0));
    $('cp').onclick=async e=>{const t=c.out.map(o=>`${o.title} (${o.rooms}): ${o.line}. ${o.extra}`).join('\n')+`\nПлинтус: ${c.plinth.toFixed(1)} м\nМатериалы: ${f(c.total)} ₸`;try{await navigator.clipboard.writeText(t);e.target.textContent='Скопировано'}catch(x){e.target.textContent='Не вышло скопировать'}};
  }
  on('sel',e=>sel=+e.value);
}
function summary(){
  const c=calc();
  $('sum').innerHTML=c.out.map(o=>`<div><label>${o.mk===st.m?'Пол':'Плитка'}</label><b>${o.line.split(' · ')[2].split(' (')[0]}</b><small>${o.line.split(' · ').slice(0,2).join(' · ')}</small></div>`).join('')+`<div><label>Материалы</label><b>${c.total?Math.round(c.total).toLocaleString('ru')+' ₸':'—'}</b><small>${c.total?'по твоим ценам':'впиши цену'}</small></div>`;
}
function refresh(){draw();panel();draw();summary()}
const pts=new Map(),local=e=>M.inverse().transformPoint(new DOMPoint(e.offsetX,e.offsetY));
cv.onpointerdown=e=>{
  pts.set(e.pointerId,e);cv.setPointerCapture(e.pointerId);
  if(pts.size>1){drag=null;return}
  const q=local(e),i=st.r.findLastIndex(r=>q.x>=r[1]&&q.x<=r[1]+r[3]&&q.y>=r[2]&&q.y<=r[2]+r[4]);
  if(i<0){drag={pan:1};return}
  sel=i;const r=st.r[i],key=WET.test(r[0])?st.wet+'straight':st.m+st.p;
  drag={q,r,key,o:[...(tab==='plan'?[r[1],r[2]]:st.off[key]||[0,0])],inv:M.inverse()};
};
cv.onpointermove=e=>{
  const old=pts.get(e.pointerId);if(!old)return;
  if(pts.size===2){
    const other=[...pts].find(p=>p[0]!==e.pointerId)[1],dist=a=>Math.hypot(a.clientX-other.clientX,a.clientY-other.clientY);
    zoom=Math.min(6,Math.max(.6,zoom*dist(e)/dist(old)));panx+=(e.clientX-old.clientX)/2;pany+=(e.clientY-old.clientY)/2;
  }else if(drag?.pan){panx+=e.clientX-old.clientX;pany+=e.clientY-old.clientY}
  else if(drag){
    const q=drag.inv.transformPoint(new DOMPoint(e.offsetX,e.offsetY)),v=[drag.o[0]+q.x-drag.q.x,drag.o[1]+q.y-drag.q.y];
    if(tab==='plan'){drag.r[1]=Math.round(v[0]/20)*20;drag.r[2]=Math.round(v[1]/20)*20}else st.off[drag.key]=v;
  }
  pts.set(e.pointerId,e);draw();
};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(drag&&!drag.pan){save();drag=null;refresh()}drag=null};
cv.onwheel=e=>{e.preventDefault();zoom=Math.min(6,Math.max(.6,zoom*(e.deltaY<0?1.15:.87)));draw()};
function choose(n){
  (st.saved??={})[st.name]={r:st.r,d:st.d};Object.assign(st,{name:n},copy(st.saved[n]||TPL[n]));st.ang=null;
  sel=0;under=null;zoom=1;panx=pany=0;rot=null;$('start').hidden=true;save();refresh();
}
$('list').innerHTML=Object.keys(TPL).map(n=>`<button>${n}</button>`).join('');
$('list').querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.textContent));
$('flat').onclick=()=>$('start').hidden=false;$('close').onclick=()=>$('start').hidden=true;
$('b3').onclick=e=>{tilt=!tilt;e.target.classList.toggle('on',tilt);draw()};
$('brot').onclick=()=>{rot=!r90;draw()};
$('bc').onclick=()=>{const r=st.r.filter(q=>!WET.test(q[0])).sort((a,b)=>b[3]*b[4]-a[3]*a[4])[0]||st.r[0];st.off[st.m+st.p]=[r[1]+r[3]/2,r[2]+r[4]/2];zoom=1;panx=pany=0;save();refresh()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=tab===b.dataset.t?'':b.dataset.t;refresh()});
new ResizeObserver(()=>draw()).observe(cv);
let first=true;try{first=!localStorage.getItem('laminat4')}catch(e){}
if(first){Object.assign(st,{name:Object.keys(TPL)[0]},copy(Object.values(TPL)[0]))}
if(!st.v5){st.v5=1;delete st.saved;const e=ENTRY[st.name];if(e&&!st.r.some(q=>/Вход/.test(q[0]))){st.d.push([st.r.length,e[1],200,1000]);st.r.push(copy(e[0]))}save()}
$('start').hidden=!first;refresh();
