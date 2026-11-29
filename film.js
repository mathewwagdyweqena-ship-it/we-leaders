/* WE LEADERS — الفيلم السينمائي + الموسيقى الهادئة
   يعتمد على window.filmData() الذي يعرّفه index.html */
(function(){
'use strict';
var W=1280,H=720,BAR=64,T=52;
var cv,c,logo=new Image();logo.src='logo.png';
var S={t:0,playing:false,last:0,raf:0,started:false};
var grain=null;

/* ---------- أدوات ---------- */
function clamp(x,a,b){return x<a?a:x>b?b:x}
function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function lerp(a,b,x){return a+(b-a)*x}
function seg(t,a,b){return clamp((t-a)/(b-a),0,1)}
function rnd(seed){var s=seed*9301+49297;s=(s*233280)%233280;return Math.abs(Math.sin(seed*12.9898)*43758.5453)%1}
function isAr(){return (window.getLang?window.getLang():'ar')==='ar'}
function K(a,tt){ // keyframes [[t,v],...]
  if(tt<=a[0][0])return a[0][1];
  for(var i=1;i<a.length;i++)if(tt<=a[i][0]){var p=a[i-1],q=a[i];return lerp(p[1],q[1],ease((tt-p[0])/(q[0]-p[0])))}
  return a[a.length-1][1];
}

/* ---------- الكاميرا ---------- */
var CX=[[0,0],[7,0],[20,3],[27,0],[30,-2],[40,0],[44,0]];
var CH=[[0,9],[7,2.6],[20,2.1],[27,2.4],[30,3.4],[40,4.6],[44,4.6]];
var CZ=[[0,-14],[7,-3],[20,14],[27,16],[30,17],[40,19],[44,19]];
var HOR=[[0,300],[7,330],[20,330],[27,336],[44,340]];
function cam(tt){return {x:K(CX,tt),h:K(CH,tt),z:K(CZ,tt),hor:K(HOR,tt),f:880}}
var CAM;
function P(x,y,z){var d=z-CAM.z;if(d<0.3)d=0.3;var k=CAM.f/d;return {x:W/2+(x-CAM.x)*k,y:CAM.hor+(CAM.h-y)*k,k:k,d:d}}

/* ---------- الشخصيات ---------- */
var SKIN=['#f1c6a0','#d9a273','#b57b4f','#e8b890'];
var HAIR=['#1c1410','#2b1b12','#3a2416','#111'];
var SHIRT=['#f4f6fb','#e9eef8','#ffffff'];
function person(x,z,o){
  if(z-CAM.z<1.4)return;var p=P(x,0,z),h=1.68*p.k;if(h<10||p.x<-80||p.x>W+80)return;
  var u=h/100,X=p.x,Y=p.y,sw=Math.sin(o.ph||0),pants=o.girl?'#27344f':'#1f2b44';
  c.save();
  c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(X+6*u,Y,15*u,4.5*u,0,0,7);c.fill();
  var lw=(o.walk?sw*10:0)*u;
  c.fillStyle=pants;
  rr(X-10*u+lw*0.4,Y-46*u,9*u,46*u+0,3*u);rr(X+1*u-lw*0.4,Y-46*u,9*u,46*u,3*u);
  c.fillStyle='#10131c';rr(X-11*u+lw*0.8,Y-4*u,11*u,4*u,2*u);rr(X+0*u-lw*0.8,Y-4*u,11*u,4*u,2*u);
  // الجذع
  var g=c.createLinearGradient(X-14*u,0,X+14*u,0);g.addColorStop(0,'#cfd6e6');g.addColorStop(.5,o.shirt);g.addColorStop(1,'#b9c2d6');
  c.fillStyle=g;rr(X-14*u,Y-84*u,28*u,40*u,8*u);
  if(o.girl){c.fillStyle=pants;c.beginPath();c.moveTo(X-14*u,Y-52*u);c.lineTo(X+14*u,Y-52*u);c.lineTo(X+17*u,Y-32*u);c.lineTo(X-17*u,Y-32*u);c.fill()}
  // الذراعان
  var as=(o.walk?-sw*12:0)*u,up=o.arm?clamp(o.arm,0,1):0;
  c.fillStyle=o.shirt;
  rr(X-19*u,Y-82*u+as*0.2,6*u,30*u,3*u);
  if(up){c.save();c.translate(X+14*u,Y-80*u);c.rotate(-1.9*up);rr(0,0,6*u,28*u,3*u);c.restore()}else rr(X+13*u,Y-82*u-as*0.2,6*u,30*u,3*u);
  c.fillStyle=o.skin;c.beginPath();c.arc(X-16*u,Y-51*u+as*0.2,3.2*u,0,7);c.fill();
  if(!up){c.beginPath();c.arc(X+16*u,Y-51*u-as*0.2,3.2*u,0,7);c.fill()}
  // وشاح القائد
  if(o.leader){c.fillStyle='#f5b83d';c.beginPath();c.moveTo(X-14*u,Y-84*u);c.lineTo(X-6*u,Y-84*u);c.lineTo(X+14*u,Y-56*u);c.lineTo(X+6*u,Y-56*u);c.fill();
    c.fillStyle='#fff3c9';c.beginPath();c.arc(X,Y-70*u,3*u,0,7);c.fill()}
  // الرقبة والرأس
  c.fillStyle=o.skin;rr(X-4*u,Y-90*u,8*u,8*u,2*u);
  c.beginPath();c.arc(X,Y-97*u,10.5*u,0,7);c.fill();
  c.fillStyle=o.hair;
  if(o.front){
    c.beginPath();c.arc(X,Y-99*u,11*u,Math.PI*1.05,Math.PI*1.95);c.fill();
    if(o.girl){rr(X-12*u,Y-102*u,4*u,22*u,2*u);rr(X+8*u,Y-102*u,4*u,22*u,2*u)}
    if(h>46){c.fillStyle='#1a1a22';c.beginPath();c.arc(X-4*u,Y-97*u,1.3*u,0,7);c.arc(X+4*u,Y-97*u,1.3*u,0,7);c.fill();
      c.strokeStyle='#8a4a3a';c.lineWidth=Math.max(1,1.1*u);c.beginPath();
      if(o.talk){c.ellipse(X,Y-92*u,2.6*u,1.2*u+Math.abs(Math.sin(S.t*14+X))*1.8*u,0,0,7)}else c.arc(X,Y-93*u,3*u,.2,Math.PI-.2);c.stroke()}
  }else{
    c.beginPath();c.arc(X,Y-98*u,11.2*u,0,7);c.fill();
    if(o.girl){rr(X-9*u,Y-100*u,18*u,26*u,6*u)}
  }
  c.restore();
}
function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()}

/* ---------- العالم ---------- */
var D=null; // بيانات اليوم
function build(){
  D=window.filmData?window.filmData():{date:'',leaders:[],places:[],lines:['','',''],radio:{r:'',l:''}};
  var lx=[-9,0,9],people=[],i,r,n;
  D.lineX=lx;
  for(i=0;i<3;i++){
    for(r=0;r<7;r++)for(n=-2;n<=2;n++){
      var sd=i*100+r*10+n+7,girl=rnd(sd)>.5;
      people.push({x:lx[i]+n*1.25+(rnd(sd+1)-.5)*.3,z:7+r*2.7,o:{skin:SKIN[(sd*3|0)%4],hair:HAIR[(sd|0)%4],shirt:SHIRT[(sd|0)%3],girl:girl,front:false,ph:0}});
    }
  }
  D.crowd=people;
  // القادة: الأول في مقدمة الطابور، الثاني في النص، الثالث في الآخر
  var perLine=[0,0,0],ZS=[27.5,17.5,8.2],OUT=[-1,1,1];
  D.leaders.forEach(function(L,k){
    var sl=perLine[L.line-1]++,li=L.line-1,side=li===0?-1:1;
    L.x0=lx[li]+(li===1?3.4:side*3.4);L.z0=ZS[Math.min(sl,2)];
    L.path=li===1?[[L.x0,L.z0],[4.5,L.z0],[4.5,31],[9.5,33],[9.5,40],[(k-(D.leaders.length-1)/2)*1.2,49]]
                 :[[L.x0,L.z0],[side*9.8,L.z0],[side*9.5,33],[side*9.5,40],[(k-(D.leaders.length-1)/2)*1.2,49]];
    L.skin=SKIN[k%4];L.hair=HAIR[k%4];L.girl=(k%3===1);
  });
}
function pathAt(path,u){ // u 0..1
  var len=[],tot=0,i;for(i=1;i<path.length;i++){var d=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);len.push(d);tot+=d}
  var s=u*tot;for(i=0;i<len.length;i++){if(s<=len[i]||i===len.length-1){var q=len[i]>0?clamp(s/len[i],0,1):1;return [lerp(path[i][0],path[i+1][0],q),lerp(path[i][1],path[i+1][1],q)]}s-=len[i]}
  return path[path.length-1];
}
function sky(tt){
  var g=c.createLinearGradient(0,0,0,CAM.hor+40);
  var m=ease(seg(tt,0,10));
  g.addColorStop(0,mix('#2b2a5e','#5c9bd8',m));g.addColorStop(.55,mix('#d98a6a','#a9d3f0',m));g.addColorStop(1,mix('#ffd9a0','#f6ecd3',m));
  c.fillStyle=g;c.fillRect(0,0,W,CAM.hor+40);
  // الشمس
  var sx=W*.72-(CAM.x*14),sy=CAM.hor-lerp(20,170,m);
  var rg=c.createRadialGradient(sx,sy,0,sx,sy,260);rg.addColorStop(0,'rgba(255,240,200,.95)');rg.addColorStop(.12,'rgba(255,224,160,.55)');rg.addColorStop(1,'rgba(255,200,140,0)');
  c.fillStyle=rg;c.fillRect(0,0,W,CAM.hor+40);
  // سحب
  c.fillStyle='rgba(255,255,255,.55)';
  for(var i=0;i<6;i++){var cx=((i*260+tt*9)%1500)-120,cy=70+i*34%150;
    c.beginPath();c.ellipse(cx,cy,90,16,0,0,7);c.ellipse(cx+50,cy-8,60,14,0,0,7);c.fill()}
}
function mix(a,b,t){var A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);
  var r=lerp(A>>16,B>>16,t)|0,g=lerp((A>>8)&255,(B>>8)&255,t)|0,bl=lerp(A&255,B&255,t)|0;return 'rgb('+r+','+g+','+bl+')'}
