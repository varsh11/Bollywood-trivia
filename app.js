/* Bollywood Trivia Night v2 — host-run party game, no backend.
   Dynamic questions: a 240-question bank (60/round); every game draws a
   fresh set from a seed. Same seed + mode = same set, so a game code can
   be shared. Quick Play: 5/round. Full Game: 12/round. */
const $=s=>document.querySelector(s);
const appEl=typeof document!=='undefined'?$('#app'):null;
let BANK=null;
let timerId=null, timeLeft=0, timerPaused=false;
const COLOURS=['#e11d48','#0ea5e9','#22c55e','#f59e0b','#a855f7','#14b8a6'];
const PRESET_TEAM_NAMES=['Sholay Stars','DDLJ Divas','3 Idiots','Chak De! Champions','Dhoom Squad','Lagaan Legends'];
const ROUND_META=[
 {round:1,name:'Finish the Dialogue',instruction:'Finish the line. First half is on screen — shout the second half.',timeSeconds:30},
 {round:2,name:'Guess the Movie from the One-Line Plot',instruction:'Guess the movie from the one-line plot.',timeSeconds:30},
 {round:3,name:'Guess the Movie from Emojis',instruction:'Guess the movie from the emojis.',timeSeconds:30},
 {round:4,name:'Rapid Fire Buzzer',instruction:'Shout first. Right answer +1, wrong answer −1.',timeSeconds:10}
];
const TIE_BREAKERS=[{movie:'Sholay',year:1975},{movie:'Dilwale Dulhania Le Jayenge',year:1995},{movie:'Lagaan',year:2001},{movie:'3 Idiots',year:2009},{movie:'Mughal-E-Azam',year:1960},{movie:'Kuch Kuch Hota Hai',year:1998},{movie:'Dangal',year:2016},{movie:'Jab We Met',year:2007}];

