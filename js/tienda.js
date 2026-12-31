/* Datos guardados en este teléfono: cuentas, carrito, puntos, pedidos y cupones. */
(() => {
  const CLAVE = 'demo-restaurante-1';
  const { azar, cent, crearCodigo, leerCodigo } = Comun;
  const base = () => ({ cuentas: {}, sesion: null, proto: 'casa', carritos: {}, usados: [], ajustes: {}, porProto: {}, entrega: { modo: 'recoger', direccion: '', nombre: '' } });
  /* Cada prototipo tiene su carrito; d.carrito es siempre el del prototipo abierto */
  const listo = x => Object.defineProperty(x, 'carrito', { get: () => (x.carritos[x.proto] ??= []), set: v => { x.carritos[x.proto] = v; } });
  let d;
  function cargar() {
    let x = base();
    try {
      const { carrito, ...g } = JSON.parse(localStorage.getItem(CLAVE) || '{}');
      x = { ...base(), ...g };
      if (carrito) x.carritos.casa = carrito; // datos guardados antes de tener prototipos
      for (const k of ['nombre', 'tema']) if (k in x.ajustes) { (x.porProto.casa ??= {})[k] = x.ajustes[k]; delete x.ajustes[k]; }
    } catch { /* sin almacenamiento: funciona en memoria */ }
    d = listo(x);
  }
  cargar();
  /* Si la app está abierta en otra pestaña, toma lo que se guardó allá sin cambiar de versión aquí */
  addEventListener('storage', e => { if (e.key === CLAVE) { const p = d.proto; cargar(); d.proto = p; if (d.sesion && !cuenta()) entrar(d.sesion); } });
  const pedido = new URLSearchParams(location.search).get('p'); // enlace directo a un prototipo: ?p=cafe
  if (PROTOS.some(p => p.id === pedido)) { d.proto = pedido; history.replaceState(null, '', location.pathname + location.hash); }

  const proto = () => PROTOS.find(p => p.id === d.proto) || PROTOS[0];
  d.proto = proto().id; window.MENU = proto().menu;

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* igual */ } };
  let publico = {}; // lo que avisa el panel de cada restaurante: { abierto, agotados, nombre, tema }
  const aviso = (p = proto()) => publico[p.id] || {};
  const cfg = (p = proto()) => { const { nombre = p.nombre, tema = p.tema } = aviso(p); return { ...CONFIG, nombre, tema, premios: p.premios, ...d.ajustes, ...d.porProto[p.id] }; };
  const agotado = id => (aviso().agotados || []).includes(id);
  const llave = () => (d.proto === 'casa' ? d.sesion : `${d.proto}/${d.sesion}`); // puntos aparte en cada restaurante
  const cuenta = () => (d.sesion && Object.hasOwn(d.cuentas, llave()) ? d.cuentas[llave()] : null);

  /* --- Cuenta --- */
  function entrar(correo) {
    correo = correo.trim().toLowerCase();
    d.sesion = correo;
    const nueva = !Object.hasOwn(d.cuentas, llave());
    if (nueva) {
      const c = d.cuentas[llave()] = { correo, puntos: 0, historial: [], pedidos: [], cupones: [], favoritos: [] };
      const b = cfg().puntosBienvenida;
      if (b > 0) mover(c, b, 'Regalo de bienvenida');
    }
    guardar();
    return nueva;
  }
  function usar(id) {
    d.proto = id; d.proto = proto().id; window.MENU = proto().menu; limpiar();
    if (d.sesion) entrar(d.sesion);
    guardar();
  }
  const salir = () => { d.sesion = null; d.carritos = {}; guardar(); };
  const mover = (c, pts, detalle, monto = 0) => {
    c.puntos += pts;
    c.historial.unshift({ pts, detalle, monto, fecha: Date.now() });
  };
  function favorito(id) {
    const f = cuenta().favoritos, i = f.indexOf(id);
    i < 0 ? f.push(id) : f.splice(i, 1);
    guardar(); return i < 0;
  }

  /* --- Carrito (montos en centavos) --- */
  const articulo = id => MENU.productos.find(p => p.id === id) || MENU.combos.find(c => c.id === id);
  const extrasDe = p => (p && !p.items && MENU.extras[p.cat]) || [];
  const precioLinea = l => {
    const p = articulo(l.id);
    return (cent(p.precio) + l.extras.reduce((s, e) => s + cent(extrasDe(p).find(x => x[0] === e)?.[1] || 0), 0)) * l.n;
  };
  const limpiar = () => { d.carrito = d.carrito.filter(l => articulo(l.id)); };
  limpiar();
  if (d.sesion && !cuenta()) entrar(d.sesion);
  function agregar(id, n = 1, extras = [], nota = '') {
    const k = [id, ...[...extras].sort(), nota.trim()].join('|');
    const l = d.carrito.find(x => x.k === k);
    l ? l.n += n : d.carrito.push({ k, id, n, extras, nota: nota.trim() });
    guardar();
  }
  function cantidad(k, dif) {
    const l = d.carrito.find(x => x.k === k);
    if (!l) return;
    l.n += dif;
    if (l.n < 1) d.carrito = d.carrito.filter(x => x !== l);
    guardar();
  }
  const subtotal = () => d.carrito.reduce((s, l) => s + precioLinea(l), 0);
  const envio = () => (d.entrega.modo === 'domicilio' ? cent(cfg().costoDomicilio) : 0);
  const unidades = () => d.carrito.reduce((s, l) => s + l.n, 0);

  /* --- Puntos ---
     El envío no suma puntos: cuenta solo lo que se compra en comida. */
  const puntosPor = c => (c >= cent(cfg().compraMinima) ? Math.floor((c * cfg().puntosPorDolar) / 100) : 0);

  function reclamar(texto) {
    const c = cuenta(), q = leerCodigo(texto);
    if (!q) return { error: 'Este código no es de una compra en ' + cfg().nombre + '. Pide en caja que te lo muestren otra vez.' };
    const ped = q.pedido && c.pedidos.find(p => p.codigo === q.pedido);
    if (d.usados.includes(q.codigo) || (ped && ped.listo)) return { error: 'Los puntos de esta compra ya se sumaron.' };
    const pts = puntosPor(q.centavos);
    if (!pts) return { error: `Esta compra fue de ${dinero(q.centavos)}. Los puntos se suman en compras desde ${dinero(cent(cfg().compraMinima)).replace('.00', '')}.` };
    d.usados.push(q.codigo);
    if (ped) ped.listo = true;
    mover(c, pts, q.pedido ? `Pedido ${q.pedido} por WhatsApp` : 'Compra en el local', q.centavos);
    guardar();
    return { pts, centavos: q.centavos, pedido: q.pedido };
  }

  /* --- Pedido por WhatsApp --- */
  const cuponesActivos = () => cuenta().cupones.filter(x => !x.usado);
  function textoPedido(codigo, cupones) {
    const e = d.entrega, L = [`*Pedido ${codigo}* - ${cfg().nombre}`, ''];
    for (const l of d.carrito) {
      L.push(`${l.n} x ${articulo(l.id).nombre} - ${dinero(precioLinea(l))}`);
      if (l.extras.length) L.push(`   Con: ${l.extras.join(', ')}`);
      if (l.nota) L.push(`   Nota: ${l.nota}`);
    }
    for (const c of cupones) L.push(`1 x ${articulo(c.producto).nombre} - gratis con cupón ${c.codigo}`);
    L.push('');
    if (envio()) L.push(`Envío: ${dinero(envio())}`);
    L.push(`*Total: ${dinero(subtotal() + envio())}*`, e.modo === 'domicilio' ? `A domicilio: ${e.direccion}` : 'Paso a recogerlo');
    if (e.nombre) L.push(`A nombre de: ${e.nombre}`);
    return L.join('\n');
  }
  const enlace = texto => `https://wa.me/${String(cfg().whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`;
  /* Lo que recibe el panel. El precio no se manda: lo calcula el restaurante con su menú */
  const datosPedido = (cod, cupones, canal) => ({
    cod, canal, modo: d.entrega.modo, nombre: d.entrega.nombre.trim(), direccion: d.entrega.modo === 'domicilio' ? d.entrega.direccion.trim() : '',
    lineas: d.carrito.map(({ id, n, extras, nota }) => ({ id, n, extras, nota })), cupones: cupones.map(c => ({ id: c.producto, codigo: c.codigo })),
  });
  function crearPedido(codigo, cupones, ref, canal, pendiente) {
    const p = {
      ref, canal, estado: 'abierto', modo: d.entrega.modo, cupones: cupones.map(c => c.codigo), pendiente, codigo, fecha: Date.now(), centavos: subtotal(), total: subtotal() + envio(), pts: puntosPor(subtotal()), listo: false,
      resumen: d.carrito.map(l => `${l.n} ${articulo(l.id).nombre}`).join(', '), texto: textoPedido(codigo, cupones),
    };
    cuenta().pedidos.unshift(p);
    cupones.forEach(c => { c.usado = true; });
    d.carrito = []; guardar();
    return p;
  }

  /* --- Seguimiento: lo que el restaurante va marcando en su panel --- */
  const enCurso = () => (cuenta()?.pedidos || []).filter(p => p.ref && (p.estado === 'abierto' || p.estado === 'preparando') && Date.now() - p.fecha < 864e5);
  function seguimiento(r) {
    const cambios = [], antes = JSON.stringify(publico), c = cuenta();
    publico = r.publico || {};
    for (const s of r.sucesos || []) {
      const p = c?.pedidos.find(x => x.ref === s.ref), a = s.data?.a;
      if (!p || p.estado === a || p.estado === 'finalizado' || p.estado === 'cancelado' || !['preparando', 'finalizado', 'cancelado'].includes(a)) continue;
      p.estado = a; p[a] = s.at; delete p.pendiente;
      if (a === 'finalizado' && p.pts && !p.listo) { p.listo = true; p.sumados = true; mover(c, p.pts, `Pedido ${p.codigo}`, p.centavos); }
      if (a === 'cancelado') { p.motivo = s.data.motivo || ''; c.cupones.forEach(x => { if (p.cupones?.includes(x.codigo)) x.usado = false; }); }
      cambios.push(p);
    }
    if (cambios.length) guardar();
    return { cambios, publico: antes !== JSON.stringify(publico) };
  }

  /* --- Premios --- */
  function canjear(producto) {
    const c = cuenta(), pr = cfg().premios.find(x => x.producto === producto);
    if (!pr || c.puntos < pr.puntos) return null;
    mover(c, -pr.puntos, `Canje: ${articulo(producto).nombre}`);
    const cup = { codigo: azar(6), producto, fecha: Date.now(), usado: false };
    c.cupones.unshift(cup); guardar();
    return cup;
  }

  window.T = {
    get d() { return d; }, guardar, azar, cent, cfg, cuenta, entrar, salir, favorito, articulo, extrasDe, precioLinea, agregar, cantidad,
    subtotal, envio, unidades, puntosPor, crearCodigo, leerCodigo, reclamar, cuponesActivos, textoPedido, enlace, crearPedido, canjear,
    proto, usar, agotado, abierto: () => aviso().abierto !== false, datosPedido, enCurso, seguimiento,
    ajustar(x) { for (const k in x) (k === 'nombre' || k === 'tema' ? (d.porProto[d.proto] ??= {}) : d.ajustes)[k] = x[k]; guardar(); },
    reiniciar() { d = listo(base()); window.MENU = proto().menu; guardar(); },
  };
})();