function ground(){
  var y0=CAM.hor,g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,'#6c7280');g.addColorStop(1,'#464b57');
  c.fillStyle=g;c.fillRect(0,y0,W,H-y0);
  // عشب الجوانب
  var a=P(-24,0,0),b=P(-14,0,0),a2=P(-24,0,70),b2=P(-14,0,70);
  c.fillStyle='#4f7d3f';
  poly([[a2.x,a2.y],[b2.x,b2.y],[b.x,b.y],[a.x-400,H],[a.x-400,y0]]);
  var e=P(14,0,0),f=P(24,0,0),e2=P(14,0,70),f2=P(24,0,70);
  poly([[e2.x,e2.y],[f2.x,f2.y],[f.x+400,y0],[f.x+400,H],[e.x,e.y]]);
  // خطوط الأرض
  c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=2;
  for(var z=2;z<60;z+=2.7){var l=P(-14,0,z),r=P(14,0,z);c.beginPath();c.moveTo(l.x,l.y);c.lineTo(r.x,r.y);c.stroke()}
  [-4.5,4.5].forEach(function(x){var n=P(x,0,0),fr=P(x,0,70);c.beginPath();c.moveTo(n.x,n.y);c.lineTo(fr.x,fr.y);c.stroke()});
}
function poly(pts){c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.closePath();c.fill()}
function box(x0,x1,y0,y1,z,col){var a=P(x0,y1,z),b=P(x1,y0,z);c.fillStyle=col;c.fillRect(a.x,a.y,b.x-a.x,b.y-a.y)}
function building(){
  var z=52,col='#e9d9b8';
  box(-34,34,0,11,z,col);
  box(-34,34,10.2,11.4,z-.01,'#b9835a'); // السقف
  // نوافذ
  for(var r=0;r<2;r++)for(var i=-14;i<=14;i++){if(Math.abs(i)<2&&r===0)continue;
    box(i*2.2-.7,i*2.2+.7,2.2+r*4.2,4.4+r*4.2,z-.02,'#6f93b8');box(i*2.2-.7,i*2.2-.62,2.2+r*4.2,4.4+r*4.2,z-.03,'#ffffff66')}
  // الباب
  box(-2.2,2.2,0,4.4,z-.02,'#5a3a24');box(-1.9,-.05,.1,4.2,z-.03,'#7a5236');box(.05,1.9,.1,4.2,z-.03,'#7a5236');
  box(-4,4,4.6,6.2,z-.03,'#1f4b8e');
  var p=P(0,5.4,z-.04);c.fillStyle='#fff';c.font='bold '+Math.max(8,p.k*.9)+'px Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.direction='ltr';c.fillText('WE SCHOOL',p.x,p.y);
  // أشجار
  for(var s=-1;s<=1;s+=2)for(var q=0;q<6;q++){tree(s*(17+q%2*2),6+q*9)}
}
function tree(x,z){var b=P(x,0,z),t=P(x,4.2,z),k=b.k;
  c.fillStyle='#5b3d26';c.fillRect(b.x-k*.14,t.y+k*1.2,k*.28,b.y-t.y-k*1.2);
  c.fillStyle='#2f6b3a';c.beginPath();c.arc(t.x,t.y+k*.5,k*1.5,0,7);c.fill();
  c.fillStyle='#3d8447';c.beginPath();c.arc(t.x-k*.4,t.y+k*.2,k*1.0,0,7);c.fill()}
