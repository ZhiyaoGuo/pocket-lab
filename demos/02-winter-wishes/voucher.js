function winterVoucher() {
  const $=id=>document.getElementById(id);
  const card=$('giftCard'), read=$('giftRead'), voucher=$('voucher');
  const trigger=$('surprise'), canvas=$('ticketArt'), status=$('ticketStatus');
  let prize=null;
  function prepare({name,content,to,from}) {
    prize=name?{name,content,to,from}:null;
    trigger.hidden=!prize;
  }
  function clear() {
    prize=null;
    trigger.hidden=voucher.hidden=true;
    canvas.width=canvas.height=0;
    canvas.removeAttribute('aria-label');
    status.textContent='';
  }
  trigger.onclick=()=>{
    if(!prize) return;
    drawVoucher(canvas,prize);
    canvas.setAttribute('aria-label',[prize.name,prize.content,'收件人 '+prize.to,'署名 '+prize.from].join('，'));
    read.hidden=true;
    card.dataset.view='voucher';
    $('giftTitle').textContent='专属兑换券';
    voucher.hidden=false;
    $('ticketScroll').scrollTop=0;
    $('ticketScroll').focus({preventScroll:true});
  };
  function back() {
    voucher.hidden=true;
    status.textContent='';
    card.dataset.view='letter';
    $('giftTitle').textContent='冬日来信';
    read.hidden=false;
    trigger.focus({preventScroll:true});
  }
  $('returnLetter').onclick=back;
  $('saveTicket').onclick=()=>{
    const current=prize;
    canvas.toBlob(blob=>{
      if (!current || current!==prize || voucher.hidden) return;
      if (!blob) {
        status.textContent='未能生成图片，请重试。';
        return;
      }
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download='冬日心愿-专属兑换券.png';
      voucher.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
      status.textContent='已生成 PNG，请查看浏览器下载。';
    },'image/png');
  };
  return {prepare,clear,back};
}

