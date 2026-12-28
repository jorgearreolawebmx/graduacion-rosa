(function(){
'use strict';
var G=window.GRAD,A=window.ALUMNOS,$=function(s){return document.querySelector(s)},quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
document.querySelectorAll('[data-t]').forEach(function(e){e.textContent=G[e.dataset.t]});
var pedido=new URLSearchParams(location.search).get('g'),suyo=A.findIndex(function(a){return a.id===pedido});

/* ---------- entrada: las puertas ---------- */
var ent=$('#entrada'),vid=$('#sobre'),fon=$('#fondo'),abierto=false,reloj;
if(suyo>=0){$('#para').textContent='Invita '+A[suyo].nombre;$('#para').hidden=false}
function entra(){
  if(abierto)return;abierto=true;clearTimeout(reloj);
  document.body.classList.remove('cerrado');$('#invitacion').inert=false;ent.classList.add('fuera');$('#musica').hidden=false;
  fon.src='assets/fondo.mp4';if(!quieto)fon.play().catch(function(){});
  setTimeout(function(){ent.remove()},950);
  if(suyo>=0)setTimeout(function(){abre(suyo,true)},1500);
}
$('#abrir').onclick=function(){
  suena(true);if(quieto)return entra();
  ent.classList.add('abriendo');vid.currentTime=0;
  reloj=setTimeout(entra,7000);                      /* si el video no carga, se entra igual */
  var p=vid.play();if(p)p.catch(entra);
};
vid.addEventListener('ended',entra);vid.addEventListener('error',function(){if(ent.classList.contains('abriendo'))entra()});
$('#saltar').onclick=function(){suena(true);entra()};

/* ---------- música ---------- */
var can=$('#cancion'),bm=$('#musica');can.volume=.6;
function pinta(){var s=!can.paused;bm.setAttribute('aria-pressed',s);bm.setAttribute('aria-label',s?'Pausar música':'Reproducir música')}
function suena(s){if(s){var p=can.play();if(p)p.catch(function(){})}else can.pause()}
can.addEventListener('play',pinta);can.addEventListener('pause',pinta);bm.onclick=function(){suena(can.paused)};
var estaba=false;document.addEventListener('visibilitychange',function(){if(document.hidden){estaba=!can.paused;can.pause()}else if(estaba)suena(true)});

/* ---------- zoom de fotos: pellizco, doble toque, botones o rueda ---------- */
var visor=$('#visor'),abreVisor,cierraVisor;
(function(){
  var im=$('#v-img'),guia=$('#v-guia'),fotos=[],n=0,s=1,x=0,y=0,w0=1,h0=1,max=4,P=new Map(),ini=null,ult=0,ux=0,uy=0,foco,turno=0,relojG,columna=$('#columna');
  function lim(v,t,m){return t<=m?(m-t)/2:Math.max(m-t,Math.min(0,v))}
  function pon(suave){var W=visor.clientWidth,H=visor.clientHeight;x=lim(x,w0*s,W);y=lim(y,h0*s,H);im.classList.toggle('suave',!!suave&&!quieto);im.style.transform='translate('+x+'px,'+y+'px) scale('+s+')';$('#v-menos').disabled=s<=1.01;$('#v-mas').disabled=s>=max-.01}
  function zoom(k,cx,cy,suave){k=Math.max(1,Math.min(max,k));x=cx-(cx-x)*k/s;y=cy-(cy-y)*k/s;s=k;pon(suave)}
  function centro(f){guia.classList.add('fuera');zoom(s*f,visor.clientWidth/2,visor.clientHeight/2,true)}
  function encaja(r){var k=Math.min(visor.clientWidth/r,visor.clientHeight);w0=k*r;h0=k;im.style.width=w0+'px';im.style.height=h0+'px'}
  function muestra(k,desde){
    n=(k+fotos.length)%fotos.length;var f=fotos[n],t=++turno,g=new Image();max=f.max||5;im.alt=f.alt;im.src=f.chica;
    function mide(){if(t!==turno)return;encaja(im.naturalWidth/im.naturalHeight);s=1;x=y=0;if(desde){s=Math.max(1,Math.min(max,desde.width/w0));x=desde.left;y=desde.top}pon()}
    im.onload=function(){im.onload=null;mide()};if(im.complete&&im.naturalWidth){im.onload=null;mide()}
    g.onload=function(){if(t===turno){im.onload=null;im.src=g.src}};g.src='assets/grande/'+f.id+'.webp';
  }
  abreVisor=function(l,k,desde){
    if(!visor.hidden)return;fotos=l;foco=document.activeElement;visor.hidden=false;document.body.classList.add('viendo');columna.inert=true;P.clear();ini=null;ult=0;
    $('#v-ant').hidden=$('#v-sig').hidden=l.length<2;guia.classList.remove('fuera');clearTimeout(relojG);relojG=setTimeout(function(){guia.classList.add('fuera')},3500);
    history.pushState({visor:1},'');muestra(k,desde);$('#v-cerrar').focus({preventScroll:true});
  };
  cierraVisor=function(){visor.hidden=true;turno++;im.removeAttribute('src');document.body.classList.remove('viendo');columna.inert=false;if(foco&&foco.focus)foco.focus({preventScroll:true})};
  function arranca(){var a=[...P.values()];ini=a.length>1?{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,s:s,cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,x:x,y:y,dos:true}:a.length?{cx:a[0].x,cy:a[0].y,x:x,y:y,t:performance.now(),dos:!!(ini&&ini.dos)}:null}
  /* recibe los dedos que ya estaban sobre la foto para seguir el mismo pellizco */
  visor.toma=function(l){l.forEach(function(e){P.set(e.id,{x:e.x,y:e.y});try{visor.setPointerCapture(e.id)}catch(_){}});arranca()};
  visor.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});visor.setPointerCapture(e.pointerId);if(P.size===1)ini=null;arranca()});
  visor.addEventListener('pointermove',function(e){if(!P.has(e.pointerId)||!ini)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});var a=[...P.values()];
    if(a.length>1){var cx=(a[0].x+a[1].x)/2,cy=(a[0].y+a[1].y)/2,k=Math.max(1,Math.min(max,ini.s*Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)/ini.d));x=cx-(ini.cx-ini.x)*k/ini.s;y=cy-(ini.cy-ini.y)*k/ini.s;s=k;pon();guia.classList.add('fuera')}
    else{x=ini.x+a[0].x-ini.cx;y=ini.y+a[0].y-ini.cy;pon()}});
  function suelta(e){if(!P.has(e.pointerId))return;P.delete(e.pointerId);
    if(!P.size&&ini&&e.type==='pointerup'&&!ini.dos){var dx=e.clientX-ini.cx,dy=e.clientY-ini.cy,t=performance.now();
      if(Math.hypot(dx,dy)<10&&t-ini.t<300){if(t-ult<320&&Math.hypot(e.clientX-ux,e.clientY-uy)<40){ult=0;guia.classList.add('fuera');s>1.4?zoom(1,e.clientX,e.clientY,true):zoom(Math.min(max,3),e.clientX,e.clientY,true)}else{ult=t;ux=e.clientX;uy=e.clientY}}
      else if(s<1.05&&fotos.length>1&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)muestra(n+(dx<0?1:-1))}
    if(P.size)arranca();else ini=null}
  visor.addEventListener('pointerup',suelta);visor.addEventListener('pointercancel',suelta);
  visor.addEventListener('wheel',function(e){e.preventDefault();guia.classList.add('fuera');zoom(s*Math.exp(-e.deltaY*.0018),e.clientX,e.clientY)},{passive:false});
  $('#v-mas').onclick=function(){centro(1.6)};$('#v-menos').onclick=function(){centro(1/1.6)};$('#v-ant').onclick=function(){muestra(n-1)};$('#v-sig').onclick=function(){muestra(n+1)};$('#v-cerrar').onclick=function(){history.back()};
  addEventListener('resize',function(){if(visor.hidden||!im.naturalWidth)return;encaja(im.naturalWidth/im.naturalHeight);pon()});
  addEventListener('keydown',function(e){if(visor.hidden)return;e.stopImmediatePropagation();if(e.key==='Escape')history.back();if(e.key==='+')centro(1.6);if(e.key==='-')centro(1/1.6);if(fotos.length>1&&e.key==='ArrowRight')muestra(n+1);if(fotos.length>1&&e.key==='ArrowLeft')muestra(n-1)},true);
})();
/* un toque o dos dedos sobre la foto abren el zoom */
function ampliable(e,abrir,toque){
  var D=new Map(),x0,y0,lejos=false;
  e.addEventListener('pointerdown',function(v){if(!D.size){x0=v.clientX;y0=v.clientY;lejos=false}D.set(v.pointerId,{id:v.pointerId,x:v.clientX,y:v.clientY});if(D.size===2){var l=[...D.values()];D.clear();lejos=true;abrir();visor.toma(l)}});
  e.addEventListener('pointermove',function(v){var d=D.get(v.pointerId);if(!d)return;d.x=v.clientX;d.y=v.clientY;if(Math.hypot(d.x-x0,d.y-y0)>8)lejos=true});
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){e.addEventListener(t,function(v){D.delete(v.pointerId)})});
  e.addEventListener('click',function(){if(!lejos)(toque||abrir)()});
}

