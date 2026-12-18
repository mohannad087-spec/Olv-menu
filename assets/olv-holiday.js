/* زينة الأعياد: ثلج + أضواء + تهنئة. بتشتغل من 15 ديسمبر لـ 6 يناير (توقيت عمّان).
   ?holiday=1 بيفرضها، ?holiday=0 بيطفيها (وبيتذكّر الاختيار بنفس الجهاز). ما بتمس الطلب. */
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
  var STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l2.7 6.3 6.8.6-5.2 4.5 1.6 6.7L12 16.3 6.1 19.9l1.6-6.7L2.5 8.7l6.8-.6z"/></svg>';
  var TXT={ar:['عيد ميلاد مجيد وكل عام وأنتم بخير','كل عام وأنتم بخير، وسنة سعيدة'],en:['Merry Christmas & Happy New Year','Merry Christmas & Happy New Year']};
  function L(){return root.lang==='en'?'en':'ar'}

  function build(){
    // أضواء
    var g=document.createElement('div');g.className='xm-lights';g.setAttribute('aria-hidden','true');
    var n=Math.max(10,Math.min(26,Math.round(innerWidth/38)));
    for(var i=0;i<n;i++){var b=document.createElement('i');b.className='xm-bulb';b.style.setProperty('--d',((i*0.37)%2.4).toFixed(2)+'s');g.appendChild(b)}
    document.body.appendChild(g);
    // تهنئة الترحيب
    var t=document.querySelector('#entry .entry-title');
    if(t&&t.parentNode){var gr=document.createElement('div');gr.className='xm-greet';gr.innerHTML=STAR+'<span class="xm-t0"></span>';t.parentNode.insertBefore(gr,t)}
    // شريط تحت الشعار
    var hc=document.getElementById('heroCard');
    if(hc&&hc.parentNode){var s=document.createElement('div');s.className='xm-strip';s.innerHTML=STAR+'<span class="xm-t1"></span>';hc.parentNode.appendChild(s)}
    function txt(){var l=L();document.querySelectorAll('.xm-t0').forEach(function(e){e.textContent=TXT[l][0]});document.querySelectorAll('.xm-t1').forEach(function(e){e.textContent=TXT[l][1]})}
    txt();new MutationObserver(txt).observe(root,{attributes:true,attributeFilter:['lang']});
  }

  function snow(){
    if(reduce)return;
    var c=document.createElement('canvas');c.className='xm-snow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
    var x=c.getContext('2d'),W,H,dpr=Math.min(devicePixelRatio||1,2),flakes=[],raf=0;
    var N=innerWidth<700?38:70;
    function size(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}
    function mk(top){return{x:Math.random()*W,y:top?-10:Math.random()*H,r:Math.random()*2.2+.8,v:Math.random()*.7+.35,s:Math.random()*Math.PI*2,a:Math.random()*.5+.4}}
    size();for(var i=0;i<N;i++)flakes.push(mk(false));
    function tick(){
      x.clearRect(0,0,W,H);
      var light=root.dataset.olvTheme==='light';
      x.fillStyle=light?'rgba(120,150,230,':'rgba(255,255,255,';
      for(var i=0;i<flakes.length;i++){var f=flakes[i];f.y+=f.v;f.s+=.012;f.x+=Math.sin(f.s)*.35;
        if(f.y>H+6){flakes[i]=mk(true);continue}
        x.beginPath();x.fillStyle=(light?'rgba(110,140,225,':'rgba(255,255,255,')+(light?f.a*.75:f.a)+')';x.arc(f.x,f.y,f.r,0,6.283);x.fill()}
      raf=requestAnimationFrame(tick)}
    function go(){if(!raf)raf=requestAnimationFrame(tick)}
    function stop(){cancelAnimationFrame(raf);raf=0}
    document.addEventListener('visibilitychange',function(){document.hidden?stop():go()});
    addEventListener('resize',size);go();
  }

  function start(){build();snow()}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
