(function(){
  var ring=document.getElementById('ring'); if(!ring) return;
  var box=document.getElementById('ringbox'), phs=[].slice.call(ring.querySelectorAll('.rph')), N=phs.length, STEP=360/N;
  var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ang=0, vel=calm?0:-0.008, drag=null, moved=false, over=false, snap=null, last=performance.now(), dots=document.getElementById('rdots');
  phs.forEach(function(){var d=document.createElement('i'); dots.appendChild(d);});
  var ds=[].slice.call(dots.children);
  function R(){return Math.round((ring.offsetWidth/2)/Math.tan(Math.PI/N)*1.25);}
  function front(){return ((Math.round(-ang/STEP)%N)+N)%N;}
  function paint(){
    var r=R(); ring.style.transform='translateZ('+(-r)+'px) rotateY('+ang+'deg)';
    phs.forEach(function(p,i){p.style.transform='rotateY('+(i*STEP)+'deg) translateZ('+r+'px)';});
    var f=front(); phs.forEach(function(p,i){p.classList.toggle('front',i===f);}); ds.forEach(function(d,i){d.classList.toggle('on',i===f);});
  }
  function go(i){var n=Math.round(-ang/STEP); var d=((i-front()+N+(N/2|0))%N)-(N/2|0); snap=-(n+d)*STEP;}
  function frame(t){
    var dt=Math.min(50,t-last); last=t;
    if(!drag){
      if(snap!==null){ang+=(snap-ang)*Math.min(1,dt*0.01); if(Math.abs(snap-ang)<.05){ang=snap;snap=null;}}
      else{ if(!over||calm) ang+=vel*dt*(over?0:1); if(over&&!calm){ /* con il mouse sopra: si ferma e si allinea */ var n=Math.round(-ang/STEP); ang+=(-n*STEP-ang)*Math.min(1,dt*0.004);} }
    }
    paint(); requestAnimationFrame(frame);
  }
  box.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')over=true;});
  box.addEventListener('pointerleave',function(){over=false;});
  box.addEventListener('pointerdown',function(e){drag={x:e.clientX,a:ang};moved=false;snap=null;});
  addEventListener('pointermove',function(e){if(!drag)return; var dx=e.clientX-drag.x; if(Math.abs(dx)>6)moved=true; if(moved)ang=drag.a+dx*0.45;});
  addEventListener('pointerup',function(){ if(!drag)return; if(moved){ go(front()); } drag=null; });
  addEventListener('pointercancel',function(){drag=null;});
  ring.addEventListener('click',function(e){
    var a=e.target.closest?e.target.closest('.rph'):null; if(!a)return;
    if(moved){e.preventDefault();return;}
    var i=phs.indexOf(a); if(i!==front()){e.preventDefault();go(i);} /* sul fronte: segue il link alla funzione */
  });
  document.getElementById('rprev').onclick=function(){go((front()+N-1)%N);};
  document.getElementById('rnext').onclick=function(){go((front()+1)%N);};
  ds.forEach(function(d,i){d.onclick=function(){go(i);};});
  addEventListener('keydown',function(e){if(e.key==='ArrowLeft')go((front()+N-1)%N); if(e.key==='ArrowRight')go((front()+1)%N);});
  addEventListener('resize',paint); paint(); requestAnimationFrame(frame);
})();
