/* Datos guardados en este teléfono: cuentas, carrito, puntos, pedidos y cupones. */
(() => {
  const CLAVE = 'demo-restaurante-1';
  const LETRAS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const base = () => ({ cuentas: {}, sesion: null, proto: 'casa', carritos: {}, usados: [], ajustes: {}, porProto: {}, entrega: { modo: 'recoger', direccion: '', nombre: '' } });
  /* Cada prototipo tiene su carrito; d.carrito es siempre el del prototipo abierto */
  const listo = x => Object.defineProperty(x, 'carrito', { get: () => (x.carritos[x.proto] ??= []), set: v => { x.carritos[x.proto] = v; } });
  let d = base();
  try {
    const { carrito, ...g } = JSON.parse(localStorage.getItem(CLAVE) || '{}');
    d = { ...base(), ...g };
    if (carrito) d.carritos.casa = carrito; // datos guardados antes de tener prototipos
    for (const k of ['nombre', 'tema']) if (k in d.ajustes) { (d.porProto.casa ??= {})[k] = d.ajustes[k]; delete d.ajustes[k]; }
  } catch { /* sin almacenamiento: funciona en memoria */ }
  listo(d);
  const pedido = new URLSearchParams(location.search).get('p'); // enlace directo a un prototipo: ?p=cafe
  if (PROTOS.some(p => p.id === pedido)) { d.proto = pedido; history.replaceState(null, '', location.pathname + location.hash); }

  const proto = () => PROTOS.find(p => p.id === d.proto) || PROTOS[0];
  d.proto = proto().id; window.MENU = proto().menu;

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* igual */ } };
  const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => LETRAS[x % 32]).join('');
  const cent = n => Math.round(n * 100);

  const cfg = (p = proto()) => ({ ...CONFIG, nombre: p.nombre, tema: p.tema, premios: p.premios, ...d.ajustes, ...d.porProto[p.id] });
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

  /* Código del QR:  ID-MONTO-PEDIDO-CONTROL
     El control rechaza códigos inventados o mal escritos. En una versión real
     esto lo valida un servidor; aquí basta para la demostración. */
  function control(t) {
    let h = 2166136261;
    for (const ch of 'mesa' + t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    return LETRAS[h % 32] + LETRAS[(h >>> 7) % 32] + LETRAS[(h >>> 14) % 32];
  }
  function crearCodigo(centavos, pedido = '') {
    const t = [azar(5), centavos.toString(36).toUpperCase(), pedido || '0'].join('-');
    return `${t}-${control(t)}`;
  }
  function leerCodigo(texto) {
    const m = String(texto).toUpperCase().replace(/\s/g, '').match(/([2-9A-Z]{5})-([0-9A-Z]{1,6})-(0|[2-9A-Z]{4})-([2-9A-Z]{3})$/);
    if (!m) return null;
    const t = `${m[1]}-${m[2]}-${m[3]}`;
    if (control(t) !== m[4]) return null;
    return { codigo: `${t}-${m[4]}`, centavos: parseInt(m[2], 36), pedido: m[3] === '0' ? '' : m[3] };
  }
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
  function crearPedido(codigo, cupones) {
    const p = {
      codigo, fecha: Date.now(), centavos: subtotal(), total: subtotal() + envio(), pts: puntosPor(subtotal()), listo: false,
      resumen: d.carrito.map(l => `${l.n} ${articulo(l.id).nombre}`).join(', '), texto: textoPedido(codigo, cupones),
    };
    cuenta().pedidos.unshift(p);
    cupones.forEach(c => { c.usado = true; });
    d.carrito = []; guardar();
    return p;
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

  window.dinero = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  window.T = {
    get d() { return d; }, guardar, azar, cent, cfg, cuenta, entrar, salir, favorito, articulo, extrasDe, precioLinea, agregar, cantidad,
    subtotal, envio, unidades, puntosPor, crearCodigo, leerCodigo, reclamar, cuponesActivos, textoPedido, enlace, crearPedido, canjear,
    proto, usar,
    ajustar(x) { for (const k in x) (k === 'nombre' || k === 'tema' ? (d.porProto[d.proto] ??= {}) : d.ajustes)[k] = x[k]; guardar(); },
    reiniciar() { d = listo(base()); window.MENU = proto().menu; guardar(); },
  };
})();
