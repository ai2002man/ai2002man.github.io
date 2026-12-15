(function(){
  var h=document.querySelector('header.site');
  function s(){ if(h) h.classList.toggle('scrolled', window.scrollY>8); }
  window.addEventListener('scroll', s, {passive:true}); s();
  var els=[].slice.call(document.querySelectorAll('.rv'));
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in')}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  els.forEach(function(e){ io.observe(e); });
  setTimeout(function(){ els.forEach(function(e){ if(e.getBoundingClientRect().top<innerHeight) e.classList.add('in'); }); },1500);
})();
(function(){var tg=document.querySelector('.nav-toggle'),nv=document.querySelector('nav.main');if(!tg||!nv)return;tg.setAttribute('aria-controls','mainnav');tg.setAttribute('aria-expanded','false');
function sync(){tg.setAttribute('aria-expanded',nv.classList.contains('open')?'true':'false')}
tg.addEventListener('click',function(){setTimeout(sync,0)});
nv.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nv.classList.remove('open');sync()})});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){nv.classList.remove('open');sync()}});
window.addEventListener('resize',function(){if(window.innerWidth>1060){nv.classList.remove('open');sync()}});})();
/* v11: WhatsApp quote flow + count-up */
(function(){
  document.querySelectorAll('form[data-waflow]').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var ar=document.documentElement.lang==='ar';
      function val(n){var s=f.querySelector('[name='+n+']'); if(!s||!s.value) return ''; var o=s.options[s.selectedIndex]; return (ar&&o.dataset.ar)?o.dataset.ar:(o.dataset.en||o.value);}
      var size=val('size'),city=val('city'),waste=val('waste'),L=[];
      if(ar){L.push('السلام عليكم، أرغب في عرض سعر من الطاقة الذكية.'); if(size)L.push('مقاس الحاوية: '+size); if(city)L.push('المدينة: '+city); if(waste)L.push('نوع المخلفات: '+waste);}
      else{L.push('Hello ASEES, I would like a quote.'); if(size)L.push('Container size: '+size); if(city)L.push('City: '+city); if(waste)L.push('Waste type: '+waste);}
      var num=(f.dataset.waNum||'966563999128').replace(/\D/g,'');
      try{ if(typeof trackEvent==='function') trackEvent('click_whatsapp_flow'); }catch(x){}
      window.open('https://wa.me/'+num+'?text='+encodeURIComponent(L.join('\n')),'_blank','noopener');
    });
  });
  var els=[].slice.call(document.querySelectorAll('[data-count]'));
  if(!els.length) return;
  function run(b){
    var to=parseInt(b.dataset.count,10); if(!to) return;
    var t0=null, dur=1400;
    function tick(ts){
      if(t0===null) t0=ts;
      var p=Math.min(1,(ts-t0)/dur), v=Math.round(to*(1-Math.pow(1-p,3)));
      var n=b.querySelector('.num'); if(n) n.textContent=v; 
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(function(){var n=b.querySelector('.num'); if(n) n.textContent=to;},dur+400);
  }
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){run(e.target);io.unobserve(e.target);}});},{threshold:.4});
  els.forEach(function(b){io.observe(b);});
})();
/* v12: size guide */
(function(){
  document.querySelectorAll('[data-sizerec]').forEach(function(r){
    var sel=r.querySelector('select'),out=r.querySelector('.sr-out'),wa=r.querySelector('.sr-wa');
    sel.addEventListener('change',function(){
      if(!sel.value){out.hidden=true;wa.hidden=true;return;}
      var o=sel.options[sel.selectedIndex],ar=document.documentElement.lang==='ar';
      out.querySelector('b').textContent=sel.value; out.hidden=false; wa.hidden=false;
      var job=(ar&&o.dataset.ar)?o.dataset.ar:o.dataset.en;
      var m=ar?('السلام عليكم، أرغب في حاوية '+sel.value+' ياردة. نوع العمل: '+job):('Hello ASEES, I would like a '+sel.value+' yard container. Job: '+job);
      wa.href='https://wa.me/'+(r.dataset.waNum||'966563999128')+'?text='+encodeURIComponent(m);
    });
  });
})();