/* si una foto falla por mala señal, se vuelve a pedir hasta tres veces */
document.addEventListener('error',function(e){var i=e.target;if(!i||i.tagName!=='IMG')return;var n=+(i.dataset.re||0);if(n>2)return;i.dataset.re=n+1;var u=i.src.split('?')[0];setTimeout(function(){if(i.src.split('?')[0]===u)i.src=u+'?r='+(n+1)},900*(n+1))},true);

/* ---------- portada: muro de retratos que se mueve solo ---------- */
(function(){
  var m=$('#muro');
  [0,1,2].forEach(function(c){
    var t=el('div','tira'),l=A.map(function(a,i){return i}).filter(function(i){return i%3===c});if(l.length<5)l.push((c+3)%A.length);
    [0,1].forEach(function(v){l.forEach(function(n){var b=el('button'),i=el('img');b.type='button';i.src='assets/mini/'+A[n].id+'.webp';i.alt='';i.width=440;i.height=550;i.draggable=false;if(v){b.tabIndex=-1;b.setAttribute('aria-hidden','true')}else b.setAttribute('aria-label','Abrir la página de '+A[n].nombre);
      b.append(i);t.append(b);ampliable(b,function(){amplia(n)},function(){abre(n)})})});
    m.append(t);
  });
  new IntersectionObserver(function(e){m.classList.toggle('quieto',!e[0].isIntersecting)}).observe(m);
})();

