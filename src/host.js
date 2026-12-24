// 大螢幕：擂台賽的進行都在這個網頁裡，手機透過公用轉送服務連進來
// （STUDENT_URL 和 BROKERS 由 build.js 帶入 config.js）
const SAVE = 'debate1';
let room = randomId(5), broker = -1, net = null, online = false, problem = '', restored = false;
// ph：lobby 等人、q 投票中（沒有對錯、不揭曉）、end 10 題長條＋主任講解；cur：第幾題（0 起算）
let S = { ph: 'lobby', cur: 0, players: {}, sw: TOPICS.map(() => 0), ch: TOPICS.map(() => [0, 0]), sp: '' };
const save = () => { try { sessionStorage.setItem(SAVE, JSON.stringify({ room, broker, S })); } catch {} };
try { // 不小心重新整理時，接回原本那一場
  const s = JSON.parse(sessionStorage.getItem(SAVE));
  if (s && s.broker >= 0 && s.broker < BROKERS.length && (s.S.ph !== 'lobby' || Object.keys(s.S.players).length)) { ({ room, broker, S } = s); restored = true; }
} catch {}
addEventListener('pagehide', save);
const base = () => 'fjuecon-debate/' + room;

// 票數：每一題 [女生, 男生]
const count = i => { const c = [0, 0]; for (const p of Object.values(S.players)) { const v = p.v[i]; if (v === 'g') c[0]++; else if (v === 'b') c[1]++; } return c; };
const shown = i => S.ph === 'end' || (S.ph === 'q' && i <= S.cur); // 每一題都即時看得到票數，10 題後再一起總整理
const winner = i => { const [g, b] = count(i); return g > b ? 'g' : b > g ? 'b' : 'tie'; };
function score() { const s = { g: 0, b: 0 }; TOPICS.forEach((_, i) => { if (shown(i)) { const w = winner(i); if (w !== 'tie') s[w]++; } }); return s; }

// 主持人的操作
const ctl = {
  start() { if (S.ph === 'lobby') { S.ph = 'q'; S.cur = 0; S.sp = ''; } },
  reveal() { if (S.ph === 'q') { S.ph = 'rev'; S.sp = ''; } },
  next() { if (S.ph !== 'q') return; S.te = 0; S.closed = false; if (S.cur < TOPICS.length - 1) { S.cur++; S.sp = ''; } else S.ph = 'end'; }, // 10 題後 end：10 條長條，請主任講解
  back() { S.te = 0; S.closed = false; if (S.ph === 'end') S.ph = 'q'; else if (S.ph === 'q' && S.cur > 0) { S.cur--; S.sp = ''; } },
  // 計時器：每一題同樣的秒數（10 秒、30 秒、1 分鐘），時間到這一題就不能再投
  timer() { if (S.ph === 'q' && !S.te && !S.closed) S.te = Date.now() + DUR * 1000; }, // 按錯時退回一步，票數不會消失
  speak(w) { if (S.ph === 'q') S.sp = S.sp === w ? '' : w; },
  reset() { restored = false; S = { ph: 'lobby', cur: 0, players: {}, sw: TOPICS.map(() => 0), ch: TOPICS.map(() => [0, 0]), sp: '' }; room = randomId(5); if (net) { net.stop(); net = null; online = false; urls = []; go(); } }
};

// 手機傳來的訊息
const recent = new Map(); // 短代號 → [版本, 時間]：最近確認收到的投票
let cheerNew = [0, 0];
function receive(m) {
  if (typeof m.p !== 'string' || !/^[0-9a-f]{16}$/.test(m.p)) return;
  let p = S.players[m.p];
  if (!p) { if (Object.keys(S.players).length >= 600) return; p = S.players[m.p] = { v: {}, ver: 0 }; }
  if (m.k === 'v' && Number.isInteger(m.ver) && m.v && typeof m.v === 'object') {
    if (m.ver > p.ver) {
      p.ver = m.ver;
      const now = m.v[S.cur];
      if (S.ph === 'q' && (!S.closed || Date.now() < S.te + 1500) && (now === 'g' || now === 'b') && p.v[S.cur] !== now) { if (p.v[S.cur]) S.sw[S.cur]++; p.v[S.cur] = now; } // 只算正在投票的這一題
    }
    recent.set(m.p.slice(0, 8), [p.ver, Date.now()]);
  } else if (m.k === 'c' && (m.s === 'g' || m.s === 'b') && (S.ph === 'q' || S.ph === 'rev')) {
    const n = Math.max(0, Math.min(15, m.n | 0)), k = m.s === 'g' ? 0 : 1;
    S.ch[S.cur][k] += n; cheerNew[k] += n;
  }
}

