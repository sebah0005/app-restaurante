/* Convierte la lista de sucesos en el estado del restaurante: pedidos, facturas, inventario.
   No guarda nada ni toca la pantalla: con los mismos sucesos siempre sale el mismo resultado. */
(() => {
  const { cent } = Comun;
  const leerReceta = t => Object.fromEntries((t || '').split(' ').filter(Boolean).map(x => { const [i, n] = x.split(':'); return [i, +n]; }));
  const sumar = (a, b, k = 1) => { for (const i in b) a[i] = (a[i] || 0) + b[i] * k; return a; };
  const texto = (x, n = 120) => String(x ?? '').slice(0, n);
  const entero = (x, a, b) => Math.min(b, Math.max(a, Math.floor(+x) || a));
  const porKilo = u => u === 'g' || u === 'ml';
  const dia = t => new Date(t).toDateString();

  function base(p) {
    const recetas = Object.fromEntries(p.menu.productos.map(x => [x.id, leerReceta(RECETAS[x.id])]));
    const usa = new Set(Object.values(recetas).flatMap(Object.keys));
    for (const lista of Object.values(p.menu.extras)) for (const [n] of lista) Object.keys(leerReceta(RECETAS_EXTRA[n])).forEach(i => usa.add(i));
    const insumos = {};
    for (const [id, [nombre, u, hay, min, costo]] of Object.entries(INSUMOS)) if (usa.has(id)) insumos[id] = { id, nombre, u, hay, min, ideal: hay, costo, movs: [] };
    return { proto: p, pedidos: [], porRef: new Map(), recetas, insumos, pausas: new Set(), abierto: true, facturas: 0, ajustes: { objetivo: 20, itbms: 0, razon: '', ruc: '', direccion: '' } };
  }

  const articulo = (e, id) => e.proto.menu.productos.find(p => p.id === id) || e.proto.menu.combos.find(c => c.id === id);
  const extrasDe = (e, a) => (a && !a.items && e.proto.menu.extras[a.cat]) || [];

  /* Insumos que gasta un artículo (o un combo) con sus extras */
  function gasto(e, id, extras = []) {
    const a = articulo(e, id), t = {};
    if (!a) return t;
    if (a.items) a.items.forEach(([i, n]) => sumar(t, gasto(e, i), n));
    else sumar(t, e.recetas[id] || {});
    extras.forEach(x => sumar(t, leerReceta(RECETAS_EXTRA[x])));
    return t;
  }
  const costoDe = (e, uso) => Object.entries(uso).reduce((s, [i, n]) => { const x = e.insumos[i]; return s + (x ? x.costo * n / (porKilo(x.u) ? 1000 : 1) : 0); }, 0) * 100;
  /* Cuántos se pueden hacer con lo que hay */
  const alcanza = (e, id) => { const g = Object.entries(gasto(e, id)).filter(([i, n]) => n > 0 && e.insumos[i]); return g.length ? Math.max(0, Math.min(...g.map(([i, n]) => Math.floor(e.insumos[i].hay / n + 1e-9)))) : Infinity; };
  const pausado = (e, id) => { const a = articulo(e, id); return e.pausas.has(id) || !!a?.items?.some(([i]) => e.pausas.has(i)); };
  const agotado = (e, id) => pausado(e, id) || alcanza(e, id) < 1;

  const mover = (e, i, dif, motivo, at, ref = '') => {
    const x = e.insumos[i]; if (!x) return;
    x.hay = Math.round((x.hay + dif) * 1000) / 1000;
    x.movs.push({ dif, motivo, at, ref, queda: x.hay });
  };

  /* El precio sale siempre del menú del restaurante, no de lo que mande el teléfono del cliente */
  function precios(e, d) {
    const lineas = [];
    for (const l of Array.isArray(d.lineas) ? d.lineas.slice(0, 60) : []) {
      const a = articulo(e, l?.id); if (!a) continue;
      const ex = extrasDe(e, a).filter(x => Array.isArray(l.extras) && l.extras.includes(x[0]));
      const n = entero(l.n, 1, 99), uni = cent(a.precio) + ex.reduce((s, x) => s + cent(x[1]), 0);
      lineas.push({ id: a.id, nombre: a.nombre, n, extras: ex.map(x => x[0]), nota: texto(l.nota), uni, total: uni * n, trae: a.items?.map(([i, c]) => [articulo(e, i).nombre, c * n]) });
    }
    for (const c of Array.isArray(d.cupones) ? d.cupones.slice(0, 10) : []) {
      const a = articulo(e, c?.id); if (a) lineas.push({ id: a.id, nombre: a.nombre, n: 1, extras: [], nota: `Gratis con cupón ${texto(c.codigo, 12)}`, uni: 0, total: 0 });
    }
    return lineas;
  }

  const H = {
    pedido(e, s) {
      if (e.porRef.has(s.ref)) return;
      const d = s.data || {}, lineas = precios(e, d); if (!lineas.length) return;
      const modo = ['recoger', 'domicilio', 'mesa', 'llevar'].includes(d.modo) ? d.modo : 'recoger';
      const comida = lineas.reduce((t, l) => t + l.total, 0), envio = modo === 'domicilio' ? cent(CONFIG.costoDomicilio) : 0;
      const uso = {}; lineas.forEach(l => sumar(uso, gasto(e, l.id, l.extras), l.n));
      const o = {
        ref: s.ref, cod: texto(d.cod, 6).toUpperCase(), estado: 'abierto', canal: ['app', 'whatsapp', 'local'].includes(d.canal) ? d.canal : 'app', modo,
        nombre: texto(d.nombre, 60), direccion: texto(d.direccion, 240), lineas, comida, envio, total: comida + envio, uso, costo: Math.round(costoDe(e, uso)),
        pedido: s.at, empezado: 0, finalizado: 0, cancelado: 0, pago: '', factura: 0, faltan: [],
      };
      for (const i in uso) { mover(e, i, -uso[i], 'venta', s.at, o.cod); if (e.insumos[i]?.hay < 0) o.faltan.push(i); }
      e.pedidos.push(o); e.porRef.set(s.ref, o);
    },
    estado(e, s) {
      const o = e.porRef.get(s.ref), a = s.data?.a; if (!o || o.estado === 'finalizado' || o.estado === 'cancelado') return;
      if (a === 'preparando' && o.estado === 'abierto') { o.estado = a; o.empezado = s.at; }
      if (a === 'finalizado') { o.estado = a; o.empezado ||= s.at; o.finalizado = s.at; o.qr = texto(s.data.qr, 40); facturar(e, o, s); }
      if (a === 'cancelado') {
        o.estado = a; o.cancelado = s.at; o.motivo = texto(s.data.motivo);
        if (s.data.devolver) for (const i in o.uso) mover(e, i, o.uso[i], 'cancelado', s.at, o.cod);
      }
    },
    pago(e, s) { const o = e.porRef.get(s.ref); if (o && o.estado !== 'cancelado') { o.pago = texto(s.data?.metodo, 20); o.pagado = s.at; facturar(e, o, s); } },
    stock(e, s) {
      const x = e.insumos[s.ref], n = +s.data?.n; if (!x || !Number.isFinite(n)) return;
      const m = s.data.m;
      if (m === 'conteo') mover(e, x.id, n - x.hay, m, s.at); else if (n > 0) mover(e, x.id, m === 'merma' ? -n : n, m === 'merma' ? m : 'compra', s.at);
    },
    insumo(e, s) {
      const d = s.data || {}, id = s.ref; if (!/^[a-z0-9]{1,30}$/.test(id)) return;
      if (!Object.hasOwn(e.insumos, id)) e.insumos[id] = { id, nombre: '', u: texto(d.u, 12) || 'unidades', hay: 0, min: 0, ideal: 0, costo: 0, movs: [] };
      const x = e.insumos[id];
      if (d.nombre) x.nombre = texto(d.nombre, 50);
      for (const k of ['min', 'ideal', 'costo']) if (Number.isFinite(d[k]) && d[k] >= 0) x[k] = d[k];
      if (Number.isFinite(d.hay)) mover(e, id, d.hay, 'inicio', s.at);
    },
    receta(e, s) { if (Object.hasOwn(e.recetas, s.ref)) e.recetas[s.ref] = Object.fromEntries(Object.entries(s.data?.r || {}).filter(([i, n]) => Object.hasOwn(e.insumos, i) && n > 0)); },
    pausa(e, s) { s.data?.si ? e.pausas.add(s.ref) : e.pausas.delete(s.ref); },
    abierto(e, s) { e.abierto = !!s.data?.si; },
    ajuste(e, s) { for (const k in e.ajustes) if (k in (s.data || {})) e.ajustes[k] = typeof e.ajustes[k] === 'number' ? Math.max(0, +s.data[k] || 0) : texto(s.data[k], 140); },
  };
  /* El número sale del orden de los sucesos: consecutivo y sin repetir, aunque haya varios aparatos */
  function facturar(e, o, s) {
    if (o.factura) return;
    o.factura = ++e.facturas; o.facturada = s.at; o.sinConfirmar = !s.seq;
    const { itbms, razon, ruc, direccion } = e.ajustes; o.fiscal = { itbms, razon, ruc, direccion };
  }

  function armar(sucesos) {
    let r = {}; const nuevo = () => { r = Object.fromEntries(PROTOS.map(p => [p.id, base(p)])); }; nuevo();
    for (const s of sucesos) {
      if (s.tipo === 'cero') nuevo();
      else if (Object.hasOwn(r, s.proto) && Object.hasOwn(H, s.tipo)) H[s.tipo](r[s.proto], s);
    }
    return r;
  }

  const minutos = (a, b) => Math.max(0, (b - a) / 60000);
  /* Estado de un insumo: falta (no queda o se vendió de más), poco (bajo el mínimo) o bien */
  const nivel = x => (x.hay <= 0 ? 'falta' : x.hay < x.min ? 'poco' : 'bien');
  const porComprar = e => Object.values(e.insumos).filter(x => nivel(x) !== 'bien').map(x => ({ ...x, comprar: Math.ceil(Math.max(x.ideal, x.min) - x.hay), pago: (Math.max(x.ideal, x.min) - x.hay) * x.costo / (porKilo(x.u) ? 1000 : 1) * 100 }));
  const publico = r => Object.fromEntries(Object.entries(r).map(([id, e]) => [id, { abierto: e.abierto, agotados: [...e.proto.menu.productos, ...e.proto.menu.combos].filter(p => agotado(e, p.id)).map(p => p.id) }]));

  window.Cocina = { armar, articulo, extrasDe, gasto, costoDe, alcanza, pausado, agotado, minutos, nivel, porComprar, publico, porKilo, dia, precios };
})();
