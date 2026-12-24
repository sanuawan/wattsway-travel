(function(){
  var d=document,root=d.documentElement;root.classList.add('js');
  var nav=d.getElementById('nav'),burger=d.querySelector('.burger'),drop=nav.querySelector('details');
  function close(){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');if(drop)drop.open=false;}
  burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o);});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')close();});nav.addEventListener('click',function(e){if(e.target.tagName==='A')close();});
  d.addEventListener('click',function(e){if(drop&&drop.open&&!drop.contains(e.target))drop.open=false;});

  // Fleet: one vehicle at a time. Swipe, arrows or names.
  function rail(r){
    var sec=r.closest('section'),items=[].slice.call(r.children),tabs=[].slice.call(sec.querySelectorAll('.tabs button')),at=0;
    function go(i){i=Math.max(0,Math.min(items.length-1,i));r.scrollTo({left:items[i].offsetLeft-items[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
    function mark(){var x=r.scrollLeft,end=x>=r.scrollWidth-r.clientWidth-4,best=0;items.forEach(function(it,i){if(Math.abs(it.offsetLeft-items[0].offsetLeft-x)<Math.abs(items[best].offsetLeft-items[0].offsetLeft-x))best=i;});if(end)best=items.length-1;at=best;
      tabs.forEach(function(t,i){t.setAttribute('aria-current',i===at);});var t=tabs[at],w=t.parentNode;if(w.scrollWidth>w.clientWidth)w.scrollLeft=t.offsetLeft-w.offsetLeft-20;}
    var hold=null;
    r.addEventListener('mousedown',function(e){if(e.button||e.target.closest('a'))return;e.preventDefault();hold={x:e.clientX,s:r.scrollLeft,at:at};r.classList.add('drag');});
    window.addEventListener('mousemove',function(e){if(hold)r.scrollLeft=hold.s-(e.clientX-hold.x);});
    window.addEventListener('mouseup',function(e){if(!hold)return;var dx=e.clientX-hold.x,n=hold.at+(dx<-60?1:dx>60?-1:0);hold=null;at=n;go(n);setTimeout(function(){r.classList.remove('drag');},matchMedia('(prefers-reduced-motion:reduce)').matches?0:600);});
    r.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(at+(e.key==='ArrowRight'?1:-1));}});
    window.addEventListener('resize',function(){r.scrollLeft=items[at].offsetLeft-items[0].offsetLeft;});
    var sum=0,lock=0;r.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();var t=performance.now();if(t<lock){lock=Math.max(lock,t+120);return;}sum+=e.deltaX;if(Math.abs(sum)>50){go(at+(sum>0?1:-1));sum=0;lock=t+650;}},{passive:false});
    var tm;r.addEventListener('scroll',function(){clearTimeout(tm);tm=setTimeout(mark,140);},{passive:true});
    tabs.forEach(function(t,i){t.addEventListener('click',function(){tabs.forEach(function(o){o.setAttribute('aria-current',o===t);});go(i);});});
    sec.querySelector('.arr .prev').onclick=function(){go(at===0?items.length-1:at-1);};sec.querySelector('.arr .next').onclick=function(){go(at===items.length-1?0:at+1);};mark();
  }

  // Reviews: still at first, then right to left. Swipe, drag, arrows or keyboard at any time.
  function reviews(lane){
    var track=lane.querySelector('.track'),sec=lane.closest('section'),ctl=sec.querySelector('.ctl'),hold=sec.querySelector('.hold');
    var items=[].slice.call(track.children),quiet=matchMedia('(prefers-reduced-motion:reduce)').matches;
    for(var c=0;c<2;c++)items.forEach(function(i){var k=i.cloneNode(true);k.setAttribute('aria-hidden','true');track.appendChild(k);});
    var span=function(){return track.children[items.length].offsetLeft-track.children[0].offsetLeft;};
    var inset=function(){return Math.max(20,(lane.clientWidth-1140)/2);};
    var pos=span()-inset(),seen=false,paused=quiet,wait=0,last=0,mine=false,down=null,over=false,glide=null;
    lane.scrollLeft=pos;
    function wrap(){var s=span();if(pos>=s*2-inset())pos-=s;else if(pos<s*.25)pos+=s;else return;mine=true;lane.scrollLeft=pos;}
    function tick(t){
      if(!lane.isConnected)return;
      var dt=Math.min(50,t-last);last=t;
      if(glide){var k=Math.min(1,(t-glide.t)/420),e=1-Math.pow(1-k,3);pos=glide.a+(glide.b-glide.a)*e;mine=true;lane.scrollLeft=pos;if(k===1){glide=null;wait=t+2500;}}
      else if(!down&&t>wait){wrap();if(seen&&!paused&&!over){pos+=dt*.042;mine=true;lane.scrollLeft=pos;}}
      requestAnimationFrame(tick);
    }
    lane.addEventListener('scroll',function(){if(mine&&Math.abs(lane.scrollLeft-pos)<2){mine=false;return;}pos=lane.scrollLeft;wait=performance.now()+1800;},{passive:true});
    lane.addEventListener('touchstart',function(){glide=null;down='t';},{passive:true});
    ['touchend','touchcancel'].forEach(function(n){lane.addEventListener(n,function(){down=null;wait=performance.now()+1800;},{passive:true});});
    lane.addEventListener('mousedown',function(e){if(e.button)return;e.preventDefault();lane.focus({preventScroll:true});glide=null;down={x:e.clientX,p:lane.scrollLeft};lane.classList.add('drag');});
    window.addEventListener('mousemove',function(e){if(down&&down.x!=null){pos=down.p-(e.clientX-down.x);mine=true;lane.scrollLeft=pos;}});
    window.addEventListener('mouseup',function(){if(down&&down.x!=null){down=null;lane.classList.remove('drag');wait=performance.now()+1800;}});
    if(matchMedia('(hover:hover)').matches){lane.addEventListener('mouseenter',function(){over=true;});lane.addEventListener('mouseleave',function(){over=false;});}
    function step(n){var w=items[1].offsetLeft-items[0].offsetLeft;pos=lane.scrollLeft;wrap();glide={a:pos,b:pos+n*w,t:performance.now()};}
    lane.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}});
    ctl.hidden=false;ctl.querySelector('.prev').onclick=function(){step(-1);};ctl.querySelector('.next').onclick=function(){step(1);};
    function lab(){hold.setAttribute('aria-label',paused?'Play reviews':'Pause reviews');hold.innerHTML=paused?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';}
    hold.onclick=function(){paused=!paused;wait=0;lab();};lab();
    new IntersectionObserver(function(e){e=e[e.length-1];if(e.isIntersecting&&!seen)setTimeout(function(){wait=0;seen=true;},900);else if(!e.isIntersecting)seen=false;},{threshold:.4}).observe(lane);
    requestAnimationFrame(tick);
  }
  // Small screens: let the hero photo fill what the text leaves free
  function fit(){var t=d.querySelector('.hero .t');if(t)t.parentNode.parentNode.style.setProperty('--th',t.offsetHeight+22+'px');}
  fit();window.addEventListener('resize',fit);if(d.fonts)d.fonts.ready.then(fit);
  // Quote form: show the fields that go with the chosen journey type
  function journey(f){
    var kinds=[].slice.call(f.querySelectorAll('.kind input'));if(!kinds.length)return;
    var date=f.querySelector('input[type=date]'),label=date.parentNode.querySelector('span');
    function sync(){var k=kinds.filter(function(i){return i.checked;})[0].value;[].forEach.call(f.querySelectorAll('[data-for]'),function(g){g.hidden=g.getAttribute('data-for')!==k;});label.textContent=k==='regular'?'Start date':'Date';}
    kinds.forEach(function(i){i.addEventListener('change',sync);});sync();
  }
  function init(){fit();[].forEach.call(d.querySelectorAll('form[data-demo]'),journey);
    [].forEach.call(d.querySelectorAll('.rail'),rail);[].forEach.call(d.querySelectorAll('.lane'),reviews);
    [].forEach.call(d.querySelectorAll('form[data-demo]'),function(f){f.addEventListener('submit',function(e){e.preventDefault();var m=f.querySelector('.done');m.classList.add('show');m.focus();});});
  }
  window.WT={init:init,close:close};if(!window.PAGES)init();
})();
