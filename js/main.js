/* ASEES: language switch, LTR numbers, nav, forms, WhatsApp, tracking */
/* ASEES 2026-12-12: recovered v12 base, bilingual clean URLs, grounded WhatsApp routing */
const ASEES_CONFIG = {
  WHATSAPP_NUMBER: "+966563999128",
  WHATSAPP_GENERAL: "+966563999128",
  WHATSAPP_CONTAINERS: "+966581418840",
  WHATSAPP_DISPLAY: "+966 56 399 9128",
  GA4_ID: "", GTM_ID: ""
};
window.ASEES_CONFIG = ASEES_CONFIG;
window.dataLayer = window.dataLayer || [];
function trackEvent(name, params){
  try{ window.dataLayer.push(Object.assign({event:name}, params||{})); if(typeof window.gtag==='function') window.gtag('event', name, params||{}); }catch(e){}
}
function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function wrapNumbersHtml(text){
  var esc = escapeHtml(text).replace(/\{i:(\w+)\}/g,'<i class="ic i-$1" aria-hidden="true"></i>');
  return esc.replace(/(ISO\s?\d+|\+\d[\d\s\-–—]*\d\+?|\d[\d\s\-–—]+\d\+?|\d+(?:\.\d+)?\+?)/g, function(m){
    return '<span dir="ltr" class="num">' + m.trim() + '</span>';
  });
}
function wrapNumbersInTextNodes(root){
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:function(n){
    if(!/\d/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    var p=n.parentElement;
    if(p && p.closest('script,style,select,option,textarea,.num')) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; }});
  var nodes=[], n; while((n=walker.nextNode())) nodes.push(n);
  nodes.forEach(function(t){ var s=document.createElement('span'); s.innerHTML=wrapNumbersHtml(t.nodeValue); t.parentNode.replaceChild(s,t); });
}
function getLang(){
  return document.documentElement.lang || 'ar';
}
function applyLang(lang){
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  var t=document.querySelector('title'); if(t && t.dataset[lang]) document.title=t.dataset[lang];
  document.querySelectorAll('[data-en]').forEach(function(el){
    if(el.tagName==='OPTION'){ var o=el.dataset[lang]; if(o) el.textContent=o; return; }
    var v=el.dataset[lang]; if(v!==undefined && v!=='') el.innerHTML=wrapNumbersHtml(v);
  });
  document.querySelectorAll('[data-en-ph]').forEach(function(el){ var v=el.dataset[lang+'Ph']; if(v) el.placeholder=v; });
  document.querySelectorAll('img[data-alt-en]').forEach(function(im){ var v = lang==='ar' ? im.getAttribute('data-alt-ar') : im.getAttribute('data-alt-en'); if(v) im.setAttribute('alt', v); });
  document.querySelectorAll('.lang-switch').forEach(function(b){ b.textContent = lang==='ar' ? 'English' : 'العربية'; });
  wrapNumbersInTextNodes(document.body);
  // Language is selected by the URL: Arabic at the root, English under /en/.
}
function setLang(lang){ /* Language links navigate to / or /en/ directly. */ }
function initCarousels(){
  document.querySelectorAll('[data-car]').forEach(function(car){
    if(car.dataset.init) return; car.dataset.init='1';
    var vp=car.querySelector('.car-vp'), track=car.querySelector('.car-track');
    var items=[].slice.call(track.children); if(!items.length) return;
    var dots=car.querySelector('.car-dots'), i=0, startX=null, timer=null;
    var dts=items.map(function(_,k){ var d=document.createElement('button'); d.type='button'; d.setAttribute('aria-label','Slide '+(k+1)); d.addEventListener('click',function(){go(k); play();}); if(dots) dots.appendChild(d); return d; });
    function step(){ return items[0].offsetWidth + (parseFloat(getComputedStyle(track).gap)||22); }
    function go(n){ i=((n%items.length)+items.length)%items.length;
      var off=vp.clientWidth/2 - items[0].offsetWidth/2 - i*step();
      if(getComputedStyle(track).direction==='rtl') off=-off;
      track.style.transform='translateX('+off+'px)';
      items.forEach(function(it,k){ it.classList.toggle('on',k===i); });
      dts.forEach(function(d,k){ d.classList.toggle('on',k===i); }); }
    function stop(){ if(timer){ clearInterval(timer); timer=null; } }
    function play(){ stop(); timer=setInterval(function(){ if(!document.hidden) go(i+1); },2600); }
    var pv=car.querySelector('.car-prev'), nx=car.querySelector('.car-next');
    if(pv) pv.addEventListener('click',function(){go(i-1); play();});
    if(nx) nx.addEventListener('click',function(){go(i+1); play();});
    car.addEventListener('mouseenter',stop);
    car.addEventListener('mouseleave',play);
    vp.addEventListener('pointerdown',function(e){ stop(); startX=e.clientX; });
    vp.addEventListener('pointerup',function(e){ if(startX===null){ play(); return; } var d=e.clientX-startX; if(Math.abs(d)>40) go(d<0?i+1:i-1); startX=null; play(); });
    vp.addEventListener('pointercancel',function(){ startX=null; play(); });
    window.addEventListener('resize',function(){ go(i); });
    go(0); play();
  });
}
document.addEventListener('DOMContentLoaded', initCarousels);
function waLink(msg, num){ return 'https://wa.me/'+(num||ASEES_CONFIG.WHATSAPP_NUMBER).replace(/\D/g,'')+'?text='+encodeURIComponent(msg||''); }
document.addEventListener('DOMContentLoaded', function(){
  applyLang(getLang());

  var tg=document.querySelector('.nav-toggle'), nv=document.querySelector('nav.main');
  if(tg && nv) tg.addEventListener('click', function(){ nv.classList.toggle('open'); });
  document.querySelectorAll('[data-wa]').forEach(function(a){
    var ar=document.documentElement.lang==='ar';
    a.setAttribute('href', waLink(a.dataset.waMsg||'', a.dataset.waNum)); a.setAttribute('target','_blank'); a.setAttribute('rel','noopener');
    a.addEventListener('click', function(){ trackEvent('click_whatsapp'); });
  });
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){ a.addEventListener('click', function(){ trackEvent('click_call',{number:a.getAttribute('href')}); }); });
  document.querySelectorAll('form[data-form]').forEach(function(form){
    var msg=form.querySelector('.form-msg'), btn=form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var ar=document.documentElement.lang==='ar';
      msg.className='form-msg'; msg.textContent='';
      var f=form.querySelector('input[type="file"]');
      if(f && f.files && f.files[0]){
        var file=f.files[0];
        if(!/^image\//.test(file.type) || file.size>5*1024*1024){ msg.classList.add('err'); msg.textContent= ar ? 'الصورة يجب أن تكون بصيغة JPG أو PNG وبحجم لا يتجاوز 5 ميجابايت.' : 'The photo must be an image (JPG or PNG) up to 5 MB.'; return; }
      }
      var old=btn.innerHTML; btn.disabled=true; btn.textContent= ar ? 'جارٍ الإرسال...' : 'Sending...';
      fetch(form.getAttribute('action'), {method:'POST', body:new FormData(form)})
        .then(function(r){ return r.json().catch(function(){ return {ok:false}; }); })
        .then(function(d){
          if(d && d.ok){ msg.classList.add('ok'); msg.textContent= ar ? 'شكراً لك. وصل طلبك وسنتصل بك قريباً.' : 'Thank you. Your request was received and we will call you soon.'; form.reset(); trackEvent('form_submit',{form:(form.querySelector('[name=form_type]')||{}).value}); }
          else throw new Error('x');
        })
        .catch(function(){
          msg.classList.add('err'); msg.textContent= ar ? 'تعذّر الإرسال. تواصل معنا عبر الاتصال أو واتساب.' : 'Could not send. Please call us or use WhatsApp.';
          var w=form.querySelector('[data-wa-fallback]'); if(w) w.style.display='';
        })
        .then(function(){ btn.disabled=false; btn.innerHTML=old; applyLang(document.documentElement.lang); });
    });
  });
  document.querySelectorAll('[data-wa-fallback]').forEach(function(b){
    b.addEventListener('click', function(){
      var form=b.closest('form'); var n=(form.querySelector('[name=name]')||{}).value||''; var p=(form.querySelector('[name=phone]')||{}).value||''; var m=(form.querySelector('[name=message]')||{}).value||'';
      window.open(waLink('ASEES quotation request. Name: '+n+' Phone: '+p+' '+m, b.dataset.waNum),'_blank');
    });
  });
});
