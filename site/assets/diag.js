(function(){
  if(window.__kubDiag) return; window.__kubDiag=1;
  var E=[];
  function add(m){ if(E.length<8) E.push(String(m).slice(0,300)); }
  window.addEventListener('error',function(e){ add((e.message||'error')+' @ '+String(e.filename||'').split('/').pop()+':'+(e.lineno||'')+':'+(e.colno||'')); },true);
  window.addEventListener('unhandledrejection',function(e){ var r=e.reason; add('promise: '+(r&&(r.stack||r.message)||r)); });
  var ce=console.error; console.error=function(){ try{ add(Array.prototype.map.call(arguments,function(a){return a&&a.stack?a.stack:String(a);}).join(' ')); }catch(x){} return ce.apply(console,arguments); };
  // snimka sadržaja (#kub-prerender) ostaje dok se stranica ne iscrta, pa se makne
  function swap(){
    var p=document.getElementById('kub-prerender'), r=document.getElementById('dc-root');
    if(!p) return true;
    if(r && (r.innerText||'').replace(/\s/g,'').length>200){
      p.parentNode.removeChild(p);
      var c=document.getElementById('kub-prerender-css'); if(c) c.parentNode.removeChild(c);
      return true;
    }
    return false;
  }
  if(window.MutationObserver){
    var q=0, mo=new MutationObserver(function(){
      if(q) return; q=1;
      (window.requestAnimationFrame||setTimeout)(function(){ q=0; if(swap()) mo.disconnect(); });
    });
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }
  setTimeout(function(){
    if(document.getElementById('kub-prerender')) return; // JS nije uspio, ali sadržaj je vidljiv
    var r=document.getElementById('dc-root');
    if(r && (r.innerText||'').replace(/\s/g,'').length>200) return;
    var d=document.createElement('div');
    d.setAttribute('style','position:fixed;inset:0;z-index:99999;background:#F3F4FB;color:#141414;font:16px/1.5 -apple-system,Helvetica,Arial,sans-serif;padding:32px 22px;overflow:auto');
    d.innerHTML='<p style="font-size:22px;font-weight:700;color:#0A2FE0;margin:0 0 12px">Stranica se nije učitala</p><p style="margin:0 0 16px">Pokušaj osvježiti stranicu. Ako se ponovi, pošalji snimku ovog zaslona na info@kub.hr.</p><button type="button" style="padding:12px 20px;border:0;border-radius:999px;background:#0A2FE0;color:#fff;font-weight:700;font-size:16px">Osvježi</button><pre style="margin-top:20px;white-space:pre-wrap;font-size:12px;color:#4A4A4A"></pre>';
    d.querySelector('button').onclick=function(){ location.reload(); };
    d.querySelector('pre').textContent=(navigator.userAgent+'\n'+(r?'root: da':'root: ne')+'\n\n'+(E.join('\n\n')||'bez prijavljene greške'));
    document.body.appendChild(d);
  },6000);
})();
