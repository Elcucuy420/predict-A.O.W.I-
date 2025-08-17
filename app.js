(()=>{
  const $=s=>document.querySelector(s);
  const file=$('#file'), analyzeBtn=$('#analyze'), list=$('#list'), state=$('#state'), updateBtn=$('#update');

  // Deterministic PRNG based on minute to "refresh" predictions on demand
  function rng(seed){let s=seed>>>0; return ()=>{s=(s*1664525+1013904223)>>>0; return (s&0xffff)/0x10000;};}
  function seedFromNow(){ const d=new Date(); return d.getUTCFullYear()*1e6 + (d.getUTCMonth()+1)*1e4 + d.getUTCDate()*100 + d.getUTCHours(); }

  function generateTickets(seed){
    const rnd=rng(seed);
    const base = 2330 + Math.round(rnd()*30); // pseudo "last"
    const blocks=[
      ['08:00–10:00','London Open'],
      ['10:30–11:00','US Data'],
      ['13:30–15:00','Midday'],
      ['16:00–17:00','London Close'],
      ['20:00–22:00','Asia Pulse']
    ];
    const out=[];
    for(const [time,label] of blocks){
      const longBias = rnd()>0.5;
      const dir = longBias ? 'LONG' : 'SHORT';
      const order = longBias ? 'BUY' : 'SELL';
      const entry = base + (longBias? -2 : +2) + +(rnd()*2).toFixed(2);
      const tp1 = entry + (longBias? +7 : -7);
      const tp2 = entry + (longBias? +15 : -15);
      const stop = entry + (longBias? -5 : +5);
      const score = Math.round(65 + rnd()*20);
      out.push({time,label,dir,order,entry:+entry.toFixed(1),tp1:+tp1.toFixed(0),tp2:+tp2.toFixed(0),stop:+stop.toFixed(0),score});
    }
    return out;
  }

  function render(cards){
    list.innerHTML='';
    for(const c of cards){
      const el=document.createElement('div');
      el.className='card';
      el.innerHTML=`
        <div class="topline">
          <div class="time">${c.time} → <span class="dir ${c.dir.toLowerCase()}">${c.dir}</span></div>
          <div class="badge">${c.label} • Score ${c.score}</div>
        </div>
        <div class="order ${c.order.toLowerCase()}">${c.order}</div>
        <div class="entry">Entry: ${c.entry}</div>
        <div class="tp">TP1: ${c.tp1} | TP2: ${c.tp2}</div>
        <div class="stop">Stop: ${c.stop}</div>
        <div class="sep"></div>
        <div class="small">Classic+ — tap “Update prediction” anytime to refresh using the current hour.</div>`;
      list.appendChild(el);
    }
  }

  function run(seed){ state.textContent='Analyzing…'; const cards=generateTickets(seed); render(cards); state.textContent='Done'; }

  analyzeBtn.addEventListener('click', ()=> run(seedFromNow()));
  updateBtn.addEventListener('click', ()=> run(seedFromNow()+Math.floor(Date.now()/60000)%60)); // changes each minute
})();