/* ---------- seeded RNG + dynamic draw (pure, testable) ---------- */
function hashSeed(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function normMovie(m){return String(m||'').toLowerCase().replace(/[^a-z0-9]/g,'');}
function shuffled(arr,rng){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quotas(n){ // difficulty ramp easy -> medium -> hard
  if(n===12)return{easy:4,medium:4,hard:4};
  if(n===5)return{easy:2,medium:2,hard:1};
  const e=Math.round(n/3),m=Math.round(n/3);return{easy:e,medium:m,hard:n-e-m};
}
function drawGame(bank,mode,seed){
  const perRound=mode==='quick'?5:12;
  const rng=mulberry32(hashSeed(seed+':'+mode));
  const usedMovies=new Set(), usedIds=new Set();
  const rounds=ROUND_META.map(meta=>{
    const pool=bank.rounds[meta.round-1].questions;
    const q=quotas(perRound), picked=[];
    for(const diff of['easy','medium','hard']){
      const cands=shuffled(pool.filter(x=>x.difficulty===diff&&!usedIds.has(x.id)),rng);
      let need=q[diff];
      for(const c of cands){ // first pass: no repeated movie anywhere in game
        if(need<=0)break;
        const mv=normMovie(c.movie);
        if(mv&&usedMovies.has(mv))continue;
        picked.push(c);usedIds.add(c.id);if(mv)usedMovies.add(mv);need--;
      }
      if(need>0)for(const c of cands){ // relax movie rule only if bank can't fill
        if(need<=0)break;
        if(usedIds.has(c.id))continue;
        picked.push(c);usedIds.add(c.id);need--;
      }
    }
    return {...meta,questions:picked};
  });
  const tieBreaker=TIE_BREAKERS[Math.floor(rng()*TIE_BREAKERS.length)];
  return {seed,mode,rounds,tieBreaker};
}
function randomSeed(){const chars='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=chars[Math.floor(Math.random()*chars.length)];return s;}
/* Game codes encode the mode: Q-XXXXXX = Quick Play, F-XXXXXX = Full Game.
   Entering the code alone must reproduce the exact set on any device —
   a plain 6-char code (pre-v2.1) falls back to the mode the user selected. */
function gameCode(mode,seed){return (mode==='quick'?'Q-':'F-')+seed;}
function parseGameCode(input,fallbackMode){
  if(!input)return null;
  let str=String(input).trim();
  const urlSeed=str.match(/[?&#]seed=([^&\s]+)/i); // pasted share link
  if(urlSeed){
    const inner=parseGameCode(decodeURIComponent(urlSeed[1]),null);
    const urlMode=str.match(/[?&#]mode=(quick|full)/i);
    if(inner)return {seed:inner.seed,mode:inner.mode||(urlMode?urlMode[1].toLowerCase():(fallbackMode||'full'))};
    return null;
  }
  str=str.toUpperCase().replace(/[\s]/g,'');
  let m=str.match(/^([QF])[-_]?([A-Z0-9]{6})$/);
  if(m)return {seed:m[2],mode:m[1]==='Q'?'quick':'full'};
  m=str.match(/^([A-Z0-9]{6})$/);
  if(m)return {seed:m[1],mode:fallbackMode==='quick'?'quick':fallbackMode==='full'?'full':null};
  return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={drawGame,hashSeed,mulberry32,quotas,ROUND_META,gameCode,parseGameCode};}

/* ---------- state ---------- */
function key(mode){return 'btv2-'+mode;}
function seenIds(){try{return new Set(JSON.parse(localStorage.getItem('btv2-seen')||'[]'));}catch(e){return new Set();}}
function recordSeen(game){const s=seenIds();game.rounds.forEach(r=>r.questions.forEach(q=>s.add(q.id)));localStorage.setItem('btv2-seen',JSON.stringify([...s].slice(-480)));}
function freshSeedAvoidingSeen(mode){
  // Draw is pure from seed (so codes reproduce); pick a seed whose set
  // overlaps least with questions this host has already seen.
  const seen=seenIds();let best=null,bestOverlap=1e9;
  for(let i=0;i<24;i++){
    const seed=randomSeed();const g=drawGame(BANK,mode,seed);
    let overlap=0;g.rounds.forEach(r=>r.questions.forEach(q=>{if(seen.has(q.id))overlap++;}));
    if(overlap<bestOverlap){bestOverlap=overlap;best=seed;}
    if(overlap===0)break;
  }
  return best;
}
function defaultTeams(){return PRESET_TEAM_NAMES.slice(0,3).map(name=>({name,players:'Player 1, Player 2, Player 3, Player 4'}));}
function loadState(mode){
  try{const s=JSON.parse(localStorage.getItem(key(mode)));if(s&&s.teams&&s.seed)return s;}catch(e){}
  return {mode,seed:null,teams:defaultTeams(),round:1,qi:0,revealed:false,scores:{},log:[],phase:'setup',tieDone:false};
}
let S=loadState('full');
let GAME=null;
function ensureGame(){
  if(!S.seed)S.seed=freshSeedAvoidingSeen(S.mode);
  GAME=drawGame(BANK,S.mode,S.seed);
  return GAME;
}
function save(){localStorage.setItem(key(S.mode),JSON.stringify(S));}
function qList(){return GAME.rounds[S.round-1].questions;}
function curQ(){return qList()[S.qi];}
function total(ti){return [1,2,3,4].reduce((a,r)=>a+(S.scores[ti]?.[r]||0),0);}
function sortedTeams(){return S.teams.map((t,i)=>({t,i,total:total(i)})).sort((a,b)=>b.total-a.total);}
function esc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null;}}
function startTimer(sec){stopTimer();timeLeft=sec;timerPaused=false;tick();timerId=setInterval(()=>{if(!timerPaused){timeLeft--;tick();if(timeLeft<=0)stopTimer();}},1000);}
function tick(){const el=$('#timer');if(el){el.textContent=timeLeft+'s';el.classList.toggle('low',timeLeft<=10&&timeLeft>0);}}
function go(hash){if(location.hash===hash)render();else location.hash=hash;}
function shareURL(){return location.origin+location.pathname+'#/play?seed='+S.seed+'&mode='+S.mode;}
function modeLabel(){return S.mode==='quick'?'QUICK PLAY':'FULL GAME';}
function award(teamIdx,pts,note){
  S.scores[teamIdx]=S.scores[teamIdx]||{};
  S.scores[teamIdx][S.round]=(S.scores[teamIdx][S.round]||0)+pts;
  S.log.unshift({q:curQ().id,round:S.round,team:S.teams[teamIdx].name,pts,note:note||''});
  save();render();
}
function undoLast(){
  const last=S.log.shift();if(!last)return;
  const ti=S.teams.findIndex(t=>t.name===last.team);
  if(ti>=0&&S.scores[ti])S.scores[ti][last.round]=(S.scores[ti][last.round]||0)-last.pts;
  save();render();
}
function nextQ(){
  stopTimer();
  if(S.qi+1<qList().length){S.qi++;S.revealed=false;save();go('#/question');render();}
  else{S.phase='summary';save();go('#/summary');}
}
function newGame(mode,seed){
  const teams=S.teams;
  S=loadState(mode);S.teams=teams&&teams.length?teams:S.teams;
  S.seed=seed||freshSeedAvoidingSeen(mode);
  S.scores={};S.log=[];S.round=1;S.qi=0;S.revealed=false;S.tieDone=false;delete S.tieWinner;S.phase='setup';
  ensureGame();recordSeen(GAME);save();go('#/setup');render();
}
function modeBadge(){
  const b=$('#modeBadge');if(!b)return;
  if(S.phase==='home'){b.style.display='none';return;}
  b.style.display='';b.className='badge'+(S.mode==='quick'?' sample':'');
  b.textContent=modeLabel()+(S.seed?' · Code '+gameCode(S.mode,S.seed):'');
}
function leaderboardHTML(){
  const rows=sortedTeams().map((r,idx)=>`<tr><td>${idx+1}</td><td><span style="color:${COLOURS[r.i]}">●</span> ${esc(r.t.name)}<br><span class="muted">${esc(r.t.players)}</span></td><td>${S.scores[r.i]?.[1]||0}</td><td>${S.scores[r.i]?.[2]||0}</td><td>${S.scores[r.i]?.[3]||0}</td><td>${S.scores[r.i]?.[4]||0}</td><td><b>${r.total}</b></td></tr>`).join('');
  return `<div class="card"><h3>Live Leaderboard</h3><table><thead><tr><th>#</th><th>Team</th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

/* ---------- screens ---------- */
function renderHome(){
  stopTimer();S.phase='home';save();
  appEl.innerHTML=`<h1>Bollywood Trivia Night</h1>
  <p class="lede">Host a Bollywood trivia party anywhere. One host, 2–6 teams, four rounds — questions are drawn fresh for every game from a 240-question bank, so no two nights are the same.</p>
  <div class="grid">
    <div class="card"><h2>Quick Play</h2><p>5 questions per round · 20 total · about 20 minutes.<br><span class="muted">Perfect for a first game or a smaller group.</span></p><button id="quickBtn" type="button">Play Quick Play</button></div>
    <div class="card"><h2>Full Game</h2><p>12 questions per round · 48 total · about 45–55 minutes.<br><span class="muted">The complete trivia night experience.</span></p><button id="fullBtn" type="button">Play Full Game</button></div>
  </div>
  <div class="card" style="margin-top:18px"><h3>Have a game code?</h3><p class="muted">A friend shared a code with you? Enter it to play the exact same set of questions — the code itself knows whether it's Quick Play (Q-…) or Full Game (F-…), and you can also paste the whole share link. The dropdown is only for old plain codes without a Q-/F- prefix.</p>
  <div class="row"><input id="seedInput" placeholder="e.g. Q-K7QX2M" style="max-width:260px;text-transform:uppercase"><select id="seedMode" style="max-width:180px" title="Only used for old plain codes without a Q-/F- prefix"><option value="full">Full Game</option><option value="quick">Quick Play</option></select><button id="seedBtn" class="ghost" type="button">Load Game</button></div>
  <p id="seedError" class="muted" style="color:#fda4af;display:none">That code doesn't look right — it should look like Q-K7QX2M or F-K7QX2M (or paste the full share link).</p></div>
  <p class="muted" style="margin-top:18px">Rounds: 1 Finish the Dialogue · 2 Guess the Movie from the One-Line Plot · 3 Guess the Movie from Emojis · 4 Rapid Fire Buzzer (+1 correct, −1 wrong). Put this screen on your TV; keep the Host Cheat Sheet on your phone.</p>`;
  $('#quickBtn').onclick=()=>newGame('quick');
  $('#fullBtn').onclick=()=>newGame('full');
  const loadCode=()=>{const parsed=parseGameCode($('#seedInput').value,$('#seedMode').value);
    if(!parsed){$('#seedError').style.display='';return;}
    newGame(parsed.mode,parsed.seed);};
  $('#seedBtn').onclick=loadCode;
  $('#seedInput').onkeydown=e=>{if(e.key==='Enter')loadCode();};
}
function renderSetup(){
  stopTimer();ensureGame();
  const teams=S.teams;
  appEl.innerHTML=`<p><span class="badge ${S.mode==='quick'?'sample':''}">${modeLabel()}</span> <span class="pill">Game code: <b>${esc(gameCode(S.mode,S.seed))}</b></span></p>
  <h2>Set up your teams</h2>
  <div class="card">
    <label>How many teams? <select id="nTeams">${[2,3,4,5,6].map(n=>`<option value="${n}" ${teams.length===n?'selected':''}>${n} teams</option>`).join('')}</select></label>
    <div id="teamForms">${teams.map((t,i)=>`<div class="teamrow"><div class="swatch" style="background:${COLOURS[i]}"></div><div><label>Team ${i+1} name<input data-ti="${i}" data-f="name" value="${esc(t.name)}"></label><label>Players (comma separated)<input data-ti="${i}" data-f="players" value="${esc(t.players)}"></label></div></div>`).join('')}</div>
    <div class="row"><button id="startBtn" type="button">Start ${S.mode==='quick'?'Quick Play':'Full Game'}</button><button id="redrawBtn" class="ghost" type="button">Draw different questions</button><button id="copyCodeBtn" class="ghost" type="button">Copy code</button><button id="copyBtn" class="ghost" type="button">Copy share link</button></div>
    <p class="muted">Share the game code <b>${esc(gameCode(S.mode,S.seed))}</b> (or the link) and friends get this exact set — the ${S.mode==='quick'?'Q':'F'}- prefix tells their device it's a ${S.mode==='quick'?'Quick Play':'Full Game'} set, no mode selection needed. “Draw different questions” deals a fresh set.</p>
  </div>`;
  $('#nTeams').onchange=e=>{
    const n=+e.target.value;
    while(S.teams.length<n)S.teams.push({name:PRESET_TEAM_NAMES[S.teams.length]||('Team '+(S.teams.length+1)),players:'Player 1, Player 2, Player 3, Player 4'});
    S.teams=S.teams.slice(0,n);save();renderSetup();
  };
  appEl.querySelectorAll('input[data-ti]').forEach(inp=>inp.onchange=()=>{S.teams[+inp.dataset.ti][inp.dataset.f]=inp.value;save();});
  $('#redrawBtn').onclick=()=>{S.seed=freshSeedAvoidingSeen(S.mode);S.scores={};S.log=[];ensureGame();recordSeen(GAME);save();renderSetup();};
  const copyText=async(text,btn,done)=>{try{await navigator.clipboard.writeText(text);btn.textContent=done;}catch(e){prompt('Copy this:',text);}};
  $('#copyCodeBtn').onclick=e=>copyText(gameCode(S.mode,S.seed),e.target,'Code copied!');
  $('#copyBtn').onclick=e=>copyText(shareURL(),e.target,'Link copied!');
  $('#startBtn').onclick=()=>{S.round=1;S.qi=0;S.revealed=false;S.phase='intro';save();go('#/intro');};
}
function renderIntro(){
  stopTimer();ensureGame();
  const r=GAME.rounds[S.round-1];
  appEl.innerHTML=`<p><span class="pill">Round ${S.round} of 4 · ${modeLabel()} · Code ${esc(gameCode(S.mode,S.seed))}</span></p>
  <h1>Round ${S.round} — ${esc(r.name)}</h1>
  <div class="card"><p style="font-size:26px">${esc(r.instruction)}</p>
  <p>${r.questions.length} questions · ${r.timeSeconds} seconds each · ${S.round===4?'Correct +1, wrong −1':'1 point per correct answer'} · questions get harder as the round goes on</p>
  <div class="row"><button id="beginBtn" type="button">Start Round</button></div></div>
  ${leaderboardHTML()}`;
  $('#beginBtn').onclick=()=>{S.qi=0;S.revealed=false;S.phase='question';save();go('#/question');};
}
function renderQuestion(){
  ensureGame();
  const r=GAME.rounds[S.round-1],q=curQ();
  const centre=S.round===3?`<div class="emoji">${esc(q.prompt)}</div>`:`<div class="q">${esc(q.prompt)}</div>`;
  appEl.innerHTML=`<p><span class="pill">Round ${S.round} · ${esc(r.name)} · Question ${S.qi+1} of ${r.questions.length} · ${modeLabel()}</span></p>
  <div class="timer" id="timer">${r.timeSeconds}s</div>
  <div class="row"><button class="small ghost" id="pauseBtn" type="button">Pause / Resume</button><button class="small ghost" id="resetTimerBtn" type="button">Reset timer</button></div>
  ${centre}
  ${S.revealed?`<div class="answer">Answer: ${esc(q.answer)}${q.movie&&normMovie(q.movie)!==normMovie(q.answer)?` <span class="muted">(${esc(q.movie)})</span>`:''}</div>`:`<div class="row"><button id="showBtn" type="button">Show Answer</button></div>`}
  <h3>${S.round===4?'Who shouted first?':'Who got it right?'}</h3>
  <p class="muted">You can award points now, before revealing the answer — reveal it whenever you want with Show Answer above.</p>
  <div class="teams">${S.teams.map((t,i)=>`<button class="teamaward" style="--team:${COLOURS[i]}" data-team="${i}" type="button">${esc(t.name)}<small>${esc(t.players)}</small></button>`).join('')}</div>
  ${S.round===4?`<p class="muted">Rapid Fire: tap a team, then choose Correct (+1) or Wrong (−1). Wrong = −1, and other teams can still guess the same question.</p><div class="row" id="rfRow" style="display:none"><button id="rfCorrect" type="button">Correct +1</button><button id="rfWrong" class="danger" type="button">Wrong −1</button></div>`:''}
  <div class="row"><button id="noOneBtn" class="ghost" type="button">No one got it (0)</button><button id="undoBtn" class="ghost" type="button">Undo last award</button><button id="nextBtn" type="button">Next Question →</button></div>
  ${leaderboardHTML()}`;
  startTimer(r.timeSeconds);
  $('#pauseBtn').onclick=()=>{timerPaused=!timerPaused;$('#pauseBtn').textContent=timerPaused?'Resume':'Pause / Resume';};
  $('#resetTimerBtn').onclick=()=>startTimer(r.timeSeconds);
  const show=$('#showBtn');if(show)show.onclick=()=>{stopTimer();S.revealed=true;save();render();};
  let rfTeam=null;
  appEl.querySelectorAll('.teamaward').forEach(b=>b.onclick=()=>{
    const ti=+b.dataset.team;
    if(S.round===4){rfTeam=ti;$('#rfRow').style.display='';appEl.querySelectorAll('.teamaward').forEach(x=>x.style.opacity=x===b?'1':'.5');}
    else award(ti,1);
  });
  const rc=$('#rfCorrect');if(rc)rc.onclick=()=>{if(rfTeam!==null)award(rfTeam,1,'Rapid Fire correct');};
  const rw=$('#rfWrong');if(rw)rw.onclick=()=>{if(rfTeam!==null)award(rfTeam,-1,'Rapid Fire wrong');};
  $('#noOneBtn').onclick=()=>nextQ();
  $('#undoBtn').onclick=()=>undoLast();
  $('#nextBtn').onclick=()=>nextQ();
}
function renderSummary(){
  stopTimer();ensureGame();
  const r=GAME.rounds[S.round-1];
  appEl.innerHTML=`<h1>Round ${S.round} done — ${esc(r.name)}</h1>${leaderboardHTML()}
  <div class="row" style="margin-top:16px">${S.round<4?`<button id="nextRoundBtn" type="button">Next Round →</button>`:`<button id="winnerBtn" type="button">See Winner</button>`}<button class="ghost" id="home2" type="button">Back to Home</button></div>`;
  const nr=$('#nextRoundBtn');if(nr)nr.onclick=()=>{S.round++;S.qi=0;S.revealed=false;S.phase='intro';save();go('#/intro');};
  const w=$('#winnerBtn');if(w)w.onclick=()=>go('#/winner');
  $('#home2').onclick=()=>go('#/');
}
function renderWinner(){
  stopTimer();ensureGame();
  const sorted=sortedTeams(),top=sorted[0].total,tied=sorted.filter(x=>x.total===top);
  if(tied.length>1&&!S.tieDone){
    const tb=GAME.tieBreaker;
    appEl.innerHTML=`<h1>It's a tie!</h1><div class="card"><p>Top teams are tied on ${top} points: ${tied.map(x=>esc(x.t.name)).join(', ')}.</p>
    <p><b>Tie-breaker:</b> each tied team guesses the release year of <b>${esc(tb.movie)}</b>. Closest wins.</p>
    ${tied.map(x=>`<label>${esc(x.t.name)} — year guess <input type="number" id="tb-${x.i}" value="2000"></label>`).join('')}
    <div class="row"><button id="tbBtn" type="button">Decide Winner</button></div></div>`;
    $('#tbBtn').onclick=()=>{
      let best=null,bestDiff=1e9;
      tied.forEach(x=>{const g=+($('#tb-'+x.i).value||0);const d=Math.abs(g-tb.year);if(d<bestDiff){bestDiff=d;best=x;}});
      S.tieDone=true;S.tieWinner=best.i;save();renderWinner();
    };
    return;
  }
  const winner=S.tieWinner!==undefined?S.teams[S.tieWinner]:sorted[0].t;
  appEl.innerHTML=`<div class="confetti">🎉 ✨ 🏆 ✨ 🎉</div><h1 style="text-align:center">${esc(winner.name)} win!</h1>
  <p style="text-align:center">Bollywood Baadshahs of the Night — ${modeLabel()} · Game code ${esc(gameCode(S.mode,S.seed))}</p>${leaderboardHTML()}
  <div class="row" style="margin-top:16px"><button id="againBtn" type="button">Play Again (new questions, same teams)</button><button id="home3" class="ghost" type="button">Back to Home</button></div>`;
  $('#againBtn').onclick=()=>newGame(S.mode);
  $('#home3').onclick=()=>go('#/');
}
function renderCheat(){
  stopTimer();ensureGame();
  const cur=(S.phase==='question'||S.phase==='intro')?curQ():null;
  appEl.innerHTML=`<h1>Host Cheat Sheet</h1><p><span class="badge ${S.mode==='quick'?'sample':''}">${modeLabel()} · Code ${esc(gameCode(S.mode,S.seed))}</span> <span class="muted">Host only — keep this on your phone, never on the TV. Print it as a backup if you like.</span></p>
  <div class="card"><h3>Teams</h3><p>${S.teams.map((t,i)=>`<span style="color:${COLOURS[i]}">●</span> <b>${esc(t.name)}</b> — ${esc(t.players)}`).join('<br>')}</p>${leaderboardHTML()}</div>
  <div class="card"><h3>Award log (newest first)</h3><ul class="log">${S.log.length?S.log.map(l=>`<li>${esc(l.q)} · Round ${l.round} · ${esc(l.team)} · ${l.pts>0?'+':''}${l.pts} ${esc(l.note||'')}</li>`).join(''):'<li>No awards yet.</li>'}</ul><button class="ghost" id="undo2" type="button">Undo last award</button> <button class="ghost" id="printBtn" type="button">Print cheat sheet</button></div>
  ${GAME.rounds.map(r=>`<div class="card"><h3>Round ${r.round} — ${esc(r.name)}</h3><ul class="log">${r.questions.map(q=>{const isCur=cur&&q.id===cur.id;return `<li style="${isCur?'background:#3d0a18;padding:6px;border-radius:8px':''}">${isCur?'<b>CURRENT → </b>':''}${esc(q.prompt)}<br><b>Answer:</b> <span class="cheat-answer">${esc(q.answer)}</span>${q.movie&&normMovie(q.movie)!==normMovie(q.answer)?` <span class="muted">(${esc(q.movie)})</span>`:''} <span class="muted">· ${esc(q.difficulty)}</span></li>`;}).join('')}</ul></div>`).join('')}
  <div class="row"><button id="backBtn" type="button">Back to Game</button></div>`;
  $('#undo2').onclick=()=>undoLast();
  $('#printBtn').onclick=()=>window.print();
  $('#backBtn').onclick=()=>go(S.phase==='question'?'#/question':'#/');
}
function render(){
  modeBadge();
  const h=location.hash||'#/';
  if(h.startsWith('#/play')){
    const params=new URLSearchParams(h.split('?')[1]||'');
    const parsed=parseGameCode(params.get('seed')||'',params.get('mode')==='quick'?'quick':'full');
    if(parsed&&(parsed.seed!==S.seed||parsed.mode!==S.mode)){newGame(parsed.mode,parsed.seed);return;}
    go('#/setup');return;
  }
  if(h.startsWith('#/cheat-sheet'))return renderCheat();
  if(h.startsWith('#/setup'))return renderSetup();
  if(h.startsWith('#/intro'))return renderIntro();
  if(h.startsWith('#/question'))return renderQuestion();
  if(h.startsWith('#/summary'))return renderSummary();
  if(h.startsWith('#/winner'))return renderWinner();
  return renderHome();
}
if(typeof window!=='undefined'&&appEl){
  window.addEventListener('hashchange',render);
  $('#cheatBtn').onclick=()=>go('#/cheat-sheet');
  $('#homeBtn').onclick=()=>go('#/');
  (async()=>{try{BANK=await(await fetch(new URL('questions.json?v=9',location.href))).json();}
    catch(e){appEl.innerHTML='<div class="card"><h2>Could not load questions</h2><p>Open this app over http (or GitHub Pages) so questions.json can load. Error: '+esc(e.message)+'</p></div>';return;}
    render();})();
}
