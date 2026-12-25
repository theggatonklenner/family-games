// Phone <-> TV messaging. Tries a direct WebRTC link first, then a public relay.
const Q = new URLSearchParams(location.search);
export const VER = +(new URL(import.meta.url).searchParams.get('v') || 0);
// TV browsers have very little memory and quietly reload a page that uses too much. LITE keeps the page small there, and anywhere a page has died before.
const LS = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch {} };
const was = +LS('bx-beat') || 0, clean = LS('bx-bye') === '1', isTV = !/play\.html/.test(location.pathname) && !new URLSearchParams(location.search).has('nolite');
export const CRASHED = isTV && was > 0 && !clean && Date.now() - was < 90000; if (CRASHED) { LS('bx-crash', (+LS('bx-crash') || 0) + 1); LS('bx-lite', '1') }
export const LITE = isTV && (/web0?s|tizen|smart-?tv|hbbtv|vidaa|bravia|netcast|crkey|aft[a-z]/i.test(navigator.userAgent) || new URLSearchParams(location.search).has('lite') || LS('bx-lite') === '1' || navigator.deviceMemory < 3), CRASHES = +LS('bx-crash') || 0;
if (isTV) { LS('bx-bye', '0'); const b = () => LS('bx-beat', Date.now()); b(); setInterval(b, 4000); addEventListener('pagehide', () => LS('bx-bye', '1')) }
// Why this page last (re)loaded, newest first. Shown in the host's settings so a surprise reload can be explained.
const page = /play\.html/.test(location.pathname) ? 'phone' : 'tv', whyK = 'bx-why-' + page, logK = 'bx-log-' + page, why = LS(whyK), log = (() => { try { return JSON.parse(LS(logK)) || [] } catch { return [] } })();
const nav = performance.getEntriesByType?.('navigation')[0]?.type; if (why || nav === 'reload' || CRASHED || document.wasDiscarded) { log.unshift([Date.now(), why || (CRASHED ? 'the page died, probably out of memory' : document.wasDiscarded ? 'the browser put it to sleep' : 'the browser or a person reloaded it')]); LS(logK, JSON.stringify(log.slice(0, 5))) } LS(whyK, '');
export const because = r => LS(whyK, r), LOG = log.slice(0, 4);
export const DEV = { get id() { return ID } };
export const LOCAL = Q.has('local');           // same-browser testing only
const PRE = 'bykxmas26-';
const BROKERS = ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const topic = (code, who) => `${PRE}${code}/${who}`;
const parse = s => { try { return JSON.parse(s) } catch { return null } };

