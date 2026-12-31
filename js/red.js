/* Conexión entre la app de pedidos y el panel del restaurante.

   Todo lo que pasa en el restaurante se guarda como una lista de sucesos en orden:
     { id, seq, at, proto, tipo, ref, data }
   El panel arma los pedidos, las facturas y el inventario leyendo esa lista (cocina.js),
   así todos los aparatos llegan al mismo resultado.

   Hay dos formas de compartirla:
   - Mismo navegador: la app y el panel la leen de localStorage. No requiere nada.
   - Varios aparatos: se guarda en Supabase (CONFIG.nube + nube.sql). Cada restaurante
     tiene un código de local para sus clientes y una clave que solo tiene el panel. */
(() => {
  const leer = (k, x) => { try { return JSON.parse(localStorage.getItem(k)) ?? x; } catch { return x; } };
  const poner = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const K = { ev: 'demo-panel-sucesos', pub: 'demo-panel-publico', panel: 'demo-panel-local', app: 'demo-app-local' };
  const nube = CONFIG.nube?.url && CONFIG.nube?.clave ? CONFIG.nube : null;
  const oyentes = new Set(), avisar = () => oyentes.forEach(f => f());
  const id = () => Comun.azar(24);

  async function rpc(fn, args) {
    const r = await fetch(`${nube.url.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
      method: 'POST', headers: { apikey: nube.clave, 'Content-Type': 'application/json' }, body: JSON.stringify(args), signal: AbortSignal.timeout(12000),
    });
    const t = await r.text();
    if (!r.ok) { let m = ''; try { m = JSON.parse(t).message; } catch { /* sin detalle */ } throw Object.assign(Error(m || `Error ${r.status}`), { rechazo: r.status >= 400 && r.status < 500 && r.status !== 429 }); }
    return t ? JSON.parse(t) : null;
  }

  /* --- Enlaces: ?local=CODIGO une la app; #unir=CODIGO.CLAVE une otro panel --- */
  const q = new URLSearchParams(location.search), local = q.get('local');
  if (nube && /^[0-9a-f]{12}$/.test(local || '')) {
    poner(K.app, { local });
    q.delete('local'); history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '') + location.hash);
  }
  const unir = location.hash.match(/^#unir=([0-9a-f]{12})\.([0-9A-Z]{24})$/);
  if (nube && unir) { poner(K.panel, { local: unir[1], clave: unir[2] }); history.replaceState(null, '', location.pathname + '#pedidos'); }

  let con = nube ? leer(K.panel, null) : null; // {local, clave} del panel
  const clave = () => (con ? `${K.ev}-${con.local}` : K.ev);

  /* --- Panel --- */
  let sucesos = leer(clave(), []), cola = con ? leer(clave() + '-cola', []) : [];
  let desfase = 0, linea = true, ocupado = false, otra = false;
  const ahora = () => Date.now() + desfase;
  const guardar = () => { const ok = poner(clave(), sucesos); if (con) poner(clave() + '-cola', cola); Panel.lleno = !ok; };

  function enviar(proto, tipo, ref, data = {}, suId = id()) {
    const e = { id: suId, proto, tipo, ref, data, at: ahora() };
    if (con) { cola.push(e); guardar(); sincronizar(); }
    else {
      sucesos = leer(K.ev, []); // otra pestaña pudo escribir
      if (!sucesos.some(x => x.id === e.id)) sucesos.push({ ...e, seq: (sucesos.at(-1)?.seq || 0) + 1 });
      guardar();
    }
    avisar();
    return e;
  }

  async function sincronizar() {
    if (!con) return;
    if (ocupado) { otra = true; return; }
    ocupado = true;
    let cambio = false, mas = true;
    try {
      while (cola.length) {
        const lote = cola.slice(0, 50);
        await rpc('rest_enviar', { p_local: con.local, p_clave: con.clave, p_sucesos: lote.map(({ at, ...e }) => ({ ...e, hace: Math.max(0, Math.round(ahora() - at)) })) });
        // se leen de vuelta con su número antes de sacarlos de la cola
        await bajar(); cola = cola.slice(lote.length); cambio = true; guardar();
      }
      while (mas) { const n = await bajar(); if (n) cambio = true; mas = n >= 500; }
      if (!linea) cambio = true;
      linea = true; Panel.error = '';
    } catch (e) {
      if (linea || Panel.error !== e.message) cambio = true;
      linea = false; Panel.error = e.rechazo ? e.message : '';
    }
    ocupado = false;
    if (cambio) { guardar(); avisar(); }
    if (otra) { otra = false; sincronizar(); }
  }
  async function bajar() {
    const r = await rpc('rest_leer', { p_local: con.local, p_clave: con.clave, p_desde: sucesos.at(-1)?.seq || 0 });
    desfase = r.ahora - Date.now();
    const hay = new Set(sucesos.map(x => x.id)), nuevos = r.sucesos.filter(x => !hay.has(x.id));
    sucesos.push(...nuevos);
    return r.sucesos.length;
  }

  let ultimoPub = '';
  async function publicar(x) { // lo que ve el cliente: agotados, si está abierto, nombre y color
    const t = JSON.stringify(x); if (t === ultimoPub) return;
    ultimoPub = t;
    if (!con) return void poner(K.pub, x);
    try { await rpc('rest_publicar', { p_local: con.local, p_clave: con.clave, p_publico: x }); } catch { ultimoPub = ''; }
  }

  /* Crea el local en la nube y sube lo que ya había en este navegador */
  async function activar() {
    const c = Comun.azar(24), l = await rpc('rest_crear', { p_clave: c });
    const previos = sucesos.map(({ seq, ...e }) => e);
    con = { local: l, clave: c }; poner(K.panel, con);
    sucesos = []; cola = previos; ultimoPub = ''; guardar(); await sincronizar(); avisar();
  }

  const Panel = {
    error: '', lleno: false, enviar, sincronizar, publicar, activar, ahora,
    get sucesos() { return [...sucesos, ...cola.filter(c => !sucesos.some(s => s.id === c.id))]; },
    get modo() { return con ? 'nube' : 'navegador'; }, get linea() { return linea; }, get porEnviar() { return cola.length; },
    puedeNube: !!nube,
    enlaceApp: p => con && new URL(`./?local=${con.local}${p ? '&p=' + p : ''}`, location.href).href,
    enlacePanel: () => con && new URL(`panel.html#unir=${con.local}.${con.clave}`, location.href).href,
    /* Borra lo guardado. En la nube queda un suceso "cero" que todos los paneles obedecen */
    vaciar() { if (con) enviar('*', 'cero', ''); else { sucesos = []; guardar(); avisar(); } },
    iniciar() { sincronizar(); setInterval(sincronizar, 2500); addEventListener('online', sincronizar); document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); }); },
  };

  /* --- App del cliente --- */
  const deApp = () => (nube ? leer(K.app, null) || leer(K.panel, null) : null)?.local;
  const App = {
    /* 'nube' = llega a cualquier aparato; 'navegador' = solo al panel abierto en este */
    get modo() { return deApp() ? 'nube' : 'navegador'; },
    async pedir(proto, ref, data) {
      const l = deApp(), e = { id: ref, proto, tipo: 'pedido', ref, data };
      if (l) return void await rpc('rest_pedir', { p_local: l, p_suceso: e });
      const s = leer(K.ev, []);
      if (!s.some(x => x.id === ref)) s.push({ ...e, at: Date.now(), seq: (s.at(-1)?.seq || 0) + 1 });
      if (!poner(K.ev, s)) throw Error('Este navegador no tiene espacio para guardar el pedido.');
    },
    async seguir(refs) { // → { publico, sucesos } de esos pedidos
      const l = deApp();
      if (l) return rpc('rest_seguir', { p_local: l, p_refs: refs });
      return { publico: leer(K.pub, {}), sucesos: leer(K.ev, []).filter(x => x.tipo === 'estado' && refs.includes(x.ref)) };
    },
  };

  addEventListener('storage', e => { if (e.key === K.ev && !con) { sucesos = leer(K.ev, []); avisar(); } else if (e.key === K.pub) avisar(); });
  window.Red = { Panel, App, alCambiar: f => oyentes.add(f) };
})();