/* ---------- cuenta regresiva ---------- */
var fecha=new Date(G.fecha),cu=$('#cuenta'),nn=['días','horas','min','seg'].map(function(n){var d=el('div'),b=el('b');d.append(b,el('span','',n));cu.append(d);return b});
function tic(){var s=Math.max(0,Math.floor((fecha-Date.now())/1000));[Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60].forEach(function(v,i){nn[i].textContent=i?String(v).padStart(2,'0'):v})}
tic();setInterval(tic,1000);

/* ---------- la fecha bajo el listón ---------- */
(function(){
  var f=$('#fecha'),b=$('#jala'),x0=null,p=0,p0=0,hecho=false;
  function pon(v){p=Math.max(0,Math.min(1,v));f.style.setProperty('--p',p);f.style.setProperty('--x',(p*100)+'%')}
  function fin(){if(hecho)return;hecho=true;f.classList.add('suave','lista');pon(1);b.tabIndex=-1;$('#pista').textContent='¡Te esperamos!';$('#f-lista').textContent=G.fechaTexto}
  b.addEventListener('pointerdown',function(e){if(hecho)return;x0=e.clientX;p0=p;b.setPointerCapture(e.pointerId);f.classList.remove('suave')});
  b.addEventListener('pointermove',function(e){if(x0==null)return;pon(p0+(e.clientX-x0)/(f.clientWidth-80));if(p>.8){x0=null;fin()}});
  function suelta(){if(x0==null)return;x0=null;f.classList.add('suave');p>.45?fin():pon(0)}
  b.addEventListener('pointerup',suelta);b.addEventListener('pointercancel',suelta);b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fin()}});
})();

/* ---------- lugares, programa, galería ---------- */
G.lugares.forEach(function(l){var t=el('section','lugar '+l.tono),i=el('img','arte ap');i.src='assets/r/'+l.arte+'.webp';i.alt='';i.loading='lazy';i.width=700;i.height=l.arte==='copas'?961:472;
  var b=el('a','btn ap','Ver ubicación');b.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(l.mapa);b.target='_blank';b.rel='noopener';
  t.append(i,el('h2','ap',l.titulo),el('p','hora ap',l.hora),el('p','sitio ap',l.sitio),el('p','ap',l.dir),b);$('#lugares').append(t)});
