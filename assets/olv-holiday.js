/* زينة الأعياد: سلسلة صنوبر بأضواء، كرات معلّقة، ثلج بطبقات عمق، وتهنئة «كل عام وأنتم بخير».
   بتشتغل من 15 ديسمبر لـ 6 يناير (توقيت عمّان). ?holiday=1 بيفرضها، ?holiday=0 بيطفيها (وبيتذكّر الاختيار بنفس الجهاز).
   زينة بس: ما بتمس الطلب أبداً. */
(function(){
  var KEY='olv.holiday',q=new URLSearchParams(location.search).get('holiday');
  if(q==='0'||q==='1'){try{localStorage.setItem(KEY,q)}catch(e){}}
  var pref=q||(function(){try{return localStorage.getItem(KEY)}catch(e){return null}})();
  var on=pref==='1';
  if(pref!=='0'&&pref!=='1'){
    try{var p=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Amman',month:'numeric',day:'numeric'}).formatToParts(new Date()),m=0,d=0;
      p.forEach(function(x){if(x.type==='month')m=+x.value;if(x.type==='day')d=+x.value});
      on=(m===12&&d>=15)||(m===1&&d<=6)}catch(e){}
  }
  if(!on)return;
  var root=document.documentElement;root.setAttribute('data-olv-holiday','on');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS='http://www.w3.org/2000/svg';
  var STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.4 7.1 7.1 2.4-7.1 2.4L12 20.5l-2.4-7.1L2.5 11l7.1-2.4z"/></svg>';
  var TXT={ar:'كل عام وأنتم بخير',en:'Happy Holidays'};
  function L(){return root.lang==='en'?'en':'ar'}
  function rnd(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

  /* ---------- سلسلة الصنوبر ---------- */
  var gEl,gW=0;
  function garland(){
    var W=innerWidth;if(gEl&&Math.abs(W-gW)<24)return;gW=W;
    if(gEl)gEl.remove();
    var small=W<700,H=small?62:74,n=Math.max(3,Math.round(W/(small?130:190))),sw=W/n,sag=small?15:21,R=rnd(7);
    var s=el('svg',{class:'xm-garland','aria-hidden':'true',viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'none'});
    var defs=el('defs',{},s);
    var f=el('filter',{id:'xmBlur',x:'-80%',y:'-80%',width:'260%',height:'260%'},defs);el('feGaussianBlur',{stdDeviation:'3.2'},f);
    var gr=el('radialGradient',{id:'xmGold',cx:'35%',cy:'30%',r:'75%'},defs);
    el('stop',{offset:'0','stop-color':'#fff1b8'},gr);el('stop',{offset:'.55','stop-color':'#e8b33c'},gr);el('stop',{offset:'1','stop-color':'#9a6a0c'},gr);
    var cols=['#0e4a35','#176b4c','#23885d','#34a873'],d=['','','',''];
    var rope='',berries=[],lights=[],orn=[],Y0=3;
    function pt(i,t){var x0=i*sw;return{x:x0+t*sw,y:Y0+4*sag*(1-t)*t,s:4*sag*(1-2*t)/sw}}
    for(var i=0;i<n;i++){
      rope+=(i?'M':'M')+(i*sw)+','+Y0+' Q'+(i*sw+sw/2)+','+(Y0+2*sag)+' '+((i+1)*sw)+','+Y0+' ';
      var steps=Math.round(sw/3.6);
      for(var k=0;k<=steps;k++){var t=k/steps,P=pt(i,t),th=Math.atan(P.s);
        for(var j=0;j<3;j++){var a=th+(R()-.5)*2.5+(j%2?.5:-.5)*.5,len=(small?8:11)+R()*(small?6:9);
          var dx=Math.sin(a)*len*.9,dy=Math.abs(Math.cos(a))*len*(R()<.12?-.35:1);
          d[(R()*4)|0]+='M'+P.x.toFixed(1)+','+P.y.toFixed(1)+'l'+dx.toFixed(1)+','+dy.toFixed(1)+' '}}
      for(var b=0;b<4;b++){var tb=.12+R()*.76,Pb=pt(i,tb);berries.push([Pb.x+(R()-.5)*6,Pb.y+3+R()*7])}
      [.2,.5,.8].forEach(function(tt,q){var Pl=pt(i,tt);lights.push([Pl.x,Pl.y,(i*3+q)])});
      if(i>0)orn.push([i*sw,Y0,i]);
    }
    el('path',{d:rope,fill:'none',stroke:'#0b3a2a','stroke-width':'4.5','stroke-linecap':'round'},s);
    cols.forEach(function(c,i){el('path',{d:d[i],fill:'none',stroke:c,'stroke-width':i>1?'2.1':'2.5','stroke-linecap':'round'},s)});
    berries.forEach(function(b){el('circle',{cx:b[0].toFixed(1),cy:b[1].toFixed(1),r:'2.4',fill:'#d12a45'},s)});
    var LC=['#ff4d63','#ffc94a','#3fd6a0','#8fd0ff','#ff9a4d'];
    lights.forEach(function(l){var c=LC[l[2]%LC.length],g=el('g',{class:'xm-l',style:'--d:'+((l[2]*.43)%4.2).toFixed(2)+'s'},s);
      el('line',{x1:l[0],y1:l[1],x2:l[0],y2:l[1]+5,stroke:'#0b3a2a','stroke-width':'1.4'},g);
      el('circle',{class:'xm-glow',cx:l[0],cy:l[1]+12,r:'9',fill:c,opacity:'.55',filter:'url(#xmBlur)',style:'--d:'+((l[2]*.31)%2.4).toFixed(2)+'s'},g);
      el('ellipse',{cx:l[0],cy:l[1]+12,rx:'3.7',ry:'5.4',fill:c},g);
      el('ellipse',{cx:l[0]-1.2,cy:l[1]+10,rx:'1',ry:'1.7',fill:'#fff',opacity:'.7'},g)});
    orn.forEach(function(o){var g=el('g',{class:'xm-l',style:'--d:'+((o[2]*.6)%3).toFixed(2)+'s'},s);
      el('line',{x1:o[0],y1:o[1],x2:o[0],y2:o[1]+10,stroke:'#f4c45a','stroke-width':'1.3'},g);
      el('circle',{cx:o[0],cy:o[1]+18,r:'8',fill:o[2]%2?'url(#xmGold)':'#d12a45'},g);
      el('circle',{cx:o[0]-2.4,cy:o[1]+15.5,r:'2.2',fill:'#fff',opacity:'.55'},g)});
    document.body.appendChild(s);gEl=s;
  }

  /* ---------- كرات معلّقة على شاشة الترحيب ---------- */
  var COL={red:['#ff7a8c','#c4183a','#6b0b20'],gold:['#fff0b0','#e6ae35','#8a5d08'],green:['#68e0b2','#12996b','#07503a'],ice:['#ffffff','#a9c4ea','#51668e']};
  function ball(c,id){var k=COL[c];
    return '<svg viewBox="0 0 40 54" aria-hidden="true"><defs><radialGradient id="xb'+id+'" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="'+k[0]+'"/><stop offset=".55" stop-color="'+k[1]+'"/><stop offset="1" stop-color="'+k[2]+'"/></radialGradient></defs>'
      +'<rect x="15" y="1" width="10" height="7" rx="1.6" fill="#e8b33c"/><circle cx="20" cy="2" r="2.6" fill="none" stroke="#e8b33c" stroke-width="1.2"/>'
      +'<circle cx="20" cy="35" r="18" fill="url(#xb'+id+')"/>'
      +'<path d="M3 35c6 4 11 5 17 5s11-1 17-5" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.6" stroke-dasharray="1 3.2" stroke-linecap="round"/>'
      +'<ellipse cx="13.5" cy="27" rx="4.2" ry="6.2" transform="rotate(35 13.5 27)" fill="#fff" opacity=".5"/></svg>'}
  function ornaments(){
    var e=document.getElementById('entry');if(!e)return;
    [['red','6%',64,40,'5.4s','0s'],['gold','19%',66,34,'4.8s','.6s'],['ice','31%',44,28,'6s','1.1s'],
     ['green','88%',72,38,'5.1s','.3s'],['red','75%',78,30,'5.8s','.9s'],['gold','63%',40,26,'4.6s','1.4s']].forEach(function(o,i){
      var d=document.createElement('div');d.className='xm-orn';d.setAttribute('aria-hidden','true');
      d.style.cssText='left:'+o[1]+';--len:'+o[2]+'px;--size:'+o[3]+'px;--t:'+o[4]+';--d:'+o[5];
      d.innerHTML='<div class="xm-orn-line"></div>'+ball(o[0],i);e.appendChild(d)})
  }

  /* ---------- العنوان ---------- */
  function words(box){var l=L(),ws=TXT[l].split(' ');
    box.innerHTML=ws.map(function(w,i){return '<span class="xm-w" style="--i:'+i+'">'+w+'</span>'}).join('')}
  function greeting(){
    var t=document.querySelector('#entry .entry-title');
    if(t&&t.parentNode){var g=document.createElement('div');g.className='xm-hero';
      g.innerHTML='<div class="xm-rule"><i></i>'+STAR+'<i></i></div><div class="xm-title" role="heading" aria-level="2"></div>'
        +[0,.9,1.7,2.4].map(function(d){return STAR.replace('<svg','<svg class="xm-sp" style="--d:'+d+'s"')}).join('');
      t.parentNode.insertBefore(g,t);words(g.querySelector('.xm-title'))}
    var hc=document.getElementById('heroCard');
    if(hc&&hc.parentNode){var s=document.createElement('div');s.className='xm-strip';s.innerHTML=STAR+'<span class="xm-st"></span>'+STAR;hc.parentNode.appendChild(s)}
    function txt(){document.querySelectorAll('.xm-st').forEach(function(e){e.textContent=TXT[L()]});
      var tt=document.querySelector('.xm-title');if(tt)words(tt)}
    txt();new MutationObserver(txt).observe(root,{attributes:true,attributeFilter:['lang']})
  }

  /* ---------- الثلج: 3 طبقات عمق + لمعات ذهبية ---------- */
  function mkSprite(rgb,glow){var s=document.createElement('canvas'),n=48;s.width=s.height=n;var x=s.getContext('2d'),g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
    g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.35,'rgba('+rgb+','+glow+')');g.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=g;x.fillRect(0,0,n,n);return s}
  function snow(){
    if(reduce)return;
    var c=document.createElement('canvas');c.className='xm-snow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
    var x=c.getContext('2d'),W,H,dpr=Math.min(devicePixelRatio||1,2),raf=0,last=0,t0=0;
    var night=mkSprite('255,255,255',.55),day=mkSprite('96,130,225',.5),gold=mkSprite('255,214,120',.6);
    var small=innerWidth<700,layers=[{n:small?26:48,r:[1,2],v:[.3,.55],a:.45,sw:.25},{n:small?16:28,r:[2,3.4],v:[.6,1],a:.7,sw:.5},{n:small?6:11,r:[4,6.5],v:[1.3,1.9],a:.85,sw:.9}];
    var fl=[],gl=[];
    function size(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
    function mk(L,top){return{L:L,x:Math.random()*W,y:top?-12:Math.random()*H,r:L.r[0]+Math.random()*(L.r[1]-L.r[0]),v:L.v[0]+Math.random()*(L.v[1]-L.v[0]),s:Math.random()*6.28,w:.6+Math.random()*.8}}
    size();layers.forEach(function(L){for(var i=0;i<L.n;i++)fl.push(mk(L,false))});
    for(var i=0;i<(small?4:7);i++)gl.push({x:Math.random()*W,y:Math.random()*H*.8,p:Math.random()*6.28,sp:.6+Math.random()*.8});
    function tick(ts){
      var dt=Math.min(40,ts-(last||ts))/16.67;last=ts;t0+=dt;
      var wind=Math.sin(t0*.0075)*.35+Math.sin(t0*.0023)*.25,light=root.dataset.olvTheme==='light',sp=light?day:night;
      x.clearRect(0,0,W,H);
      for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.v*dt;f.s+=.018*dt*f.w;f.x+=(Math.sin(f.s)*.4+wind*f.L.sw*1.6)*dt;
        if(f.y>H+10||f.x<-20||f.x>W+20){fl[i]=mk(f.L,true);if(f.x<-20)fl[i].x=W+10;else if(f.x>W+20)fl[i].x=-10;continue}
        x.globalAlpha=f.L.a*(light?.9:1);x.drawImage(sp,f.x-f.r*2,f.y-f.r*2,f.r*4,f.r*4)}
      x.globalAlpha=1;
      for(var j=0;j<gl.length;j++){var g=gl[j];g.p+=.03*g.sp*dt;var o=Math.max(0,Math.sin(g.p));
        if(o<=0.01&&Math.sin(g.p-.03*g.sp*dt)>0){g.x=Math.random()*W;g.y=Math.random()*H*.8}
        if(o>.01){var r=2+o*5;x.globalAlpha=o*.9;x.drawImage(gold,g.x-r*2,g.y-r*2,r*4,r*4)}}
      x.globalAlpha=1;raf=requestAnimationFrame(tick)}
    function go(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
    function stop(){cancelAnimationFrame(raf);raf=0}
    document.addEventListener('visibilitychange',function(){document.hidden?stop():go()});
    addEventListener('resize',function(){size()});go();
  }

  /* ---------- نجوم تتطاير لما الزبون يضغط «ابدأ التجربة» ---------- */
  function confetti(ev){
    if(reduce)return;
    var c=document.createElement('canvas');c.className='xm-fx';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
    var dpr=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;c.width=W*dpr;c.height=H*dpr;var x=c.getContext('2d');x.scale(dpr,dpr);
    var r=ev.currentTarget.getBoundingClientRect(),ox=r.left+r.width/2,oy=r.top+r.height/2,C=['#f4c45a','#ffe08a','#e0364f','#3fd6a0','#ffffff'],P=[];
    for(var i=0;i<46;i++){var a=Math.random()*6.28,v=3+Math.random()*7;P.push({x:ox,y:oy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,r:2+Math.random()*3.5,c:C[i%5],rot:Math.random()*6,vr:(Math.random()-.5)*.3,s:Math.random()<.5})}
    var t=0;(function f(){t++;x.clearRect(0,0,W,H);
      P.forEach(function(p){p.vy+=.22;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=Math.max(0,1-t/70);x.fillStyle=p.c;
        if(p.s){x.beginPath();for(var k=0;k<8;k++){var rr=k%2?p.r*.45:p.r*1.5,aa=k*Math.PI/4;x.lineTo(Math.cos(aa)*rr,Math.sin(aa)*rr)}x.closePath();x.fill()}else x.fillRect(-p.r,-p.r*.5,p.r*2,p.r)
        x.restore()});
      if(t<72)requestAnimationFrame(f);else c.remove()})()
  }

  function start(){
    garland();addEventListener('resize',function(){clearTimeout(start._t);start._t=setTimeout(garland,150)});
    greeting();ornaments();snow();
    var b=document.getElementById('enterBtn');if(b)b.addEventListener('click',confetti)
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