// 每次最多每 250 毫秒廣播一次全場狀態（免費轉送服務有限速）
let num = 0, lastJ = '', lastAt = 0;
function state() {
  const a = {}; const t = Date.now();
  recent.forEach(([v, at], k) => { if (t - at < 10000) a[k] = v; else recent.delete(k); });
  return {
    ph: S.ph, cur: S.cur, sp: S.sp, n: Object.keys(S.players).length, left: left(), closed: !!S.closed,
    c: count(S.cur), nv: count(S.cur)[0] + count(S.cur)[1], tot: TOPICS.map((_, i) => i <= S.cur ? count(i)[0] + count(i)[1] : 0), // 只給總票數，10 題後才公布比例
    r: TOPICS.map((_, i) => shown(i) ? count(i) : null), sw: S.sw, sc: score(), a
  };
}
let DUR = +localStorage.getItem('debate-dur') || 30;
const left = () => S.te ? Math.max(0, Math.ceil((S.te - Date.now()) / 1000)) : null;
function tickTimer() { if (S.ph === 'q' && S.te && !S.closed && Date.now() >= S.te) { S.closed = true; window.onTimeUp && onTimeUp(); } }
function flush() {
  tickTimer();
  if (!online) return;
  const o = state(), j = JSON.stringify(o);
  if (j === lastJ && Date.now() - lastAt < 2000) return;
  if (net.publish(base() + '/s', { ...o, k: ++num })) { lastJ = j; lastAt = Date.now(); }
}

// 連線：送一則訊息給自己，收得到才算真的接通
let urls = [];
function connected() { online = true; problem = ''; urls = [STUDENT_URL + '?v=' + VERSION + '#' + room + '.' + broker]; } // ?v= 讓手機一定拿到最新的網頁
function client(i, onEcho) {
  const up = base() + '/up', myRoom = room;
  const c = mqtt(BROKERS[i], [up], () => c.publish(up, { k: 'echo', id: myRoom }), (topic, m) => {
    if (m.k === 'echo') { if (m.id === myRoom) { onEcho && onEcho(c); if (net === c) connected(); } } else if (net === c) receive(m);
  }, () => { if (net === c) online = false; });
  return c;
}
const race = () => new Promise(done => { // 全部同時連，最先接通的勝出；最後一個（較不穩）只當備用
  const t0 = Date.now(), last = BROKERS.length - 1; let spare = null;
  const win = (c, i) => { if (net) return; net = c; broker = i; all.forEach(x => x !== c && x.stop()); connected(); done(true); };
  const all = BROKERS.map((_, i) => client(i, c => { if (net) return; if (i === last && last > 0 && Date.now() - t0 < 10000) spare = c; else win(c, i); }));
  const wait = setInterval(() => { if (net) return clearInterval(wait); if (spare && Date.now() - t0 >= 10000) { clearInterval(wait); win(spare, last); } }, 500);
  setTimeout(() => { clearInterval(wait); if (!net) { all.forEach(x => x.stop()); done(false); } }, 20000);
});
async function go() {
  if (!STUDENT_URL) { problem = '學生網頁還沒發布'; return; }
  if (broker >= 0 && !net) { net = client(broker); return; }
  broker = -1;
  while (!(await race())) problem = '連不上網路，請確認這台電腦可以上網（會自動重試）';
}
go();
setInterval(save, 1000);
try { // 用 Worker 計時：切到其他視窗時，瀏覽器不會讓廣播變慢
  new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)']))).onmessage = flush;
} catch { setInterval(flush, 250); }
