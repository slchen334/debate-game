// 大螢幕和手機之間的連線：極簡 MQTT 3.1.1 over WebSocket（只用 QoS 0）
const randomId = n => Array.from(globalThis.crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');

function mqtt(url, topics, onOpen, onMessage, onClose) {
  const enc = new TextEncoder(), dec = new TextDecoder(), subs = new Set(topics);
  const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  let ws, buf = new Uint8Array(0), ready = false, stopped = false, last = 0, pid = 0, timer;
  const send = (head, body) => {
    const len = []; let n = body.length;
    do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; len.push(b); } while (n);
    ws.send(new Uint8Array([head, ...len, ...body]));
  };
  const sub = t => { pid = pid % 65535 + 1; send(0x82, [pid >> 8, pid & 255, ...str(t), 0]); };
  const packet = (head, b) => {
    const type = head >> 4;
    if (type === 2) { if (b[1] !== 0) return ws.close(); ready = true; subs.forEach(sub); onOpen && onOpen(); }
    if (type === 3) { const n = b[0] << 8 | b[1]; let m; try { m = JSON.parse(dec.decode(b.subarray(2 + n))); } catch { return; } if (m && typeof m === 'object') onMessage(dec.decode(b.subarray(2, 2 + n)), m); }
  };
  const data = chunk => { // 一個封包可能分成好幾段，也可能好幾個黏在一起
    const all = new Uint8Array(buf.length + chunk.length); all.set(buf); all.set(chunk, buf.length); buf = all;
    for (;;) {
      let len = 0, mul = 1, i = 1, done = false;
      for (; i < buf.length && i < 5; i++) { len += (buf[i] & 127) * mul; mul *= 128; if (!(buf[i] & 128)) { i++; done = true; break; } }
      if (!done || buf.length < i + len) return;
      const head = buf[0], body = buf.subarray(i, i + len); buf = buf.slice(i + len); packet(head, body);
    }
  };
  function open() {
    if (stopped) return;
    buf = new Uint8Array(0); ready = false; last = Date.now();
    const w = ws = new WebSocket(url, 'mqtt'); w.binaryType = 'arraybuffer';
    w.onopen = () => send(0x10, [...str('MQTT'), 4, 2, 0, 60, ...str('lt' + randomId(8))]);
    w.onmessage = e => { if (w !== ws) return; last = Date.now(); data(new Uint8Array(e.data)); };
    w.onclose = () => { if (w !== ws) return; ready = false; onClose && onClose(); if (!stopped) setTimeout(open, 1000 + Math.random() * 1500); };
  }
  timer = setInterval(() => {
    if (Date.now() - last > 45000) { const w = ws; w.onclose(); w.close(); } else if (ready) send(0xC0, []);
  }, 20000);
  open();
  return {
    get ready() { return ready; },
    publish(t, o) { if (!ready) return false; send(0x30, [...str(t), ...enc.encode(JSON.stringify(o))]); return true; },
    subscribe(t) { if (!subs.has(t)) { subs.add(t); if (ready) sub(t); } },
    unsubscribe(t) { subs.delete(t); },
    poke() { // 懷疑斷線時：3 秒內沒有任何回應就重新連線
      if (!ready) return; const w = ws, t = Date.now(); try { send(0xC0, []); } catch {}
      setTimeout(() => { if (w === ws && last < t) { w.onclose(); w.close(); } }, 3000);
    },
    stop() { stopped = true; clearInterval(timer); ws.close(); }
  };
}
