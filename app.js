/* Bollywood Trivia Night — host-run, no backend, localStorage only.
   Full Game: 48 questions (12/round). Sample Mode: 20 questions (5/round), disjoint sets. */
const $=s=>document.querySelector(s);
const appEl=$('#app');
let DATA={full:null,sample:null};
let timerId=null, timeLeft=0, timerPaused=false;
const COLOURS=['#e11d48','#0ea5e9','#22c55e','#f59e0b'];
const DEFAULT_TEAMS=[{name:'Sholay Stars',players:'Player 1, Player 2, Player 3, Player 4'},{name:'DDLJ Divas',players:'Player 1, Player 2, Player 3, Player 4'},{name:'3 Idiots',players:'Player 1, Player 2, Player 3, Player 4'}];
// Predefined name for the 4th team when it is added — no more generic "Team 4".
// Default is still 3 teams; the 4th is only added when the host chooses 4.
const PRESET_TEAM_NAMES=['Sholay Stars','DDLJ Divas','3 Idiots','Chak De! Champions'];
function key(mode){return 'btv1-'+mode;}
function loadState(mode){
  try{const s=JSON.parse(localStorage.getItem(key(mode))); if(s&&s.teams) return s;}catch(e){}
  return {mode, teams:JSON.parse(JSON.stringify(DEFAULT_TEAMS)), round:1, qi:0, revealed:false, scores:{}, log:[], phase:'setup', tieDone:false};
}
let S=loadState('full');
function save(){ localStorage.setItem(key(S.mode), JSON.stringify(S)); }
function modeData(){ return S.mode==='sample'?DATA.sample:DATA.full; }
function qList(){ return modeData().rounds[S.round-1].questions; }
function curQ(){ return qList()[S.qi]; }
function total(ti){ return [1,2,3,4].reduce((a,r)=>a+(S.scores[ti]?.[r]||0),0); }
function sortedTeams(){ return S.teams.map((t,i)=>({t,i,total:total(i)})).sort((a,b)=>b.total-a.total); }
function esc(s){ return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function stopTimer(){ if(timerId){clearInterval(timerId); timerId=null;} }
function startTimer(sec){ stopTimer(); timeLeft=sec; timerPaused=false; tick(); timerId=setInterval(()=>{ if(!timerPaused){ timeLeft--; tick(); if(timeLeft<=0){ stopTimer(); } } },1000); }
function tick(){ const el=$('#timer'); if(el){ el.textContent=timeLeft+'s'; el.classList.toggle('low', timeLeft<=10 && timeLeft>0); } }
function go(hash){
  // Setting location.hash to the value it already has does NOT fire
  // hashchange, so a same-page navigation (e.g. Next Question, which
  // stays on #/question) would silently do nothing. Render directly
  // in that case. This was the bug: Show Answer -> award a team ->
  // Next Question stayed on the same question in Sample and Full Game.
  if(location.hash===hash){ render(); }
  else { location.hash=hash; }
}
function award(teamIdx, pts, note){
  S.scores[teamIdx]=S.scores[teamIdx]||{};
  S.scores[teamIdx][S.round]=(S.scores[teamIdx][S.round]||0)+pts;
  S.log.unshift({q:curQ().id, round:S.round, team:S.teams[teamIdx].name, pts, note:note||''});
  save(); render();
}
function undoLast(){
  const last=S.log.shift(); if(!last) return;
  const ti=S.teams.findIndex(t=>t.name===last.team);
  if(ti>=0){ S.scores[ti][last.round]=(S.scores[ti][last.round]||0)-last.pts; }
  save(); render();
}
function nextQ(){
  stopTimer();
  if(S.qi+1 < qList().length){ S.qi++; S.revealed=false; save(); go('#/question'); render(); }
  else { S.phase='summary'; save(); go('#/summary'); }
}
async function loadData(){
  if(!DATA.full){ DATA.full=await (await fetch(new URL('questions.json?v=4', location.href))).json(); }
  if(!DATA.sample){ DATA.sample=await (await fetch(new URL('sample-questions.json?v=4', location.href))).json(); }
}
function modeBadge(){
  const b=$('#modeBadge');
  if(S.mode==='sample'){ b.style.display=''; b.className='badge sample'; b.textContent='SAMPLE MODE — practice only'; }
  else if(S.phase!=='home'){ b.style.display=''; b.className='badge'; b.textContent='FULL GAME'; }
  else b.style.display='none';
}
function leaderboardHTML(){
  const rows=sortedTeams().map((r,idx)=>`<tr><td>${idx+1}</td><td><span style="color:${COLOURS[r.i]}">●</span> ${esc(r.t.name)}<br><span class="muted">${esc(r.t.players)}</span></td><td>${S.scores[r.i]?.[1]||0}</td><td>${S.scores[r.i]?.[2]||0}</td><td>${S.scores[r.i]?.[3]||0}</td><td>${S.scores[r.i]?.[4]||0}</td><td><b>${r.total}</b></td></tr>`).join('');
  return `<div class="card"><h3>Live Leaderboard</h3><table><thead><tr><th>#</th><th>Team</th><th>R1</th><th>R2</th><th>R3</th><th>R4</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderHome(){
  stopTimer(); S.phase='home'; save();
  appEl.innerHTML=`<h1>Bollywood Trivia Night</h1>
  <p class="lede">One host, 3–4 teams, four rounds. You tap who got it right — the app does the scoring.</p>
  <div class="grid">
    <div class="card"><h2>Play Sample Mode</h2><p>5 questions per round · 20 total · about 20 minutes.<br><span class="muted">Practice questions only — the best questions stay fresh for the real night. Try it with your wife first.</span></p><button id="sampleBtn" type="button">Play Sample Mode</button></div>
    <div class="card"><h2>Play Full Game</h2><p>12 questions per round · 48 total · about 45–55 minutes.<br><span class="muted">The best questions, saved for the Christmas party night.</span></p><button id="fullBtn" type="button">Play Full Game</button></div>
  </div>
  <p class="muted" style="margin-top:18px">Rounds: 1 Finish the Dialogue · 2 Guess the Movie from the Picture · 3 Guess the Movie from Emojis · 4 Rapid Fire Buzzer (+1 correct, −1 wrong). Sample scores never carry into the Full Game.</p>`;
  $('#sampleBtn').onclick=()=>{ S=loadState('sample'); S.phase='setup'; save(); go('#/setup'); };
  $('#fullBtn').onclick=()=>{ S=loadState('full'); S.phase='setup'; save(); go('#/setup'); };
}
function renderSetup(){
  stopTimer();
  const teams=S.teams;
  appEl.innerHTML=`<p><span class="badge ${S.mode==='sample'?'sample':''}">${S.mode==='sample'?'SAMPLE MODE':'FULL GAME'}</span></p>
  <h2>Set up your teams</h2>
  <div class="card">
    <label>How many teams? <select id="nTeams"><option value="3" ${teams.length===3?'selected':''}>3 teams</option><option value="4" ${teams.length===4?'selected':''}>4 teams</option></select></label>
    <div id="teamForms">${teams.map((t,i)=>`<div class="teamrow"><div class="swatch" style="background:${COLOURS[i]}"></div><div><label>Team ${i+1} name<input data-ti="${i}" data-f="name" value="${esc(t.name)}"></label><label>Players (comma separated)<input data-ti="${i}" data-f="players" value="${esc(t.players)}"></label></div></div>`).join('')}</div>
    <div class="row"><button id="startBtn" type="button">Start ${S.mode==='sample'?'Sample Mode':'Full Game'}</button><button id="resetBtn" class="ghost" type="button">Reset scores</button></div>
    <p class="muted">Tip: use “Load demo teams” in the browser console only if testing — in the app, just type real names above.</p>
  </div>`;
  $('#nTeams').onchange=e=>{
    const n=+e.target.value;
    while(S.teams.length<n) S.teams.push({name:PRESET_TEAM_NAMES[S.teams.length]||('Team '+(S.teams.length+1)), players:'Player 1, Player 2, Player 3, Player 4'});
    S.teams=S.teams.slice(0,n); save(); renderSetup();
  };
  appEl.querySelectorAll('input[data-ti]').forEach(inp=>inp.onchange=()=>{ S.teams[+inp.dataset.ti][inp.dataset.f]=inp.value; save(); });
  $('#resetBtn').onclick=()=>{ S.scores={}; S.log=[]; S.round=1; S.qi=0; save(); alert('Scores reset for this mode.'); };
  $('#startBtn').onclick=()=>{ S.round=1; S.qi=0; S.revealed=false; S.phase='intro'; save(); go('#/intro'); };
}
function renderIntro(){
  stopTimer();
  const r=modeData().rounds[S.round-1];
  appEl.innerHTML=`<p><span class="pill">Round ${S.round} of 4 · ${S.mode==='sample'?'Sample Mode':'Full Game'}</span></p>
  <h1>Round ${S.round} — ${esc(r.name)}</h1>
  <div class="card"><p style="font-size:26px">${esc(r.instruction)}</p>
  <p>${r.questions.length} questions · ${r.timeSeconds} seconds each · ${S.round===4?'Correct +1, wrong −1':'1 point per correct answer'}</p>
  <div class="row"><button id="beginBtn" type="button">Start Round</button><button class="ghost" id="lbBtn" type="button">See Leaderboard</button></div></div>
  ${leaderboardHTML()}`;
  $('#beginBtn').onclick=()=>{ S.qi=0; S.revealed=false; S.phase='question'; save(); go('#/question'); };
  $('#lbBtn').onclick=()=>{ window.scrollTo(0,document.body.scrollHeight); };
}
function renderQuestion(){
  const r=modeData().rounds[S.round-1], q=curQ();
  const isPic=S.round===2, isEmoji=S.round===3;
  let centre='';
  if(isPic) centre=q.image?`<div class="picture"><img class="pic" src="${esc(q.image)}" alt="Picture clue — guess the movie"><p class="muted">Guess the movie from the picture.</p></div>`:`<div class="picture"><div class="big">${esc(q.clue||'🎬')}</div><p>${esc(q.prompt)}</p><p class="muted">Guess the movie from the picture.</p></div>`;
  else if(isEmoji) centre=`<div class="emoji">${esc(q.prompt)}</div>`;
  else centre=`<div class="q">${esc(q.prompt)}</div>`;
  const ans = isPic ? `${esc(q.answer)} — ${esc(q.clue||'')}` : (q.hint? `${esc(q.answer)} — ${esc(q.hint)}` : esc(q.answer));
  appEl.innerHTML=`<p><span class="pill">Round ${S.round} · ${esc(r.name)} · Question ${S.qi+1} of ${r.questions.length} · ${S.mode==='sample'?'SAMPLE MODE':'FULL GAME'}</span></p>
  <div class="timer" id="timer">${r.timeSeconds}s</div>
  <div class="row"><button class="small ghost" id="pauseBtn" type="button">Pause / Resume</button><button class="small ghost" id="resetTimerBtn" type="button">Reset timer</button></div>
  ${centre}
  ${S.revealed?`<div class="answer">Answer: ${ans}</div>`:`<div class="row"><button id="showBtn" type="button">Show Answer</button></div>`}
  <h3>${S.round===4?'Who shouted first?':'Who got it right?'}</h3>
  <p class="muted">You can award points now, before revealing the answer — reveal it whenever you want with Show Answer above.</p>
  <div class="teams">${S.teams.map((t,i)=>`<button class="teamaward" style="--team:${COLOURS[i]}" data-team="${i}" type="button">${esc(t.name)}<small>${esc(t.players)}</small></button>`).join('')}</div>
  ${S.round===4?`<p class="muted">Rapid Fire: tap a team, then choose Correct (+1) or Wrong (−1) below. Wrong = −1, and the other teams can still guess the same question.</p><div class="row" id="rfRow" style="display:none"><button id="rfCorrect" type="button">Correct +1</button><button id="rfWrong" class="danger" type="button">Wrong −1</button></div>`:''}
  <div class="row"><button id="noOneBtn" class="ghost" type="button">No one got it (0)</button><button id="undoBtn" class="ghost" type="button">Undo last award</button><button id="nextBtn" type="button">Next Question →</button></div>
  ${leaderboardHTML()}`;
  startTimer(r.timeSeconds);
  $('#pauseBtn').onclick=()=>{ timerPaused=!timerPaused; $('#pauseBtn').textContent=timerPaused?'Resume':'Pause / Resume'; };
  $('#resetTimerBtn').onclick=()=>startTimer(r.timeSeconds);
  const show=$('#showBtn'); if(show) show.onclick=()=>{ stopTimer(); S.revealed=true; save(); render(); };
  let rfTeam=null;
  appEl.querySelectorAll('.teamaward').forEach(b=>b.onclick=()=>{
    const ti=+b.dataset.team;
    if(S.round===4){ rfTeam=ti; $('#rfRow').style.display=''; appEl.querySelectorAll('.teamaward').forEach(x=>x.style.opacity=x===b?'1':'.5'); }
    else { award(ti,1); }
  });
  const rc=$('#rfCorrect'); if(rc) rc.onclick=()=>{ if(rfTeam!==null) award(rfTeam,1,'Rapid Fire correct'); };
  const rw=$('#rfWrong'); if(rw) rw.onclick=()=>{ if(rfTeam!==null) award(rfTeam,-1,'Rapid Fire wrong'); };
  const no=$('#noOneBtn'); if(no) no.onclick=()=>nextQ();
  const un=$('#undoBtn'); if(un) un.onclick=()=>undoLast();
  const nx=$('#nextBtn'); if(nx) nx.onclick=()=>nextQ();
}
function renderSummary(){
  stopTimer();
  const r=modeData().rounds[S.round-1];
  appEl.innerHTML=`<h1>Round ${S.round} done — ${esc(r.name)}</h1>${leaderboardHTML()}
  <div class="row" style="margin-top:16px">${S.round<4?`<button id="nextRoundBtn" type="button">Next Round →</button>`:`<button id="winnerBtn" type="button">See Winner</button>`}<button class="ghost" id="home2" type="button">Back to Home</button></div>`;
  const nr=$('#nextRoundBtn'); if(nr) nr.onclick=()=>{ S.round++; S.qi=0; S.revealed=false; S.phase='intro'; save(); go('#/intro'); };
  const w=$('#winnerBtn'); if(w) w.onclick=()=>go('#/winner');
  $('#home2').onclick=()=>go('#/');
}
function renderWinner(){
  stopTimer();
  const sorted=sortedTeams(), top=sorted[0].total, tied=sorted.filter(x=>x.total===top);
  if(tied.length>1 && !S.tieDone){
    const tb=modeData().tieBreaker[0];
    appEl.innerHTML=`<h1>It's a tie!</h1><div class="card"><p>Top teams are tied on ${top} points: ${tied.map(x=>esc(x.t.name)).join(', ')}.</p>
    <p><b>Tie-breaker:</b> each tied team guesses the release year of <b>${esc(tb.movie)}</b>. Closest wins.</p>
    ${tied.map(x=>`<label>${esc(x.t.name)} — year guess <input type="number" id="tb-${x.i}" value="2000"></label>`).join('')}
    <div class="row"><button id="tbBtn" type="button">Decide Winner</button></div><p class="muted">Correct year: ${tb.year} (host only — shown here because this is the tie-breaker screen).</p></div>`;
    $('#tbBtn').onclick=()=>{
      let best=null, bestDiff=1e9;
      tied.forEach(x=>{ const g=+($('#tb-'+x.i).value||0); const d=Math.abs(g-tb.year); if(d<bestDiff){bestDiff=d; best=x;} });
      S.tieDone=true; S.tieWinner=best.i; save(); renderWinner();
    };
    return;
  }
  const winner = S.tieWinner!==undefined ? S.teams[S.tieWinner] : sorted[0].t;
  appEl.innerHTML=`<div class="confetti">🎉 ✨ 🏆 ✨ 🎉</div><h1 style="text-align:center">${esc(winner.name)} win!</h1>
  <p style="text-align:center">Bollywood Baadshahs of the Night — ${S.mode==='sample'?'Sample Mode':'Full Game'}</p>${leaderboardHTML()}
  <div class="row" style="margin-top:16px"><button id="againBtn" type="button">Play Again (same teams, reset scores)</button><button id="newBtn" class="ghost" type="button">New Game</button><button id="home3" class="ghost" type="button">Back to Home</button></div>`;
  $('#againBtn').onclick=()=>{ S.scores={}; S.log=[]; S.round=1; S.qi=0; S.tieDone=false; delete S.tieWinner; save(); go('#/intro'); };
  $('#newBtn').onclick=()=>{ localStorage.removeItem(key(S.mode)); S=loadState(S.mode); save(); go('#/setup'); };
  $('#home3').onclick=()=>go('#/');
}
function renderCheat(){
  stopTimer();
  const d=modeData();
  const cur = S.phase==='question'||S.phase==='intro' ? curQ() : null;
  const all=d.rounds.flatMap(r=>r.questions.map(q=>({...q, round:r.round, rname:r.name})));
  const curIdx = cur ? all.findIndex(q=>q.id===cur.id) : -1;
  appEl.innerHTML=`<h1>Host Cheat Sheet</h1><p><span class="badge ${S.mode==='sample'?'sample':''}">${S.mode==='sample'?'SAMPLE MODE — sample Q&As only':'FULL GAME — main Q&As only'}</span> <span class="muted">Separate page · never on TV · print before the party if you like.</span></p>
  <div class="card"><h3>Teams</h3><p>${S.teams.map((t,i)=>`<span style="color:${COLOURS[i]}">●</span> <b>${esc(t.name)}</b> — ${esc(t.players)}`).join('<br>')}</p>${leaderboardHTML()}</div>
  <div class="card"><h3>Award log (newest first — tap Undo to reverse the last one)</h3><ul class="log">${S.log.length?S.log.map(l=>`<li>${esc(l.q)} · Round ${l.round} · ${esc(l.team)} · ${l.pts>0?'+':''}${l.pts} ${esc(l.note||'')}</li>`).join(''):'<li>No awards yet.</li>'}</ul><button class="ghost" id="undo2" type="button">Undo last award</button> <button class="ghost" id="printBtn" type="button">Print cheat sheet</button></div>
  ${d.rounds.map(r=>`<div class="card"><h3>Round ${r.round} — ${esc(r.name)}</h3><ul class="log">${r.questions.map((q,qi)=>{ const idx=all.findIndex(x=>x.id===q.id); const isCur=idx===curIdx; return `<li style="${isCur?'background:#3d0a18;padding:6px;border-radius:8px':''}">${isCur?'<b>CURRENT → </b>':''}<b>${q.id}</b> — ${esc(q.prompt)}<br><b>Answer:</b> ${esc(q.answer)}${q.hint?` — ${esc(q.hint)}`:''}${q.clue?` — ${esc(q.clue)}`:''}${q.image?`<br><img class="cheat-thumb" src="${esc(q.image)}" alt="Picture clue">`:''}</li>`; }).join('')}</ul></div>`).join('')}
  <div class="row"><button id="backBtn" type="button">Back to Game</button></div>`;
  $('#undo2').onclick=()=>undoLast();
  $('#printBtn').onclick=()=>window.print();
  $('#backBtn').onclick=()=>go(S.phase==='question'?'#/question':'#/');
}
function render(){
  modeBadge();
  const h=location.hash||'#/';
  if(h.startsWith('#/cheat-sheet')) return renderCheat();
  if(h.startsWith('#/setup')) return renderSetup();
  if(h.startsWith('#/intro')) return renderIntro();
  if(h.startsWith('#/question')) return renderQuestion();
  if(h.startsWith('#/summary')) return renderSummary();
  if(h.startsWith('#/winner')) return renderWinner();
  return renderHome();
}
window.addEventListener('hashchange', render);
$('#cheatBtn').onclick=()=>go('#/cheat-sheet');
$('#homeBtn').onclick=()=>go('#/');
(async()=>{ try{ await loadData(); }catch(e){ appEl.innerHTML='<div class="card"><h2>Could not load questions</h2><p>Open this app over http (or GitHub Pages), not as a lone file — questions.json must load. Error: '+esc(e.message)+'</p></div>'; return; } render(); })();