function stage(tt){
  var z=36;
  var a=P(-7,0,z),b=P(7,1.0,z);
  c.fillStyle='#6b4a32';c.fillRect(a.x,b.y,b.x-a.x,a.y-b.y);
  c.fillStyle='#8a6140';c.fillRect(a.x,b.y,b.x-a.x,Math.max(2,P(0,0,z).k*.12));
  // لافتة
  var ba=P(-5,5.4,z+.1),bb=P(5,3.4,z+.1);
  c.fillStyle='#1f4b8e';c.fillRect(ba.x,ba.y,bb.x-ba.x,bb.y-ba.y);
  c.fillStyle='#fff';c.font='bold '+Math.max(10,P(0,0,z).k*.95)+'px Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.direction=isAr()?'rtl':'ltr';c.fillText(isAr()?'الإذاعة المدرسية':'School Radio',(ba.x+bb.x)/2,(ba.y+bb.y)/2);
  // علم
  var pa=P(11,0,z),pb=P(11,8,z);c.fillStyle='#ccc';c.fillRect(pa.x-2,pb.y,4,pa.y-pb.y);
  c.fillStyle='#d9232d';var w=Math.sin(tt*3)*P(11,0,z).k*.12,fk=P(11,0,z).k;
  c.beginPath();c.moveTo(pa.x+2,pb.y);c.lineTo(pa.x+fk*2.2,pb.y+w);c.lineTo(pa.x+fk*2.2,pb.y+fk*1.4+w);c.lineTo(pa.x+2,pb.y+fk*1.4);c.fill();
  // الميكروفون
  var m=P(0,1.0,z-.8);c.fillStyle='#222';c.fillRect(m.x-m.k*.04,m.y-m.k*1.2,m.k*.08,m.k*1.2);
  c.fillStyle='#444';c.beginPath();c.arc(m.x,m.y-m.k*1.25,m.k*.12,0,7);c.fill();
  var d=P(0,1.0,z-.8);
  c.fillStyle='#1f4b8e';c.fillRect(P(-1.2,0,z-.7).x,P(0,1.0,z-.7).y,P(1.2,0,z).x-P(-1.2,0,z).x,P(0,0,z).y-P(0,1.0,z).y);
  // قائدا الإذاعة
  var R=[[-2.6,D.radio.r,false],[2.6,D.radio.l,true]];
  R.forEach(function(r,i){
    person(r[0],z-1.1,{skin:SKIN[i+1],hair:HAIR[i],shirt:'#fff',girl:i===1,front:true,talk:(Math.sin(tt*.7+i*3)>0),arm:0,leader:true,ph:0});
  });
}
function labelAt(x,y,z,txt,col){
  var p=P(x,y,z);if(p.x<-100||p.x>W+100||p.k<14)return;
  var fs=clamp(p.k*.34,13,30);c.font='bold '+fs+'px Tahoma,sans-serif';c.direction=isAr()?'rtl':'ltr';
  var w=c.measureText(txt).width+fs;
  c.fillStyle='rgba(12,14,30,.72)';rr2(p.x-w/2,p.y-fs*.8,w,fs*1.6,fs*.8);
  c.strokeStyle=col;c.lineWidth=2;c.stroke();
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,p.x,p.y);
}
function rr2(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();c.fill()}

