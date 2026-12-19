// The motion. The page's HTML is the finished picture; a film only plays towards it.
// Every track lasts as long as the whole film, so pausing, replaying and ending on the plain page need no bookkeeping.
export const film = String.raw`var calm=matchMedia('(prefers-reduced-motion: reduce)');
function film(fig,T,score,first){
  if(!fig||!fig.animate)return;
  var run=[],on=false,btn=fig.querySelector('.play'),EASE='cubic-bezier(.35,.05,.2,1)';
  function all(s){return typeof s=='string'?[].slice.call(fig.querySelectorAll(s)):[s]}
  // K(what, property, [[ms, value, easing on the way here], ...])
  function K(s,prop,keys){all(s).forEach(function(el){
    var f=keys.map(function(k,i){var o={offset:Math.min(1,k[0]/T),easing:(keys[i+1]||[])[2]||EASE};o[prop]=k[1];return o});
    if(f[0].offset>0){var a={offset:0};a[prop]=keys[0][1];f.unshift(a)}
    var z=keys[keys.length-1];if(f[f.length-1].offset<1){var b={offset:1};b[prop]=z[1];f.push(b)}
    run.push(el.animate(f,{duration:T,fill:'both'}))})}
  // words appear one after another, as if written
  K.write=function(s,t0,t1){all(s).forEach(function(el){
    if(!el.w){el.w=[];var tw=document.createTreeWalker(el,4),n,list=[];while(n=tw.nextNode())if(n.data.trim())list.push(n);
      list.forEach(function(n){var f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(function(p){if(!p.trim()){f.appendChild(document.createTextNode(p));return}
        var i=document.createElement('span');i.textContent=p;el.w.push(i);f.appendChild(i)});n.parentNode.replaceChild(f,n)})}
    var N=el.w.length;el.w.forEach(function(w,i){var t=t0+(t1-t0)*i/N;K(w,'opacity',[[t,0],[t+60,1,'linear']])})})};
  K.in=function(s,t,ms){K(s,'opacity',[[t,0],[t+(ms||200),1,'linear']])};
  function clear(){run.forEach(function(a){a.cancel()});run=[];on=false;fig.classList.remove('rolling')}
  function name(){if(btn)btn.textContent=on?'Pause':run.length?'Play':'Play again'}
  function end(){clear();name()}
  function set(){clear();fig.classList.add('rolling');score(K,fig);run.forEach(function(a){a.pause()})}
  function go(){on=true;run.forEach(function(a){a.play()});run[0].onfinish=end;name()}
  if(btn){btn.hidden=false;btn.textContent='Play';btn.addEventListener('click',function(){
    if(on){on=false;run.forEach(function(a){a.pause()});name()}else{if(!run.length)set();go()}})}
  if(calm.matches||!('IntersectionObserver' in window))return;
  set();var w=innerWidth;addEventListener('resize',function(){if(innerWidth!=w){w=innerWidth;end()}});
  var seen=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){seen.disconnect();
    var start=function(){if(run.length&&!on)go()};
    if(first&&document.fonts)Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,900)})]).then(start);else start()}},{threshold:first?0.2:0.45});
  seen.observe(fig)}`;