G.programa.forEach(function(p){var l=el('li','ap');l.append(el('time','',p[0]),el('b','',p[1]));$('#programa').append(l)});

/* ---------- anuario ---------- */
A.forEach(function(a,n){
  var b=el('button','ficha'),i=el('img');b.type='button';i.src='assets/alumnos/'+a.id+'.webp';i.loading='lazy';i.alt='';i.width=900;i.height=1350;b.append(i,el('b','',a.nombre),el('span','',a.frase));b.onclick=function(){abre(n)};$('#pasarela').append(b);
});
A.map(function(a,n){return n}).sort(function(x,y){return A[x].nombre.localeCompare(A[y].nombre,'es')}).forEach(function(n){var b=el('button','',A[n].nombre);b.type='button';b.onclick=function(){abre(n)};$('#indice').append(b)});

var pag=$('#pagina'),act=-1,volver,LL='grad-rosa-dedicatorias-v1';
function mias(){try{return JSON.parse(localStorage.getItem(LL))||{}}catch(e){return {}}}
function tarj(d,n){var c=el('div','dedi'+(n?' nueva':''));c.append(el('p','',d.texto),el('cite','',d.de));return c}
function llena(n){
  act=(n+A.length)%A.length;var a=A[act],f=$('#p-foto'),pila=a.nombre.split(' ')[0];
  f.src='assets/alumnos/'+a.id+'.webp';f.alt='Retrato de '+a.nombre;$('#p-num').textContent=(act+1)+' / '+A.length;$('#p-nombre').textContent=a.nombre;$('#p-frase').textContent='«'+a.frase+'»';$('#p-recuerdo').textContent=a.recuerdo;
  var z=$('#p-dedi');z.replaceChildren();(mias()[a.id]||[]).slice().reverse().forEach(function(d){z.append(tarj(d,true))});a.dedicatorias.forEach(function(d){z.append(tarj(d))});
  $('#d-tit').textContent='Escríbele a '+pila;$('#d-nota').textContent='';$('#dedica').reset();$('#p-hoja').scrollTop=0;
  [act+1,act-1].forEach(function(k){new Image().src='assets/alumnos/'+A[(k+A.length)%A.length].id+'.webp'});
}
function abre(n){volver=document.activeElement;llena(n);pag.hidden=false;document.body.classList.add('leyendo');$('#invitacion').inert=true;history.pushState({anuario:1},'');$('#p-cerrar').focus({preventScroll:true})}
function cierra(){if(pag.hidden)return;pag.hidden=true;document.body.classList.remove('leyendo');$('#invitacion').inert=false;if(volver&&volver.focus)volver.focus({preventScroll:true})}
addEventListener('popstate',function(){visor.hidden?cierra():cierraVisor()});
function amplia(n){var a=A[n];abreVisor([{id:a.id,chica:'assets/alumnos/'+a.id+'.webp',alt:'Retrato de '+a.nombre}],0)}
ampliable($('#p-foto'),function(){amplia(act)});$('#ver-foto').onclick=function(){amplia(act)};
$('#p-cerrar').onclick=function(){history.back()};
$('#p-ant').onclick=function(){llena(act-1)};$('#p-sig').onclick=function(){llena(act+1)};
addEventListener('keydown',function(e){if(pag.hidden||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape')history.back();if(e.key==='ArrowRight')llena(act+1);if(e.key==='ArrowLeft')llena(act-1)});
var tx=null,ty;$('#p-foto').addEventListener('touchstart',function(e){if(e.touches.length>1){tx=null;return}tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
$('#p-foto').addEventListener('touchend',function(e){if(tx==null)return;var dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;tx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)llena(act+(dx<0?1:-1))});
$('#dedica').addEventListener('submit',function(e){
  e.preventDefault();var a=A[act],d={texto:$('#d-texto').value.trim(),de:$('#d-de').value.trim()};if(!d.texto||!d.de)return;
  var nota=$('#d-nota');
  function lista(t){var c=tarj(d,true);$('#p-dedi').prepend(c);$('#dedica').reset();nota.textContent=t;c.scrollIntoView({behavior:quieto?'auto':'smooth',block:'center'})}
  if(G.dedicatoriasAPI){nota.textContent='Guardando tu dedicatoria…';fetch(G.dedicatoriasAPI,{method:'POST',body:JSON.stringify({alumno:a.id,texto:d.texto,de:d.de})}).then(function(r){return r.json()}).then(function(r){if(!r.ok)throw 0;lista('Tu dedicatoria quedó guardada.')}).catch(function(){nota.textContent='No se guardó. Revisa tu conexión y vuelve a tocar «Dejar dedicatoria».'})}
  else{try{var m=mias();(m[a.id]=m[a.id]||[]).push(d);localStorage.setItem(LL,JSON.stringify(m));lista('Listo. En esta muestra se guarda solo en este teléfono.')}catch(x){lista('Listo, pero este navegador no la conservará al cerrar.')}}
});

$('#p-ej').hidden=!!G.dedicatoriasAPI;

/* ---------- compartir ---------- */
function comparte(url,texto,b){
  if(navigator.share)return navigator.share({title:document.title,text:texto,url:url}).catch(function(){});
  var v=b.textContent;(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(function(){b.textContent='Enlace copiado';setTimeout(function(){b.textContent=v},2200)}).catch(function(){window.open('https://wa.me/?text='+encodeURIComponent(texto+' '+url),'_blank','noopener')});
}
var base=location.href.split(/[?#]/)[0];
$('#compartir').onclick=function(){comparte(base,'Te invitamos a nuestra graduación.',this)};
$('#p-comp').onclick=function(){var a=A[act];comparte(base+'?g='+a.id,'Déjale una dedicatoria a '+a.nombre+' en nuestro anuario de graduación.',this)};

/* ---------- confirmar asistencia ---------- */
(function(){
  var r=$('#riel'),p=r.firstElementChild,v=0,x0=null,tope=54,d0=0,movio;
  function pon(d){p.style.transform='translateX('+d+'px)'}
  function fija(n){v=n;pon(n*tope);r.setAttribute('aria-valuenow',n);r.setAttribute('aria-valuetext',n>0?'Sí, asistiré':n<0?'No podré':'Sin responder');$('#et-si').style.opacity=n<0?.45:1;$('#et-no').style.opacity=n>0?.45:1;$('#rsvp').hidden=!n;$('#solo-si').hidden=n<0;$('#respuesta').textContent=n>0?'¡Qué gusto! Ahí nos vemos.':'Te vamos a extrañar.'}
  r.addEventListener('pointerdown',function(e){x0=e.clientX;d0=v*tope;movio=false;r.setPointerCapture(e.pointerId);r.classList.add('arrastra')});
  r.addEventListener('pointermove',function(e){if(x0==null)return;if(Math.abs(e.clientX-x0)>4)movio=true;pon(Math.max(-tope,Math.min(tope,d0+e.clientX-x0)))});
  r.addEventListener('pointerup',function(e){if(x0==null)return;var b=r.getBoundingClientRect(),d=movio?d0+e.clientX-x0:e.clientX-b.left-b.width/2;x0=null;r.classList.remove('arrastra');Math.abs(d)>14?fija(d>0?1:-1):pon(v*tope)});
  r.addEventListener('pointercancel',function(){x0=null;r.classList.remove('arrastra');pon(v*tope)});
  r.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();fija(1)}if(e.key==='ArrowLeft'){e.preventDefault();fija(-1)}});
  $('#rsvp').addEventListener('submit',function(e){e.preventDefault();var n=$('#r-nombre').value.trim();if(!n)return;
    var t=v>0?'¡Hola! Confirmo mi asistencia a la graduación de Administración, generación '+G.generacion+'. Seremos '+$('#r-cuantos').value+'.':'¡Hola! No podré asistir a la graduación de Administración, generación '+G.generacion+'. ¡Muchas felicidades!';
    window.open('https://wa.me/'+G.whatsapp+'?text='+encodeURIComponent(t+' — '+n),'_blank','noopener')});
})();

/* entra dentro del margen y sale 60 px fuera: así no parpadea en la orilla */
var entraIO=new IntersectionObserver(function(l){l.forEach(function(e){if(e.isIntersecting)e.target.classList.add('ve')})},{rootMargin:'0px 0px -6% 0px'}),
    saleIO=new IntersectionObserver(function(l){l.forEach(function(e){if(!e.isIntersecting)e.target.classList.remove('ve')})},{rootMargin:'60px 0px 60px 0px'});
document.querySelectorAll('.ap').forEach(function(e){entraIO.observe(e);saleIO.observe(e)});
})();