/* ---------- المشهد الرئيسي ثلاثي الأبعاد ---------- */
function world(tt){
  CAM=cam(tt);
  sky(tt);ground();building();
  var list=[],mov=seg(tt,29,40);
  D.crowd.forEach(function(p){
    var bob=tt>26&&tt<29?Math.sin(tt*9+p.x)*0:0;
    list.push({z:p.z,f:function(){person(p.x,p.z,Object.assign({},p.o,{ph:0}))}});
  });
  D.leaders.forEach(function(L,k){
    var u=ease(seg(tt,29+k*.18,38.8+k*.18)),pos=pathAt(L.path,u),walking=u>0&&u<1;
    var z=pos[1],x=pos[0];
    if(u>=.995)return;
    var fade=u>.93?1-(u-.93)/.07:1;
    list.push({z:z,f:function(){c.globalAlpha=fade;
      person(x,z,{skin:L.skin,hair:L.hair,shirt:'#fff',girl:L.girl,front:!walking,leader:true,walk:walking,ph:tt*7+k,arm:(tt>25&&tt<28.5)?1:0});
      c.globalAlpha=1;
      if(tt>5&&tt<29.5&&!walking){var ap=P(x,2.25+Math.sin(tt*4+k)*.12,z),as=Math.max(8,ap.k*.28);c.fillStyle='#f5b83d';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(ap.x,ap.y);c.lineTo(ap.x-as,ap.y-as*1.3);c.lineTo(ap.x+as,ap.y-as*1.3);c.closePath();c.fill();c.stroke()}
      if(tt>9&&tt<40)labelAt(x,tt<29.5&&!walking?2.95:1.95,z,L.name,'#f5b83d')}});
  });
  list.sort(function(a,b){return b.z-a.z});
  var stageDone=false;
  list.forEach(function(it){if(!stageDone&&it.z<36){stage(tt);stageDone=true}it.f()});
  if(!stageDone)stage(tt);
  // أسماء الطوابير
  if(tt>9&&tt<29)for(var i=0;i<3;i++)labelAt(D.lineX[i],2.7,30.2,D.lines[i],'#8fd3ff');
}