// 屏幕预览和下载使用同一张画布，先量字再决定票面高度。
function drawVoucher(canvas,{name,content,to,from}) {
  const ctx=canvas.getContext('2d'), w=480, cx=w/2;
  const serif='Georgia,"Songti SC","STSong","SimSun",serif';
  const sans='"Microsoft YaHei","PingFang SC",sans-serif';
  const title='bold 27px '+serif, body='18px '+sans, person='bold 19px '+serif;
  const segmenter=typeof Intl.Segmenter==='function' && new Intl.Segmenter('zh',{granularity:'grapheme'});
  function wrap(text,font,width) {
    ctx.font=font;
    const rows=[];
    let line='';
    const letters=segmenter?segmenter.segment(text):text;
    for(const item of letters) {
      const ch=segmenter?item.segment:item;
      if(ch==='\n'||(line && ctx.measureText(line+ch).width>width)) {
        rows.push(line);
        line='';
      }
      if(ch!=='\n') line+=ch;
    }
    rows.push(line);
    return rows;
  }
  const titles=wrap(name,title,372), lines=wrap(content,body,378);
  const names=[wrap(to,person,184),wrap(from,person,184)];
  const cut=154+Math.max(184,105+titles.length*35+lines.length*28);
  const h=cut+78+Math.max(...names.map(x=>x.length))*25;
  const scale=Math.min(3,Math.floor(13000/h*10)/10);
  canvas.width=w*scale;canvas.height=Math.ceil(h*scale);
  ctx.scale(scale,scale);
  ctx.textAlign='center';ctx.textBaseline='middle';
  const gold='#f5d185', ivory='#fff2cc';
  function text(str,x,y,font,color) {
    ctx.font=font;ctx.fillStyle=color;ctx.fillText(str,x,y);
  }
  function line(x,y,x2,y2,color,width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function star(x,y,r,color) {
    ctx.beginPath();
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4, k=i%2?.23:1;
      ctx.lineTo(x+Math.sin(a)*r*k,y+Math.cos(a)*r*k);
    }
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function outline(i,r) {
    ctx.beginPath();ctx.roundRect(i,i,w-2*i,h-2*i,r);
  }
  const green=ctx.createRadialGradient(220,60,8,230,160,Math.max(h*.8,340));
  green.addColorStop(0,'#256453');green.addColorStop(.5,'#0d4038');green.addColorStop(1,'#042625');
  outline(1,20);ctx.fillStyle=green;ctx.fill();
  for(const [i,color] of [[2,'#dbb663'],[9,'#f6d89a'],[13,'#cfa75877']]) {
    outline(i,20-i);ctx.lineWidth=i===2?2:1;ctx.strokeStyle=color;ctx.stroke();
  }
  for(let i=0;i<54;i++){
    const x=24+(i*137%429);
    if(Math.abs(x-cx)>90) star(x,26+i*67%110,1+i%3,'#fbdc8c75');
  }
  for(const s of [-1,1]) {
    line(cx+46*s,72,cx+153*s,72,'#f0c77198');
    star(cx+112*s,72,6,gold);
    star(cx+161*s,72,9,ivory);
  }

  ctx.save();
  ctx.translate(cx,70);
  const lacquer=ctx.createLinearGradient(-26,-6,23,26);
  lacquer.addColorStop(0,'#e7553b');lacquer.addColorStop(1,'#8e1220');
  for(const [x,y,b,d] of [[-24,-5,48,30],[-27,-14,54,11]]) {
    ctx.fillStyle=lacquer;ctx.fillRect(x,y,b,d);
    ctx.strokeStyle=gold;ctx.lineWidth=1.5;ctx.strokeRect(x,y,b,d);
  }
  for(const s of [-1,1]){
    ctx.beginPath();ctx.moveTo(0,-14);
    ctx.bezierCurveTo(s*6,-39,s*32,-20,s*9,-15);
    ctx.lineTo(0,-14);ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.stroke();
    star(s*14,10,5,ivory);
  }
  ctx.fillStyle=gold;ctx.fillRect(-4,-15,8,40);
  ctx.restore();
  text('专 属 兑 换 券',cx,124,'bold 24px '+serif,gold);

  const cream=ctx.createLinearGradient(24,0,w-24,0);
  cream.addColorStop(0,'#f7e4ba');cream.addColorStop(.5,'#fffaf0');cream.addColorStop(1,'#f7e4ba');
  ctx.fillStyle=cream;ctx.fillRect(24,154,w-48,cut-176);
  ctx.strokeStyle='#b6873e';ctx.lineWidth=.85;
  ctx.strokeRect(30,160,w-60,cut-188);
  for(const x of [30,w-30]) for(const y of [160,cut-28]) star(x,y,7,'#ad7934');
  let y=(cut+132-35*titles.length-28*lines.length-38)/2;
  for(const row of titles) {text(row,cx,y+18,title,'#8a281d');y+=35}
  line(cx-72,y+18,cx+72,y+18,'#c4974e');
  star(cx,y+18,7,'#b27629');
  y+=38;
  for(const row of lines) {text(row,cx,y+14,body,'#523a22');y+=28}

  ctx.setLineDash([4,5]);line(24,cut,w-24,cut,'#e8c782a8');ctx.setLineDash([]);
  for(const x of [0,w]) {
    ctx.beginPath();ctx.arc(x,cut,15,0,2*Math.PI);
    ctx.globalCompositeOperation='destination-out';ctx.fill();
    ctx.globalCompositeOperation='source-over';ctx.strokeStyle=gold;ctx.lineWidth=1.8;ctx.stroke();
  }
  line(cx,cut+24,cx,h-28,'#e8c78266');
  names.forEach((rows,i)=>{
    const x=i?cx+107:cx-107;
    text(i?'署 名':'收 件 人',x,cut+29,'15px '+sans,gold);
    rows.forEach((row,j)=>text(row,x,cut+58+25*j,person,ivory));
  });
}
