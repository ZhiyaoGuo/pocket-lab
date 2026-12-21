function winterRecipient(openGift) {
  const $ = id => document.getElementById(id);
  const stage=$('stage'), delivery=$('delivery'), present=$('presentButton');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const night=winterNight($('sky'),$('snow'));
  stage.setAttribute('aria-hidden','true');
  const article=$('giftRead').querySelector('article');
  const card=$('giftCard'), skip=$('skipOpening'), replay=$('replay');
  const ticket=winterVoucher();
  let playback=null;
  article.tabIndex=0;
  article.setAttribute('aria-label','祝福信正文');

  let tree, drawBox;
  try {
    tree=winterTree($('world'),{showBoxes:false});
    drawBox=winterPresent($('parcelModel'));
  } catch {
    // 无 WebGL 的设备仍可打开信件。
    $('parcelModel').hidden=true;
    $('parcelFallback').removeAttribute('hidden');
  }
  for(let i=0;i<46;i++) {
    const mote=document.createElement('i');
    const a=i*2.4, spread=.38+Math.random()*.38;
    mote.style.left=50+Math.cos(a)*spread*100+'%';
    mote.style.top=60+Math.sin(a)*spread*58+'%';
    mote.style.animationDelay=-Math.random()*4+'s';
    mote.style.animationDuration=2.4+Math.random()*2.5+'s';
    $('stardust').append(mote);
  }

  let still=false;
  function resize() {
    still=false;
    const w=stage.clientWidth,h=stage.clientHeight, dpr=Math.min(devicePixelRatio, w<720?2:1.6);
    const head=$('dedication').getBoundingClientRect().bottom;
    const foot=$('invitation').getBoundingClientRect().top;
    const top=head+Math.min(24,h*.025), bottom=foot-Math.min(20,h*.02);
    const unit=Math.max(1,Math.min((bottom-top)/9.32,w/6.53));
    const cy=(top+bottom)/2-.43*unit;
    const size=Math.min(255,Math.max(unit*3.18,Math.min(w*.52,h*.25)));
    delivery.style.setProperty('--size',size+'px');
    delivery.style.setProperty('--base',cy+3.96*unit+'px');
    if(playback) measure();
    tree?.resize(w,h,unit,cy,dpr);
    night.paint(w,h,unit,cy,dpr);
  }
  window.addEventListener('resize',resize);

  let valid=false, lift=0, hover=0, time=0, shaken=-1, last=performance.now();
  function show(state) {
    still=false;
    delivery.dataset.state=state;
    $('giftCard').dataset.view=state;
    if (state!=='unlock') shaken=-1;
  }
  function address(name) {
    valid=!!name;
    $('addressedTo').textContent=name || '';
    $('dedication').classList.toggle('long',valid && Array.from(name).length>10);
    $('badGift').hidden=valid;
    show(valid?'idle':'invalid');
    resize();
  }
  function rest() {
    if (!valid) return;
    show('idle');
    present.focus({preventScroll:true});
  }
  present.onclick=$('invitation').onclick=openGift;

  // 按浏览器实际换行位置分组，短句和自动折行都从上往下浮现。
  function writeLetter() {
    const message=$('readMessage'), node=message.firstChild;
    const range=document.createRange(), rows=[];
    let y, start=0, offset=0;
    for (const char of node.data) {
      range.setStart(node,offset);
      range.setEnd(node,offset+char.length);
      const top=range.getBoundingClientRect().top;
      if (top>y+8) {
        rows.push(node.data.slice(start,offset));
        start=offset;
      }
      y=top;
      offset+=char.length;
    }
    rows.push(node.data.slice(start));
    const spans=rows.map(row=>{
      const span=document.createElement('span');
      span.textContent=row;
      return span;
    });
    message.replaceChildren(...spans);
    [$('readTo'),...spans,$('readFrom')].forEach((el,i)=>{
      el.animate([{opacity:0,top:'9px'},{opacity:1,top:'0px'}],{
        duration:260, delay:i*Math.min(100,390/(rows.length+1)), fill:'backwards', easing:'ease-out'
      });
    });
    $('seal').animate([{transform:'scale(.78) rotate(-7deg)'},{transform:'scale(1.05)'},{transform:'none'}],{duration:320});
    for(const el of [$('surprise'),$('letterActions')]) {
      el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],
        {duration:220,delay:430,fill:'backwards',easing:'ease-out'});
    }
  }
  function measure() {
    playback.width=card.offsetWidth;
    playback.height=card.offsetHeight;
    playback.focus=present.offsetWidth;
    playback.narrow=stage.clientWidth<playback.focus*2.1;
    playback.frame=Math.max(3*playback.focus,playback.width+6,playback.height+6);
    present.style.setProperty('--frame',playback.frame+'px');
  }
  function reveal(animate) {
    playback=null;
    show('letter');
    delete card.dataset.opening;
    skip.hidden=true;
    article.scrollTop=0;
    article.focus({preventScroll:true});
    if(animate) writeLetter();
  }
  function play() {
    for(const anim of $('giftRead').getAnimations({subtree:true})) anim.cancel();
    const message=$('readMessage');
    message.textContent=message.textContent;
    article.scrollTop=0;
    if(reduce.matches || !drawBox) return reveal(false);
    playback={elapsed:0,start:null,offset:present.offsetTop-stage.clientHeight/2};
    present.style.setProperty('--shift',playback.offset+'px');
    delivery.dataset.state='opening';
    card.dataset.opening='';
    skip.hidden=false;
    skip.focus({preventScroll:true});
    measure();
  }
  function read(data) {
    ticket.prepare(data);
    $('letterActions').hidden=false;
    replay.hidden=reduce.matches || !drawBox;
    play();
  }
  function clear() {
    playback=null;
    for(const anim of $('giftRead').getAnimations({subtree:true})) anim.cancel();
    skip.hidden=true;
    delete card.dataset.opening;
    ticket.clear();
  }
  skip.onclick=()=>reveal(false);
  replay.onclick=play;
  card.oncancel=event=>{
    if (playback) {
      event.preventDefault();
      reveal(false);
    } else if (!$('voucher').hidden) {
      event.preventDefault();
      ticket.back();
    }
  };
  reduce.addEventListener('change',()=>{
    replay.hidden=reduce.matches || !drawBox;
    if(reduce.matches) {
      if(playback) reveal(false);
      for(const anim of card.getAnimations({subtree:true})) anim.cancel();
    }
  });

  function frame(now) {
    const dt=Math.min(.1,(now-last)/1000);
    last=now;
    requestAnimationFrame(frame);
    if (still && reduce.matches) return;
    still=reduce.matches;
    const state=delivery.dataset.state;
    const target=state==='idle'?0:1;
    if (!reduce.matches) time+=dt;
    tree?.draw(time,time*.048,0,false);
    night.draw(time,1,1);
    if (playback) {
      playback.start??=now;
      playback.elapsed=(now-playback.start)/1000;
      const lift=THREE.MathUtils.smoothstep(playback.elapsed,0,.68);
      present.style.setProperty('--shift',playback.offset*(1-lift)+'px');
      if(playback.elapsed>=2.62) return reveal(true);
    }
    if(drawBox && valid && (state==='idle'||state==='unlock'||playback)) {
      lift=reduce.matches?target:THREE.MathUtils.damp(lift,target,6,dt);
      const hot=state==='idle' && present.matches(':hover,:focus-visible');
      hover=reduce.matches?0:THREE.MathUtils.damp(hover,hot?1:0,8,dt);
      const t=(now-shaken)/510;
      const shake=shaken<0||t>=1||reduce.matches?0:Math.sin(t*6*Math.PI)*(1-t);
      drawBox(time,lift,hover,shake,playback);
    }
  }
  requestAnimationFrame(frame);
  return {show,address,rest,read,clear,shake(){shaken=performance.now()}};
}