const ID = Math.random().toString(36).slice(2, 10);   // this page, on this device
/** onRival(take, leave): another screen already runs this room. onTaken: a newer screen took it from us. */
export function hostNet(code, { onMsg, onStatus, onRival, onTaken, onState }) {
  const owner = new Map(), out = []; let active = true, asked = false, begin = () => {};   // owner: pid -> the one device allowed to speak for that person
  const all = m => out.forEach(f => { try { f({ ...m, id: ID }) } catch {} });
  const tvTalk = m => { if (m.id === ID) return; if (m.t === 'tv?' && active) all({ t: 'tv!', to: m.id }); if (m.t === 'tv!' && m.to === ID && !asked) { asked = true; active = false; onRival?.(() => { active = true; all({ t: 'tvtake' }); begin() }) } if (m.t === 'tvtake' && active) { active = false; all({ t: 'tvst', to: m.id, ps: onTaken?.() || [] }) } if (m.t === 'tvst' && m.to === ID) onState?.(m.ps) };
  const route = new Map();   // pid -> send function, newest wins
  const st = { direct: false, relay: 0 };
  const status = () => onStatus?.(st);
  const got = (m, send) => {
    if (m && typeof m.t === 'string' && m.t.startsWith('tv')) return tvTalk(m);
    if (!active || !m || typeof m !== 'object' || typeof m.pid !== 'string' || m.pid.length > 40) return;
    if (m.t === 'hi') return send({ t: 'pong' });   // a phone checking this link works, before it joins
    // one device per person: the last one to join has the seat, any other is told so and stops trying
    if (m.t === 'join') { const o = owner.get(m.pid); if (o && o !== m.d) try { route.get(m.pid)?.({ t: 'moved', d: o }) } catch {} owner.set(m.pid, m.d) } else if (m.d && owner.has(m.pid) && owner.get(m.pid) !== m.d) return m.t === 'hid' ? 0 : send({ t: 'moved', d: m.d });
    route.set(m.pid, send); onMsg(m.pid, m);
  };
  if (LOCAL) {
    const bc = new BroadcastChannel(PRE + code);
    out.push(m => bc.postMessage({ to: 'h', m })); setTimeout(() => all({ t: 'tv?' }), 50);
    bc.onmessage = e => e.data.to === 'h' && got(e.data.m, m => bc.postMessage({ to: e.data.m.pid, m }));
    st.direct = true; setTimeout(status);
  } else {
    let peer; const take = () => { try { peer?.destroy() } catch {} setTimeout(start, 1500) }; begin = take;
    const start = () => {
      peer = new Peer(PRE + code);
      peer.on('open', () => { st.direct = true; status() });
      peer.on('connection', c => {
        c.on('data', m => got(m, x => c.open && c.send(x)));
        c.on('error', () => {});
      });
      peer.on('disconnected', () => { st.direct = false; status(); setTimeout(() => { if (!peer.destroyed) peer.reconnect() }, 2000) });
      peer.on('error', e => {
        if (['unavailable-id', 'network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && !peer.open) {
          peer.destroy(); setTimeout(start, 4000);
        }
      });
    };
    start();
    for (const url of BROKERS) {
      const c = mqtt.connect(url, { reconnectPeriod: 4000, connectTimeout: 8000 });
      let up = false;
      out.push(m => up && c.publish(topic(code, 'h'), JSON.stringify(m)));
      c.on('connect', () => c.subscribe(topic(code, 'h'), () => { if (!up) { up = true; st.relay++; status() } c.publish(topic(code, 'h'), JSON.stringify({ t: 'tv?', id: ID })) }));
      c.on('close', () => { if (up) { up = false; st.relay--; status() } });
      c.on('error', () => {});
      c.on('message', (_, buf) => { const m = parse(buf.toString()); m && got(m, x => c.publish(topic(code, m.pid), JSON.stringify(x))) });
    }
  }
  return { send: (pid, m) => { try { route.get(pid)?.(m) } catch {} }, drop: pid => owner.delete(pid) };
}

export function joinNet(code, pid, { onMsg, onUp, onDown }) {
  let sentAt = 0, send = null, closers = [], last = 0, dead = false, gen = 0, retry, bad = 0, upAt = 0, viaPeer = false;   // bad: times the direct link connected and then went quiet
  const up = (g, s, direct = false) => { if (g !== gen || send) return; send = s; viaPeer = direct; upAt = last = Date.now(); onUp() };
  const recv = (g, m) => { if (g !== gen || !m) return; last = Date.now(); if (m.t !== 'pong') onMsg(m); else if (sentAt) { api.lat = Math.min(.4, (Date.now() - sentAt) / 2000); sentAt = 0 } };
  function connect() {
    closers.forEach(f => { try { f() } catch {} }); closers = [];
    clearTimeout(retry); send = null; const g = ++gen;
    if (LOCAL) {
      const bc = new BroadcastChannel(PRE + code);
      bc.onmessage = e => e.data.to === pid && recv(g, e.data.m);
      closers.push(() => bc.close());
      return up(g, m => bc.postMessage({ to: 'h', m }));
    }
    const relayFirst = bad > 0, peer = relayFirst ? { on() {} } : new Peer(); if (!relayFirst) closers.push(() => peer.destroy());
    peer.on('open', () => {
      if (g !== gen) return;
      const c = peer.connect(PRE + code, { reliable: true });
      c.on('open', () => up(g, m => c.send(m), true));
      c.on('data', m => recv(g, m));
      c.on('close', () => { if (g === gen && send) lost() });
    });
    peer.on('error', () => {});
    BROKERS.forEach((url, i) => {
      const t = setTimeout(() => {
        if (g !== gen || send) return;
        const c = mqtt.connect(url, { reconnectPeriod: 0, connectTimeout: 8000 });
        closers.push(() => c.end(true));
        c.on('error', () => {});
        c.on('message', (_, b) => {
          const m = parse(b.toString());
          if (m?.t === 'pong') up(g, x => c.publish(topic(code, 'h'), JSON.stringify(x)));      // TV really is there
          recv(g, m);
        });
        c.on('connect', () => c.subscribe(topic(code, pid), () => c.publish(topic(code, 'h'), JSON.stringify({ t: 'hi', pid, d: ID }))));
      }, (relayFirst ? 0 : 3000) + i * 1500);
      closers.push(() => clearTimeout(t));
    });
    retry = setTimeout(() => { if (g === gen && !send) { bad = 0; onDown(true); connect() } }, 18000);
  }
  const lost = () => { if (dead) return; if (viaPeer && !document.hidden && Date.now() - upAt < 45000) bad++; else if (!viaPeer) bad = 0; send = null; onDown(false); connect() };
  const beat = setInterval(() => {
    if (!send) return;
    if (Date.now() - last > 9000) return lost();
    sentAt = Date.now(); api.send({ t: 'ping', vn: api.vn, pz: api.pz });
  }, 2000);
  addEventListener('visibilitychange', () => {
    if (!dead) api.send({ t: 'hid', on: document.hidden });
    if (document.hidden || dead) return;
    const at = Date.now(); api.send({ t: 'ping', vn: api.vn, pz: api.pz });
    setTimeout(() => { if (last < at && !document.hidden) lost() }, 2000);
  });
  const api = {
    lat: 0, vn: 0, pz: false,
    send: m => { try { send?.({ ...m, pid, d: ID }) } catch {} },
    stop: () => { dead = true; gen++; clearInterval(beat); clearTimeout(retry); closers.forEach(f => { try { f() } catch {} }) }
  };
  addEventListener('pagehide', () => { if (!dead) api.send({ t: 'hid', on: true }) });
  connect();
  return api;
}