/* ---------- مشهد الخريطة (منظر علوي) ---------- */
function plan(tt){
  var u=seg(tt,40,52);
  c.fillStyle='#0d1530';c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(120,170,255,.08)';c.lineWidth=1;
  for(var x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  for(var y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  var pl=D.places,n=Math.max(pl.length,1),cols=Math.min(4,n),rows=Math.ceil(n/cols);
  var bx=170,by=118,bw=W-340,bh=rows*150+40;
  var open=ease(seg(tt,40,42.5));
  c.globalAlpha=open;
  c.fillStyle='#16224a';c.strokeStyle='#4f78d8';c.lineWidth=3;rr2(bx,by,bw,bh,14);c.stroke();
  var cw=(bw-40)/cols,rooms=[];
  for(var i=0;i<n;i++){
    var cx=bx+20+(i%cols)*cw,cy=by+20+((i/cols)|0)*150;
    c.fillStyle='#1d2f66';c.strokeStyle='#6c92f0';c.lineWidth=2;rr2(cx+6,cy,cw-12,130,10);c.stroke();
    c.fillStyle='#e8efff';c.font='bold 22px Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';c.direction=isAr()?'rtl':'ltr';
    c.fillText(pl[i],cx+cw/2,cy+22);
    rooms.push([cx+cw/2,cy+84]);
  }
  c.globalAlpha=1;
  // الباب
  var dx=W/2,dy=by+bh+2;c.fillStyle='#f5b83d';c.fillRect(dx-40,dy-4,80,8);
  c.fillStyle='#fff';c.font='16px Tahoma,sans-serif';c.textAlign='center';c.fillText(isAr()?'مدخل المدرسة':'School entrance',dx,dy+28);
  // القادة يتحركون
  D.leaders.forEach(function(L,k){
    var ri=L.pi%n,tgt=rooms[ri],q=ease(seg(tt,43+k*.4,48+k*.4));
    var sx=dx+(k-(D.leaders.length-1)/2)*34,sy=dy+60;
    var px=lerp(sx,tgt[0]+((L.slotIn||0)*44-22),q),py=lerp(sy,tgt[1]+((q>.5)?0:0),q);
    // خط الأثر
    c.strokeStyle='rgba(245,184,61,.35)';c.setLineDash([6,6]);c.beginPath();c.moveTo(sx,sy);c.lineTo(px,py);c.stroke();c.setLineDash([]);
    c.fillStyle='#f5b83d';c.beginPath();c.arc(px,py,13,0,7);c.fill();
    c.fillStyle='#1a1330';c.font='bold 15px Tahoma,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText('1',px,py+1);
    if(q>.7){c.fillStyle='#fff';c.font='bold 17px Tahoma,sans-serif';c.fillText(L.name,px,py+28)}
  });
  c.fillStyle='#ffffff';c.font='bold 34px Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';c.direction=isAr()?'rtl':'ltr';
  c.globalAlpha=ease(seg(tt,40.3,42));c.fillText(isAr()?'أماكن القادة اليوم':'Leaders\' places today',W/2,70);c.globalAlpha=1;
}

/* ---------- العناوين والترجمة النصية ---------- */
function caption(tt){
  var ar=isAr(),txt='',a=0;
  var C=[[8,13,ar?'الإذاعة المدرسية — طابور الصباح':'Morning assembly — school radio'],
         [13,20,ar?'ثلاثة طوابير، وقائد على رأس كل طابور':'Three lines, a leader at the head of each'],
         [20,27,ar?'الإذاعة تبدأ يوم جديد':'A new day begins'],
         [27,30,ar?'انتهى طابور الصباح':'The morning assembly ends'],
         [30,39,ar?'القادة يتجهون إلى المدرسة':'The leaders head to the school'],
         [43,50,ar?'كل قائد يرى مكانه اليوم':'Each leader finds today\'s place']];
  C.forEach(function(r){if(tt>=r[0]&&tt<=r[1]){txt=r[2];a=Math.min(seg(tt,r[0],r[0]+.7),1-seg(tt,r[1]-.7,r[1]))}});
  if(!txt)return;
  c.globalAlpha=a;c.fillStyle='#fff';c.font='500 28px Tahoma,sans-serif';c.textAlign='center';c.textBaseline='middle';c.direction=ar?'rtl':'ltr';
  c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=8;c.fillText(txt,W/2,H-BAR/2);c.shadowBlur=0;c.globalAlpha=1;
}
function titles(tt){
  var a=Math.min(ease(seg(tt,.8,2.2)),1-ease(seg(tt,5.2,6.8)));
  if(a>0){c.globalAlpha=a;c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=18;c.textAlign='center';c.textBaseline='middle';c.direction='ltr';
    if(logo.complete&&logo.naturalWidth){var lh=120,lw=lh*logo.naturalWidth/logo.naturalHeight;c.drawImage(logo,W/2-lw/2,H/2-200,lw,lh)}
    c.font='bold 74px Georgia,serif';c.fillText('WE LEADERS',W/2,H/2+20);
    c.font='26px Tahoma,sans-serif';c.direction=isAr()?'rtl':'ltr';c.fillText(D.date,W/2,H/2+80);c.shadowBlur=0;c.globalAlpha=1}
  // البطاقة الأخيرة
  var e=ease(seg(tt,50,51.6));
  if(e>0){c.globalAlpha=e;c.fillStyle='#0a0e22';c.fillRect(0,0,W,H);
    if(logo.complete&&logo.naturalWidth){var lh2=190,lw2=lh2*logo.naturalWidth/logo.naturalHeight;c.drawImage(logo,W/2-lw2/2,H/2-190,lw2,lh2)}
    c.fillStyle='#fff';c.textAlign='center';c.direction='ltr';c.font='bold 56px Georgia,serif';c.fillText('WE LEADERS',W/2,H/2+50);
    c.font='24px Tahoma,sans-serif';c.fillStyle='#9fb4e8';c.fillText('Created by Mathew Wagdy',W/2,H/2+100);
    c.font='18px Tahoma,sans-serif';c.fillText('Student at WE School Qena',W/2,H/2+130);c.globalAlpha=1}
}

/* ---------- المعالجة اللونية ---------- */
function finish(tt){
  // حزم الضوء
  if(tt<28){c.globalAlpha=.07;c.fillStyle='#fff3c0';
    for(var i=0;i<4;i++){var x=W*.72-i*60-CAM.x*14;c.beginPath();c.moveTo(x,0);c.lineTo(x+60,0);c.lineTo(x-380+i*40,H);c.lineTo(x-520+i*40,H);c.fill()}
    c.globalAlpha=1}
  // طبقة دافئة
  c.fillStyle='rgba(255,170,90,.07)';c.fillRect(0,0,W,H);
  // فينييت
  var v=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=v;c.fillRect(0,0,W,H);
  // حبيبات الفيلم
  if(!grain){grain=document.createElement('canvas');grain.width=grain.height=256;var g=grain.getContext('2d'),im=g.createImageData(256,256);
    for(var j=0;j<im.data.length;j+=4){var q=Math.random()*255|0;im.data[j]=im.data[j+1]=im.data[j+2]=q;im.data[j+3]=16}g.putImageData(im,0,0)}
  c.globalAlpha=.9;var ox=(Math.random()*256)|0,oy=(Math.random()*256)|0;
  for(var xx=-ox;xx<W;xx+=256)for(var yy=-oy;yy<H;yy+=256)c.drawImage(grain,xx,yy);
  c.globalAlpha=1;
  // الشريطان السينمائيان
  c.fillStyle='#000';c.fillRect(0,0,W,BAR);c.fillRect(0,H-BAR,W,BAR);
}
function draw(){
  if(!D)build();
  var tt=S.t;
  c.save();c.beginPath();c.rect(0,BAR,W,H-2*BAR);c.clip();
  if(tt<40.4){world(tt);var cut=ease(seg(tt,39,40.6));if(cut>0){c.globalAlpha=cut;plan(40.6);c.globalAlpha=1}}
  else plan(tt);
  c.restore();
  finish(tt);titles(tt);caption(tt);
  if(!S.started){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,BAR,W,H-2*BAR)}
}

/* ---------- المشغّل ---------- */
function setUi(){
  var b=document.getElementById('filmBig'),p=document.getElementById('filmPlayBtn'),pg=document.getElementById('filmProg');
  if(pg)pg.style.width=(S.t/T*100)+'%';
  if(b){b.textContent=S.playing?'❚❚':'▶';b.style.display=(S.started&&S.playing)||(S.started&&!S.playing&&S.t>0&&S.t<T)?'none':'flex'}
  if(p)p.textContent=S.playing?(window.t?t('filmPause'):'❚❚'):(S.started&&S.t>0&&S.t<T?(window.t?t('filmResume'):'▶'):(window.t?t('filmPlay'):'▶'));
  var sb=document.getElementById('soundBtn');if(sb)sb.textContent=Audio.muted?'🔇':'🔊';
}
function loop(ts){
  if(!S.playing)return;
  var dt=Math.min(.1,(ts-S.last)/1000);S.last=ts;S.t+=dt;
  if(S.t>=T){S.t=T;S.playing=false;Audio.stop();draw();setUi();return}
  draw();setUi();S.raf=requestAnimationFrame(loop);
}
window.filmToggle=function(){
  if(S.playing){window.filmPause();return}
  if(S.t>=T)S.t=0;
  S.started=true;S.playing=true;S.last=performance.now();Audio.start();S.raf=requestAnimationFrame(loop);setUi();
};
window.filmPause=function(){if(!S.playing)return;S.playing=false;cancelAnimationFrame(S.raf);Audio.pause();draw();setUi()};
window.stopGuide=window.filmPause;
window.filmReset=function(){S.playing=false;cancelAnimationFrame(S.raf);Audio.stop();S.t=0;S.started=false;D=null;if(cv){draw();setUi()}};
window.filmRestart=function(){window.filmReset();window.filmToggle()};
window.filmRefresh=function(){D=null;if(cv)draw()};
window.filmSeek=function(tt){S.t=tt;S.started=true;D=null;draw()};
window.soundToggle=function(){Audio.muted=!Audio.muted;Audio.apply();setUi()};
window.filmInit=function(){cv=document.getElementById('film');if(!cv)return;c=cv.getContext('2d');draw();setUi()};

/* ---------- الموسيقى الهادئة (مولّدة بالكود) ---------- */
var Audio={ctx:null,master:null,verb:null,timer:0,next:0,bar:0,muted:false,on:false,
  F:function(m){return 440*Math.pow(2,(m-69)/12)},
  init:function(){
    if(this.ctx)return true;var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    var x=this.ctx=new AC();this.master=x.createGain();this.master.gain.value=0;this.master.connect(x.destination);
    var len=x.sampleRate*3.6,buf=x.createBuffer(2,len,x.sampleRate);
    for(var ch=0;ch<2;ch++){var d=buf.getChannelData(ch);for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
    this.verb=x.createConvolver();this.verb.buffer=buf;var vg=x.createGain();vg.gain.value=.55;this.verb.connect(vg);vg.connect(this.master);
    this.dry=x.createGain();this.dry.gain.value=.7;this.dry.connect(this.master);
    return true},
  out:function(node){node.connect(this.dry);node.connect(this.verb)},
  note:function(m,t0,dur,type,vol,att,lp){
    var x=this.ctx,o=x.createOscillator(),g=x.createGain(),f=x.createBiquadFilter();
    o.type=type;o.frequency.value=this.F(m);f.type='lowpass';f.frequency.value=lp||1400;
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+att);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
    o.connect(f);f.connect(g);this.out(g);o.start(t0);o.stop(t0+dur+.1)},
  bell:function(m,t0,vol){
    this.note(m,t0,3.2,'sine',vol,.01,5000);this.note(m+12,t0,1.6,'sine',vol*.25,.01,6000)},
  chirp:function(t0){
    var x=this.ctx,o=x.createOscillator(),g=x.createGain(),b=2800+Math.random()*1800;
    o.type='sine';o.frequency.setValueAtTime(b,t0);o.frequency.exponentialRampToValueAtTime(b*1.35,t0+.09);o.frequency.exponentialRampToValueAtTime(b*.9,t0+.18);
    g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.025,t0+.03);g.gain.exponentialRampToValueAtTime(.0001,t0+.2);
    o.connect(g);this.out(g);o.start(t0);o.stop(t0+.25)},
  sched:function(){
    var x=this.ctx,CH=[[48,55,59,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]], PEN=[72,74,76,79,81,84];
    while(this.next<x.currentTime+1.2){
      var t0=this.next,c=CH[this.bar%4];
      c.forEach(function(m,i){Audio.note(m,t0,7.5,'triangle',.05,2.2,700+i*120)});
      Audio.note(c[0]-12,t0,7.5,'sine',.07,1.6,300);
      for(var k=0;k<4;k++)if(Math.random()<.8)Audio.bell(PEN[(Math.random()*PEN.length)|0],t0+1+k*1.6+Math.random()*.4,.05);
      if(Math.random()<.7){var cb=t0+Math.random()*5;Audio.chirp(cb);if(Math.random()<.6)Audio.chirp(cb+.28)}
      this.next+=6.4;this.bar++;
    }},
  start:function(){
    if(!this.init())return;var x=this.ctx;if(x.state==='suspended')x.resume();
    if(!this.on){this.on=true;this.next=x.currentTime+.2;this.bar=0;var me=this;this.sched();this.timer=setInterval(function(){me.sched()},400)}
    this.apply()},
  apply:function(){if(!this.ctx)return;var g=this.master.gain,t=this.ctx.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(this.muted||!this.on?0:.85,t,.4)},
  pause:function(){if(!this.ctx)return;var me=this;this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.25);setTimeout(function(){if(!S.playing&&me.ctx&&me.ctx.state==='running')me.ctx.suspend()},900)},
  stop:function(){if(!this.ctx)return;this.on=false;clearInterval(this.timer);this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.3);var x=this.ctx,me=this;
    // إعادة إنشاء السياق في البداية التالية لإلغاء النغمات المجدولة
    setTimeout(function(){if(!me.on){try{x.close()}catch(e){}if(me.ctx===x)me.ctx=null}},1200)}
};
window.FilmAudio=Audio;
})();
