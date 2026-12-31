/* Panel interno del restaurante: pedidos, venta, inventario, recetas, facturas y ajustes. */
(() => {
  const { esc, cent, azar } = Comun, P = Red.Panel, C = Cocina;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const zona = $('.zona'), cajon = $('#cajon');
  const guardado = (() => { try { return JSON.parse(localStorage.getItem('demo-panel-ui')) || {}; } catch { return {}; } })();
  const ui = {
    proto: 'casa', sonido: true, lado: innerWidth >= 1400, ...guardado,
    col: 'abierto', inv: 'comprar', q: '', cat: '', rango: 'hoy', venta: { modo: 'mesa', nombre: '', lineas: [], cat: '', q: '' }, armando: null,
  };
  const pedida = new URLSearchParams(location.search).get('p');
  if (PROTOS.some(p => p.id === pedida)) ui.proto = pedida;
  if (!PROTOS.some(p => p.id === ui.proto)) ui.proto = 'casa';
  const recordar = () => { try { localStorage.setItem('demo-panel-ui', JSON.stringify({ proto: ui.proto, sonido: ui.sonido, lado: ui.lado })); } catch { /* igual */ } };

  /* Nombre y color que se hayan puesto en "Personalizar la demo" de este navegador */
  const deLaApp = () => { try { return JSON.parse(localStorage.getItem('demo-restaurante-1')) || {}; } catch { return {}; } };
  const marca = p => { const d = deLaApp(), x = d.porProto?.[p.id] || {}; return { nombre: x.nombre || p.nombre, tema: x.tema || p.tema, propio: x }; };

  let R = C.armar(P.sucesos);
  const E = () => R[ui.proto];
  const enviar = (tipo, ref, data) => P.enviar(ui.proto, tipo, ref, data);

  /* ---------- Formatos ---------- */
  const img = id => `<img src="img/${id}.webp" alt="" loading="lazy">`;
  const uno = { porciones: 'porción', unidades: 'unidad', lonjas: 'lonja', tiras: 'tira', bolas: 'bola', bolsitas: 'bolsita', rebanadas: 'rebanada' };
  const num = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const cant = (n, u) => (C.porKilo(u) ? (Math.abs(n) >= 1000 ? `${num(n / 1000)} ${u === 'g' ? 'kg' : 'L'}` : `${num(n)} ${u}`) : `${num(n)} ${Math.abs(n) === 1 ? uno[u] || u : u}`);
  const leerNum = t => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
  const mins = m => (m < 59.5 ? `${Math.max(1, Math.round(m))} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);
  const hora = t => new Date(t).toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit' });
  const fecha = t => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
  const nFactura = o => (o.sinConfirmar ? 'Sin número todavía' : String(o.factura).padStart(6, '0'));
  const MODO = { recoger: 'Pasa a recoger', domicilio: 'A domicilio', mesa: 'En mesa', llevar: 'Para llevar' };
  const CANAL = { app: 'App', whatsapp: 'WhatsApp', local: 'Local' };
  const quien = o => (o.modo === 'mesa' ? (o.nombre ? `Mesa ${o.nombre}` : 'Mesa') : o.nombre || 'Sin nombre');
  const PAGOS = ['Efectivo', 'Tarjeta', 'Yappy', 'Transferencia'];
  const hoy = o => C.dia(o.finalizado || o.pedido) === C.dia(P.ahora());
  const vacio = (t, p, b = '') => `<div class="nada"><strong>${t}</strong><p>${p}</p>${b}</div>`;
  const seg = (a, ops, val) => `<div class="segmento">${ops.map(([k, t]) => `<button type="button" data-a="${a}" data-v="${k}" aria-pressed="${k === val}">${t}</button>`).join('')}</div>`;
  const sinTilde = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* ---------- Marco ---------- */
  const SECC = [['pedidos', 'Pedidos', 'pedidos'], ['vender', 'Vender', 'mas'], ['inventario', 'Inventario', 'inventario'], ['recetas', 'Recetas', 'receta'], ['facturas', 'Facturas', 'factura'], ['ajustes', 'Ajustes', 'ajustes']];
  const seccion = () => { const h = location.hash.slice(1); return V[h] ? h : 'pedidos'; };
  const abiertos = e => e.pedidos.filter(o => o.estado === 'abierto').length;
  function pintarMarco() {
    const m = marca(E().proto); document.documentElement.dataset.tema = m.tema;
    const n = abiertos(E()), faltan = C.porComprar(E()).length;
    document.title = `${n ? `(${n}) ` : ''}${m.nombre} - Panel`;
    const red = P.modo === 'navegador' ? '' : P.linea ? '<span class="red ok">Conectado</span>' : `<span class="red mal">${icono('alerta')}${P.error ? esc(P.error) : `Sin internet${P.porEnviar ? `, ${P.porEnviar} por enviar` : ''}`}</span>`;
    $('.barra-alta').innerHTML = `<div class="locales" role="group" aria-label="Restaurante">${PROTOS.map(p => { const x = marca(p), k = p.id === ui.proto ? 0 : abiertos(R[p.id]); return `<button data-a="local" data-v="${p.id}" data-tema="${x.tema}" aria-pressed="${p.id === ui.proto}"><i></i>${esc(x.nombre)}${k ? `<b aria-label="${k} pedidos nuevos">${k}</b>` : ''}</button>`; }).join('')}</div>
      <div class="herr">${red}
        <button class="interruptor" role="switch" data-a="abierto" aria-checked="${E().abierto}"><i></i><span>${E().abierto ? 'Recibiendo pedidos' : 'Cerrado'}</span></button>
        <button class="cuadro" data-a="sonido" aria-pressed="${ui.sonido}" aria-label="Sonido al llegar un pedido" title="Sonido al llegar un pedido">${icono(ui.sonido ? 'sonido' : 'mudo')}</button>
        <button class="cuadro solo-ancho" data-a="lado" aria-pressed="${ui.lado}" aria-label="Ver la app del cliente al lado" title="Ver la app del cliente al lado">${icono('telefono')}</button></div>`;
    $('.menu').innerHTML = SECC.map(([k, t, i]) => { const c = k === 'pedidos' ? n : k === 'inventario' ? faltan : 0; return `<a href="#${k}" ${seccion() === k ? 'aria-current="page"' : ''}>${icono(i)}<span>${t}</span>${c ? `<b class="${k === 'inventario' ? 'ambar' : ''}">${c}</b>` : ''}</a>`; }).join('');
    const lado = $('.lado'), si = ui.lado && innerWidth >= 1100;
    $('.marco').classList.toggle('con-lado', si); lado.hidden = !si;
    if (si && lado.dataset.p !== ui.proto) { lado.dataset.p = ui.proto; lado.innerHTML = `<p>La app, como la ve el cliente</p><iframe title="App de pedidos del cliente" src="./?p=${ui.proto}"></iframe>`; }
    if (!si && lado.innerHTML) { lado.innerHTML = ''; delete lado.dataset.p; }
  }

  /* ---------- Pedidos ---------- */
  const V = {};
  const platos = (o, ver = 99) => `<ul class="platos">${o.lineas.slice(0, ver).map(l => `<li><b class="num">${l.n}</b><div>${esc(l.nombre)}${l.trae ? `<small>${l.trae.map(([n, c]) => `${c} ${esc(n)}`).join(', ')}</small>` : ''}${l.extras.map(x => `<small>+ ${esc(x)}</small>`).join('')}${l.nota ? `<small class="nota-cocina">${esc(l.nota)}</small>` : ''}</div></li>`).join('')}${o.lineas.length > ver ? `<li><b></b><div><small>y ${o.lineas.length - ver} más</small></div></li>` : ''}</ul>`;
  const reloj = o => `<time class="reloj num" data-desde="${o.pedido}">${icono('reloj')}<span></span></time>`;
  const cobrado = o => (o.pago ? `<span class="chapa ok">Pagado, ${esc(o.pago.toLowerCase())}</span>` : '<span class="chapa ambar">Por cobrar</span>');
  function ticket(o) {
    const fin = o.estado === 'finalizado', can = o.estado === 'cancelado';
    return `<article class="ticket ${o.estado}" data-ref="${o.ref}">
      <header><button class="abre" data-a="ver" data-ref="${o.ref}" aria-label="Ver el pedido ${o.cod}"><strong>${o.cod}</strong><span>${esc(quien(o))}</span></button>
        ${fin ? `<span class="hecho num">${icono('listo')}${mins(C.minutos(o.pedido, o.finalizado))}</span>` : can ? '<span class="chapa">Cancelado</span>' : reloj(o)}</header>
      <p class="via">${CANAL[o.canal]}, ${o.modo === 'mesa' ? 'en mesa' : MODO[o.modo].toLowerCase()}. ${hora(o.pedido)}</p>
      ${platos(o, fin || can ? 3 : 99)}
      ${o.faltan.length && !fin && !can ? `<p class="falta">${icono('alerta')}Sin existencia suficiente: ${o.faltan.map(i => esc(E().insumos[i].nombre)).join(', ')}</p>` : ''}
      <footer><div><b class="num">${dinero(o.total)}</b>${fin ? `<small class="num">Insumos ${dinero(o.costo)}</small>` : ''}</div>
        ${o.estado === 'abierto' ? `<button class="boton" data-a="empezar" data-ref="${o.ref}">Empezar</button>` : o.estado === 'preparando' ? `<button class="boton fin" data-a="finalizar" data-ref="${o.ref}">Finalizar</button>`
          : fin ? `<button class="boton ${o.pago ? 'tinte' : ''}" data-a="${o.pago ? 'factura' : 'cobrar'}" data-ref="${o.ref}">${o.pago ? 'Factura' : 'Cobrar'}</button>` : ''}</footer></article>`;
  }
  V.pedidos = () => {
    const e = E(), t = e.pedidos, prep = t.filter(o => o.estado === 'preparando'), ab = t.filter(o => o.estado === 'abierto');
    const fin = t.filter(o => (o.estado === 'finalizado' || o.estado === 'cancelado') && hoy({ finalizado: o.finalizado || o.cancelado })).sort((a, b) => (b.finalizado || b.cancelado) - (a.finalizado || a.cancelado));
    const cols = [
      ['abierto', 'Abiertos', ab, vacio('Sin pedidos nuevos', 'Aquí aparece solo cada pedido que un cliente hace en la app.', `<button class="boton tinte" data-a="simular">Crear un pedido de prueba</button>`)],
      ['preparando', 'En preparación', prep, vacio('Nada en cocina', 'Toca Empezar en un pedido y pasa a esta columna.')],
      ['finalizado', 'Terminados hoy', fin, vacio('Todavía no hay terminados', 'Al finalizar un pedido verás en cuántos minutos se hizo y cuánto costó.')],
    ];
    return `<div class="cabeza"><h1>Pedidos</h1>${t.length ? '<button class="boton tinte" data-a="simular">Pedido de prueba</button>' : ''}</div>
      <div class="segmento solo-movil">${cols.map(([k, n, l]) => `<button data-a="col" data-v="${k}" aria-pressed="${ui.col === k}">${n.replace(' hoy', '').replace('En preparación', 'En cocina')} <span class="num">${l.length}</span></button>`).join('')}</div>
      <div class="tablero">${cols.map(([k, n, l, v]) => `<section class="col ${ui.col === k ? 'activa' : ''}" aria-label="${n}"><h2>${n}<span class="num">${l.length}</span></h2><div class="tickets">${l.length ? l.slice(0, 40).map(ticket).join('') : v}</div></section>`).join('')}</div>`;
  };

  /* ---------- Vender (mesa o para llevar) ---------- */
  const lineasVenta = () => C.precios(E(), { lineas: ui.venta.lineas });
  V.vender = () => {
    const e = E(), v = ui.venta, m = e.proto.menu, q = sinTilde(v.q.trim());
    const cats = [{ id: 'combos', nombre: 'Combos' }, ...m.categorias]; if (!cats.some(c => c.id === v.cat)) v.cat = m.categorias[0].id;
    const lista = q ? [...m.productos, ...m.combos].filter(p => sinTilde(p.nombre).includes(q)) : v.cat === 'combos' ? m.combos : m.productos.filter(p => p.cat === v.cat);
    const ls = lineasVenta(), tot = ls.reduce((s, l) => s + l.total, 0);
    return `<div class="venta"><div><div class="cabeza"><h1>Vender</h1><label class="buscar">${icono('buscar')}<input id="v-q" type="search" placeholder="Buscar un plato" aria-label="Buscar un plato" value="${esc(v.q)}" autocomplete="off"></label></div>
      <div class="pestanas" role="group" aria-label="Categorías">${cats.map(c => `<button data-a="v-cat" data-v="${c.id}" aria-pressed="${!q && v.cat === c.id}">${c.nombre}</button>`).join('')}</div>
      <ul class="platos-venta">${lista.map(p => { const no = C.agotado(e, p.id), n = C.alcanza(e, p.id); return `<li><button data-a="v-mas" data-v="${p.id}" ${no ? 'disabled' : ''}>${img(p.items ? p.items[0][0] : p.id)}<span><strong>${esc(p.nombre)}</strong><small class="num">${no ? 'Agotado' : dinero(cent(p.precio)) + (n <= 5 ? `, quedan ${n}` : '')}</small></span></button></li>`; }).join('') || '<li class="suelto">No hay platos con ese nombre.</li>'}</ul></div>
      <section class="cuenta-venta" aria-label="Pedido que estás tomando"><h2>Pedido nuevo</h2>
        ${seg('v-modo', [['mesa', 'En mesa'], ['llevar', 'Para llevar']], v.modo)}
        <label class="campo"><span>${v.modo === 'mesa' ? 'Mesa' : 'Nombre'}</span><input id="v-nombre" maxlength="40" autocomplete="off" placeholder="${v.modo === 'mesa' ? 'Número de mesa' : 'Nombre del cliente'}" value="${esc(v.nombre)}"></label>
        ${ls.length ? `<ul class="lineas">${ls.map((l, i) => `<li><div><strong>${esc(l.nombre)}</strong>${[...l.extras, l.nota].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}<button class="enlace" data-a="v-editar" data-i="${i}">Extras y nota</button></div>
          <div class="pasos"><button data-a="v-n" data-i="${i}" data-d="-1" aria-label="Quitar uno">${icono(l.n === 1 ? 'basura' : 'menos')}</button><span class="num">${l.n}</span><button data-a="v-n" data-i="${i}" data-d="1" aria-label="Agregar uno">${icono('mas')}</button></div><b class="num">${dinero(l.total)}</b></li>`).join('')}</ul>` : '<p class="nota">Toca los platos para agregarlos.</p>'}
        <div class="total num"><span>Total</span><b>${dinero(tot)}</b></div>
        <button class="boton ancho" data-a="v-enviar" ${ls.length ? '' : 'disabled'}>Enviar a cocina</button></section></div>`;
  };

  /* ---------- Inventario ---------- */
  const NIVEL = { falta: ['Falta', 'rojo'], poco: ['Queda poco', 'ambar'], bien: ['Bien', 'ok'] };
  const usadoHoy = x => -x.movs.filter(m => m.motivo === 'venta' && C.dia(m.at) === C.dia(P.ahora())).reduce((s, m) => s + m.dif, 0);
  const costoU = x => `${dinero(Math.round(x.costo * 100))} ${C.porKilo(x.u) ? (x.u === 'g' ? 'el kg' : 'el L') : 'c/u'}`;
  V.inventario = () => {
    const e = E(), pc = C.porComprar(e), q = sinTilde(ui.q.trim()), todos = Object.values(e.insumos).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    const comprar = ui.inv === 'comprar' && !q, filas = comprar ? pc.sort((a, b) => a.hay / (a.min || 1) - b.hay / (b.min || 1)) : todos.filter(x => sinTilde(x.nombre).includes(q));
    const estado = x => `<span class="chapa ${NIVEL[C.nivel(x)][1]}">${NIVEL[C.nivel(x)][0]}</span>`;
    return `<div class="cabeza"><h1>Inventario</h1><label class="buscar">${icono('buscar')}<input id="i-q" type="search" placeholder="Buscar un insumo" aria-label="Buscar un insumo" value="${esc(ui.q)}" autocomplete="off"></label><button class="boton tinte" data-a="insumo-nuevo">${icono('mas')}Insumo</button></div>
      <p class="intro">Cada venta descuenta sola los insumos de su receta.</p>
      ${seg('inv', [['comprar', `Por comprar <span class="num">${pc.length}</span>`], ['todos', `Todos <span class="num">${todos.length}</span>`]], q ? 'todos' : ui.inv)}
      ${!filas.length ? (q ? vacio('No está en el inventario', 'Prueba con otra palabra o agrégalo con el botón Insumo.') : vacio('No falta nada', 'Cuando un insumo baje de su mínimo aparecerá aquí, con cuánto comprar.')) : `<div class="tabla-caja"><table class="tabla num"><thead><tr><th>Insumo</th><th>Hay</th>${comprar ? '<th>Comprar</th><th class="der">Costo aprox.</th>' : '<th>Usado hoy</th><th>Avisar con</th><th>Costo</th>'}<th></th></tr></thead><tbody>
        ${filas.map(x => `<tr><td><button class="fila-abre" data-a="insumo" data-v="${x.id}"><strong>${esc(x.nombre)}</strong></button>${estado(x)}</td><td data-t="Hay"><b class="${C.nivel(x) === 'falta' ? 'rojo-t' : ''}">${x.hay < 0 ? `Faltan ${cant(-x.hay, x.u)}` : cant(x.hay, x.u)}</b></td>
          ${comprar ? `<td data-t="Comprar">${cant(x.comprar, x.u)}</td><td data-t="Costo aprox." class="der">${dinero(Math.round(x.pago))}</td>` : `<td data-t="Usado hoy">${usadoHoy(x) ? cant(usadoHoy(x), x.u) : '0'}</td><td data-t="Avisar con">${cant(x.min, x.u)}</td><td data-t="Costo">${costoU(x)}</td>`}
          <td class="der"><button class="boton chico tinte" data-a="insumo" data-v="${x.id}" aria-label="Mover ${esc(x.nombre)}">Mover</button></td></tr>`).join('')}</tbody>
        ${comprar ? `<tfoot><tr><td colspan="3">Total aproximado de la compra</td><td class="der"><b>${dinero(Math.round(pc.reduce((s, x) => s + x.pago, 0)))}</b></td><td></td></tr></tfoot>` : ''}</table></div>
        ${comprar ? `<div class="acciones"><a class="boton tinte" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Lista de compra - ${marca(e.proto).nombre}\n\n` + pc.map(x => `- ${x.nombre}: ${cant(x.comprar, x.u)}`).join('\n'))}">${icono('whatsapp')}Enviar la lista por WhatsApp</a><button class="boton tinte" data-a="llego-todo">Ya llegó todo</button></div>` : ''}`}`;
  };

  /* ---------- Recetas ---------- */
  V.recetas = () => {
    const e = E(), m = e.proto.menu, q = sinTilde(ui.q.trim());
    return `<div class="cabeza"><h1>Recetas</h1><label class="buscar">${icono('buscar')}<input id="i-q" type="search" placeholder="Buscar un plato" aria-label="Buscar un plato" value="${esc(ui.q)}" autocomplete="off"></label></div>
      <p class="intro">La receta dice qué se descuenta del inventario al vender cada plato. Si no alcanza para uno más, la app lo muestra agotado.</p>
      ${m.categorias.map(c => { const l = m.productos.filter(p => p.cat === c.id && sinTilde(p.nombre).includes(q)); return l.length ? `<h2 class="sep">${c.nombre}</h2><div class="tabla-caja"><table class="tabla num"><thead><tr><th>Plato</th><th>Precio</th><th>Insumos</th><th>Deja</th><th>Alcanza para</th><th class="der">En la app</th></tr></thead><tbody>${l.map(p => {
        const cu = C.costoDe(e, C.gasto(e, p.id)), n = C.alcanza(e, p.id), si = !C.pausado(e, p.id);
        return `<tr><td><button class="fila-abre con-foto" data-a="receta" data-v="${p.id}">${img(p.id)}<strong>${esc(p.nombre)}</strong></button></td><td data-t="Precio">${dinero(cent(p.precio))}</td><td data-t="Insumos">${dinero(Math.round(cu))}</td><td data-t="Deja">${Math.round(100 - cu / p.precio)} %</td><td data-t="Alcanza para"><b class="${n < 1 ? 'rojo-t' : ''}">${n === Infinity ? 'Sin receta' : n}</b></td>
          <td class="der"><button class="interruptor" role="switch" data-a="pausa" data-v="${p.id}" aria-checked="${si}" aria-label="Mostrar ${esc(p.nombre)} en la app"><i></i><span>${!si ? 'Pausado' : n < 1 ? 'Agotado' : 'A la venta'}</span></button></td></tr>`; }).join('')}</tbody></table></div>` : ''; }).join('') || vacio('No hay platos con ese nombre', 'Prueba con otra palabra.')}`;
  };

  /* ---------- Facturas ---------- */
  V.facturas = () => {
    const e = E(), desde = ui.rango === 'hoy' ? new Date(P.ahora()).setHours(0, 0, 0, 0) : ui.rango === 'semana' ? P.ahora() - 7 * 864e5 : 0;
    const f = e.pedidos.filter(o => o.factura && o.facturada >= desde).sort((a, b) => b.factura - a.factura), h = f.filter(o => o.finalizado);
    const s = k => f.reduce((t, o) => t + o[k], 0), prom = h.length ? h.reduce((t, o) => t + C.minutos(o.pedido, o.finalizado), 0) / h.length : 0, debe = f.filter(o => !o.pago);
    const top = {}; f.forEach(o => o.lineas.forEach(l => { top[l.nombre] = (top[l.nombre] || 0) + l.n; }));
    return `<div class="cabeza"><h1>Facturas</h1>${seg('rango', [['hoy', 'Hoy'], ['semana', '7 días'], ['todo', 'Todas']], ui.rango)}</div>
      ${f.length ? `<dl class="cifras num"><div><dt>Vendido</dt><dd>${dinero(s('total'))}</dd></div><div><dt>Facturas</dt><dd>${f.length}</dd></div><div><dt>Gastado en insumos</dt><dd>${dinero(s('costo'))}</dd></div><div><dt>Tiempo promedio</dt><dd>${h.length ? mins(prom) : 'Sin datos'}</dd></div><div><dt>Por cobrar</dt><dd>${dinero(debe.reduce((t, o) => t + o.total, 0))}</dd></div></dl>
      <p class="intro">Lo más vendido: ${Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, c]) => `${esc(n)} (${c})`).join(', ')}.</p>
      <div class="tabla-caja"><table class="tabla num"><thead><tr><th>Factura</th><th>Cliente</th><th>Pedido</th><th>Se hizo en</th><th>Insumos</th><th class="der">Total</th><th></th></tr></thead><tbody>${f.slice(0, 200).map(o => `<tr><td><button class="fila-abre" data-a="factura" data-ref="${o.ref}"><strong>${nFactura(o)}</strong></button>${cobrado(o)}</td><td data-t="Cliente">${esc(quien(o))}</td><td data-t="Pedido">${o.cod}, ${ui.rango === 'hoy' ? hora(o.pedido) : fecha(o.pedido)}</td><td data-t="Se hizo en">${o.finalizado ? mins(C.minutos(o.pedido, o.finalizado)) : 'En curso'}</td><td data-t="Insumos">${dinero(o.costo)}</td><td data-t="Total" class="der"><b>${dinero(o.total)}</b></td><td class="der"><button class="boton chico tinte" data-a="factura" data-ref="${o.ref}" aria-label="Ver la factura ${nFactura(o)}">Ver</button></td></tr>`).join('')}</tbody></table></div>`
        : vacio('No hay facturas en estas fechas', 'La factura se crea sola al finalizar o cobrar un pedido.')}`;
  };

  /* ---------- Ajustes ---------- */
  const qr = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return `<div class="qr">${q.createSvgTag({ cellSize: 6, margin: 2, scalable: true })}</div>`; };
  V.ajustes = () => {
    const a = E().ajustes;
    return `<div class="cabeza"><h1>Ajustes</h1></div><div class="ajustes">
      <section><h2>Teléfonos de los clientes</h2>${P.modo === 'nube' ? `<p>Quien escanee este QR abre la app de ${esc(marca(E().proto).nombre)} y sus pedidos llegan a este panel.</p>${qr(P.enlaceApp(ui.proto))}
          <button class="boton tinte" data-a="copiar" data-v="app">Copiar el enlace</button>
          <h2>Otra pantalla del restaurante</h2><p>Para tener el panel también en la cocina o en la caja. No compartas este enlace con clientes: da acceso a todo.</p><button class="boton tinte" data-a="copiar" data-v="panel">Copiar el enlace del panel</button>`
        : P.puedeNube ? `<p>Ahora el panel recibe los pedidos hechos en este mismo navegador. Actívalo para recibirlos desde cualquier teléfono.</p><button class="boton" data-a="activar">Conectar teléfonos</button><p class="error" id="e-activar" role="alert"></p>`
          : `<p>Ahora el panel recibe los pedidos hechos en este mismo navegador. Para recibirlos desde otros teléfonos falta activar la base de datos; los pasos están en el archivo README del proyecto.</p><a class="boton tinte" href="./?p=${ui.proto}" target="_blank">Abrir la app en otra pestaña</a>`}</section>
      <form data-f="ajustes"><h2>Factura y tiempos</h2>
        <label class="campo"><span>Nombre legal</span><input name="razon" maxlength="100" value="${esc(a.razon)}" autocomplete="off" placeholder="El que va en la factura"></label>
        <label class="campo"><span>RUC</span><input name="ruc" maxlength="40" value="${esc(a.ruc)}" autocomplete="off"></label>
        <label class="campo"><span>Dirección</span><input name="direccion" maxlength="140" value="${esc(a.direccion)}" autocomplete="off"></label>
        <div class="par"><label class="campo"><span>ITBMS incluido (%)</span><input name="itbms" inputmode="decimal" value="${a.itbms}"></label><label class="campo"><span>Avisar a los (min)</span><input name="objetivo" inputmode="numeric" value="${a.objetivo}"></label></div>
        <p class="nota">Pasado ese tiempo, el reloj del pedido se pone en rojo. El ITBMS se desglosa sin cambiar el precio del menú.</p>
        <button class="boton">Guardar</button></form>
      <section><h2>Empezar de cero</h2><p>Borra pedidos, facturas y cambios de inventario de los cuatro restaurantes.</p><button class="boton tinte" data-a="cero">Borrar todo</button></section></div>`;
  };

  /* ---------- Ventanas ---------- */
  let abierta = null; // función que vuelve a pintar la ventana si cambian los datos
  function abrir(f, repinta = false) { cajon.innerHTML = `<button class="cuadro cierra" data-a="cerrar" aria-label="Cerrar">${icono('cerrar')}</button>` + f(); abierta = repinta ? f : null; if (!cajon.open) cajon.showModal(); }
  const pedido = ref => E().porRef.get(ref);

  const verPedido = ref => abrir(() => {
    const o = pedido(ref); if (!o) return '<h2>Este pedido ya no está</h2>';
    const paso = (t, a) => (a ? `<li><span>${t}</span><b>${hora(a)}</b></li>` : '');
    return `<h2>Pedido ${o.cod}</h2><p class="intro">${CANAL[o.canal]}, ${MODO[o.modo].toLowerCase()}</p>
      <dl class="datos"><div><dt>${o.modo === 'mesa' ? 'Mesa' : 'Cliente'}</dt><dd>${esc(o.nombre || 'Sin nombre')}</dd></div>${o.modo === 'domicilio' ? `<div><dt>Dirección</dt><dd>${esc(o.direccion)}</dd></div>` : ''}</dl>
      ${platos(o)}
      <ul class="pasos-ped num">${paso('Pedido', o.pedido)}${paso('Empezó la cocina', o.empezado)}${paso('Finalizado', o.finalizado)}${paso('Cancelado', o.cancelado)}
        ${o.finalizado ? `<li class="fuerte"><span>Se hizo en</span><b>${mins(C.minutos(o.pedido, o.finalizado))}</b></li>` : ''}</ul>
      <ul class="pasos-ped num"><li><span>Total</span><b>${dinero(o.total)}</b></li><li><span>Costo de los insumos</span><b>${dinero(o.costo)}</b></li><li class="fuerte"><span>Queda</span><b>${dinero(o.comida - o.costo)}</b></li></ul>
      <details><summary>Insumos que usó</summary><ul class="pasos-ped num">${Object.entries(o.uso).filter(([i]) => E().insumos[i]).map(([i, n]) => `<li><span>${esc(E().insumos[i].nombre)}</span><b>${cant(n, E().insumos[i].u)}</b></li>`).join('')}</ul></details>
      ${o.estado === 'cancelado' ? `<p class="falta">Cancelado${o.motivo ? `: ${esc(o.motivo)}` : ''}</p>` : `<div class="botones">${o.estado === 'abierto' ? `<button class="boton" data-a="empezar" data-ref="${ref}">Empezar</button>` : o.estado === 'preparando' ? `<button class="boton fin" data-a="finalizar" data-ref="${ref}">Finalizar</button>` : ''}
        ${o.pago ? '' : `<button class="boton tinte" data-a="cobrar" data-ref="${ref}">Cobrar</button>`}${o.factura ? `<button class="boton tinte" data-a="factura" data-ref="${ref}">Ver la factura</button>` : ''}${o.estado === 'finalizado' ? '' : `<button class="enlace" data-a="cancelar" data-ref="${ref}">Cancelar el pedido</button>`}</div>`}`;
  }, true);

  const cobrar = ref => abrir(() => { const o = pedido(ref); return `<h2>Cobrar ${dinero(o.total)}</h2><p class="intro">Pedido ${o.cod}, ${esc(quien(o))}</p><div class="pagos">${PAGOS.map(p => `<button class="boton tinte" data-a="pagado" data-ref="${ref}" data-v="${p}">${p}</button>`).join('')}</div><p class="nota">Solo se anota cómo pagó. El panel no mueve dinero.</p>`; });

  const factura = ref => abrir(() => {
    const o = pedido(ref), m = marca(E().proto), f = o.fiscal || {}, imp = f.itbms ? Math.round(o.total - o.total / (1 + f.itbms / 100)) : 0;
    return `<div class="factura num"><header><strong>${esc(m.nombre)}</strong>${[f.razon, f.ruc && `RUC ${f.ruc}`, f.direccion].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</header>
      <dl><div><dt>Factura</dt><dd>${nFactura(o)}</dd></div><div><dt>Fecha</dt><dd>${fecha(o.facturada)}, ${hora(o.facturada)}</dd></div><div><dt>Pedido</dt><dd>${o.cod}, ${MODO[o.modo].toLowerCase()}</dd></div><div><dt>${o.modo === 'mesa' ? 'Mesa' : 'Cliente'}</dt><dd>${esc(o.nombre || 'Consumidor final')}</dd></div></dl>
      <table><tbody>${o.lineas.map(l => `<tr><td>${l.n}</td><td>${esc(l.nombre)}${[...l.extras.map(x => '+ ' + x), l.uni ? '' : l.nota].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}</td><td>${dinero(l.total)}</td></tr>`).join('')}</tbody></table>
      <dl class="sumas">${o.envio ? `<div><dt>Comida</dt><dd>${dinero(o.comida)}</dd></div><div><dt>Envío</dt><dd>${dinero(o.envio)}</dd></div>` : ''}${imp ? `<div><dt>Antes de ITBMS</dt><dd>${dinero(o.total - imp)}</dd></div><div><dt>ITBMS ${num(f.itbms)} %</dt><dd>${dinero(imp)}</dd></div>` : ''}<div class="grande"><dt>Total</dt><dd>${dinero(o.total)}</dd></div><div><dt>Pago</dt><dd>${esc(o.pago || 'Por cobrar')}</dd></div></dl>
      ${o.qr ? `<p>Escanea este QR en la app y suma tus puntos</p>${qr(o.qr)}<p class="codigo">${esc(o.qr)}</p>` : ''}
      <p class="legal">Comprobante interno. No es una factura fiscal.</p></div>
      <div class="botones no-imprimir">${o.pago ? '' : `<button class="boton" data-a="cobrar" data-ref="${ref}">Cobrar</button>`}<button class="boton tinte" data-a="imprimir">${icono('imprimir')}Imprimir</button></div>`;
  }, true);

  const cancelar = ref => abrir(() => { const o = pedido(ref); return `<form data-f="cancelar" data-ref="${ref}"><h2>¿Cancelar el pedido ${o.cod}?</h2><p class="intro">El cliente lo verá cancelado en su app.</p>
      <label class="campo"><span>Motivo (el cliente lo ve)</span><input name="motivo" maxlength="100" autocomplete="off" placeholder="Por ejemplo: se acabó el salmón"></label>
      <label class="marca-si"><input type="checkbox" name="devolver" ${o.estado === 'abierto' ? 'checked' : ''}><span>Devolver los insumos al inventario<small>Quítalo si la cocina ya los usó.</small></span></label>
      <div class="botones"><button class="boton">Cancelar el pedido</button><button type="button" class="boton tinte" data-a="cerrar">Dejarlo como está</button></div></form>`; });

  const unidades = u => (u === 'g' ? [['1000', 'kg'], ['1', 'g']] : u === 'ml' ? [['1000', 'L'], ['1', 'ml']] : [['1', u]]);
  const campoCant = (id, u, v, et) => { const o = unidades(u), k = o.length > 1 && v && v < 1000 ? 1 : +o[0][0]; return `<label class="campo"><span>${et}</span><span class="con-unidad"><input name="${id}" inputmode="decimal" autocomplete="off" value="${v === '' ? '' : v / k}">${o.length > 1 ? `<select name="${id}-u" aria-label="Unidad">${o.map(([x, t]) => `<option value="${x}" ${+x === k ? 'selected' : ''}>${t}</option>`).join('')}</select>` : `<i>${esc(u)}</i>`}</span></label>`; };
  const leerCant = (f, id) => leerNum(f.elements[id].value) * +(f.elements[id + '-u']?.value || 1);
  const MOV = { compra: 'Llegó', merma: 'Se perdió', conteo: 'Contar' };
  const TMOV = { venta: 'Venta', compra: 'Llegó', merma: 'Se perdió', conteo: 'Conteo', cancelado: 'Devuelto', inicio: 'Inicio' };
  let mov = 'compra';
  const verInsumo = id => abrir(() => {
    const x = E().insumos[id], usan = E().proto.menu.productos.filter(p => E().recetas[p.id]?.[id]);
    return `<h2>${esc(x.nombre)}</h2><p class="intro">Hay <b>${cant(x.hay, x.u)}</b>. ${usan.length ? `Lo usan ${usan.length === 1 ? '1 plato' : usan.length + ' platos'}: ${usan.slice(0, 4).map(p => esc(p.nombre)).join(', ')}${usan.length > 4 ? '...' : ''}.` : 'Ningún plato lo usa todavía.'}</p>
      <form data-f="mover" data-v="${id}">${seg('mov', Object.entries(MOV), mov)}
        ${campoCant('n', x.u, '', mov === 'conteo' ? '¿Cuánto hay de verdad?' : mov === 'merma' ? '¿Cuánto se perdió?' : '¿Cuánto llegó?')}<p class="error" role="alert"></p><button class="boton ancho">Guardar</button></form>
      <details><summary>Mínimo y costo</summary><form data-f="insumo" data-v="${id}">${campoCant('min', x.u, x.min, 'Avisar cuando quede menos de')}${campoCant('ideal', x.u, x.ideal, 'Al comprar, llegar hasta')}
        <label class="campo"><span>Costo ${C.porKilo(x.u) ? (x.u === 'g' ? 'por kilo' : 'por litro') : 'por ' + (uno[x.u] || 'unidad')} ($)</span><input name="costo" inputmode="decimal" value="${x.costo}"></label><p class="error" role="alert"></p><button class="boton ancho tinte">Guardar cambios</button></form></details>
      ${x.movs.length ? `<h3>Últimos movimientos</h3><ul class="pasos-ped num">${x.movs.slice(-8).reverse().map(m => `<li><span>${TMOV[m.motivo]}${m.ref ? ` ${esc(m.ref)}` : ''}<small>${fecha(m.at)}, ${hora(m.at)}. Quedó en ${cant(m.queda, x.u)}</small></span><b class="${m.dif < 0 ? '' : 'ok-t'}">${m.dif > 0 ? '+' : ''}${cant(m.dif, x.u)}</b></li>`).join('')}</ul>` : ''}`;
  });
  const insumoNuevo = () => abrir(() => `<form data-f="insumo-nuevo"><h2>Insumo nuevo</h2><p class="intro">Después agrégalo a la receta de los platos que lo usan.</p>
      <label class="campo"><span>Nombre</span><input name="nombre" maxlength="50" autocomplete="off"></label>
      <div class="par"><label class="campo"><span>Se mide en</span><select name="u"><option value="unidades">unidades</option><option value="porciones">porciones</option><option value="g">gramos</option><option value="ml">mililitros</option></select></label><label class="campo"><span>Hay ahora</span><input name="hay" inputmode="decimal"></label></div>
      <div class="par"><label class="campo"><span>Avisar con menos de</span><input name="min" inputmode="decimal"></label><label class="campo"><span>Costo ($)</span><input name="costo" inputmode="decimal"></label></div>
      <p class="nota">El costo es por unidad, por kilo o por litro.</p><p class="error" role="alert"></p><button class="boton ancho">Agregar</button></form>`);

  const verReceta = id => { ui.armando = { id, r: { ...E().recetas[id] } }; pintarReceta(); };
  const pintarReceta = () => abrir(() => {
    const e = E(), { id, r } = ui.armando, a = C.articulo(e, id), cu = C.costoDe(e, r), libres = Object.values(e.insumos).filter(x => !(x.id in r)).sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
    return `<form data-f="receta"><h2>${esc(a.nombre)}</h2><p class="intro">Se vende en ${dinero(cent(a.precio))}. Un plato gasta:</p>
      <ul class="receta">${Object.entries(r).map(([i, n]) => `<li><label for="r-${i}">${esc(e.insumos[i].nombre)}<small>Hay ${cant(e.insumos[i].hay, e.insumos[i].u)}</small></label><span class="con-unidad"><input id="r-${i}" data-receta="${i}" inputmode="decimal" value="${n}"><i>${esc(e.insumos[i].u)}</i></span><button type="button" class="cuadro" data-a="receta-quitar" data-v="${i}" aria-label="Quitar ${esc(e.insumos[i].nombre)}">${icono('basura')}</button></li>`).join('') || '<li class="suelto">Sin insumos: al venderlo no se descuenta nada.</li>'}</ul>
      <label class="campo"><span>Agregar un insumo</span><select id="receta-mas"><option value="">Elegir</option>${libres.map(x => `<option value="${x.id}">${esc(x.nombre)}</option>`).join('')}</select></label>
      <p class="intro" id="receta-costo">Cuesta <b>${dinero(Math.round(cu))}</b> en insumos.</p><button class="boton ancho">Guardar la receta</button></form>`;
  });

  const extrasLinea = i => abrir(() => { const l = ui.venta.lineas[i], a = C.articulo(E(), l.id), ex = C.extrasDe(E(), a); return `<form data-f="linea" data-i="${i}"><h2>${esc(a.nombre)}</h2>
      ${ex.map(([n, p]) => `<label class="marca-si"><input type="checkbox" name="ex" value="${esc(n)}" ${l.extras.includes(n) ? 'checked' : ''}><span>${esc(n)}</span><b class="num">${p ? '+' + dinero(cent(p)) : 'Sin costo'}</b></label>`).join('')}
      <label class="campo" style="margin-top:14px"><span>Nota para la cocina</span><input name="nota" maxlength="120" value="${esc(l.nota)}" autocomplete="off" placeholder="Por ejemplo: sin cebolla"></label><button class="boton ancho">Listo</button></form>`; });

  /* ---------- Avisos ---------- */
  let ctx;
  function sonar() {
    if (!ui.sonido) return;
    try {
      ctx ||= new AudioContext(); ctx.resume();
      [0, .18].forEach((t, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t; o.frequency.value = i ? 1175 : 880; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.25, a + .02); g.gain.exponentialRampToValueAtTime(.0001, a + .35); o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + .4); });
    } catch { /* sin audio */ }
  }
  function avisar(t, accion = '') {
    const d = document.createElement('div'); d.className = 'aviso-p'; d.innerHTML = `<span>${t}</span>${accion}`;
    const caja = $('.avisos'); caja.append(d); while (caja.children.length > 2) caja.firstChild.remove();
    setTimeout(() => d.remove(), accion ? 7000 : 3000);
  }

  /* ---------- Pintar ---------- */
  let apretado = false, pendiente = false;
  addEventListener('pointerdown', () => { apretado = true; }); // no cambiar la pantalla a mitad de un toque
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => setTimeout(() => { apretado = false; if (pendiente) { pendiente = false; pintar(); } }, 0));
  let antes = '';
  function pintar() {
    if (apretado) { pendiente = true; return; }
    const s = seccion(), f = document.activeElement, y = zona.scrollTop, dentro = zona.contains(f) || $('.marco').contains(f);
    if (s === 'ajustes' && antes === s && f?.closest?.('form')) { pintarMarco(); return; } // no borrar lo que se está escribiendo
    const cols = $$('.tickets').map(x => x.scrollTop), sel = f?.id && f.selectionStart;
    const pista = !dentro ? '' : f.id ? '#' + CSS.escape(f.id) : f.dataset?.a ? Object.entries(f.dataset).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('') : f.matches?.('.menu a') ? `.menu a[href="${f.getAttribute('href')}"]` : '';
    pintarMarco(); zona.innerHTML = V[s](); zona.className = 'zona z-' + s;
    zona.scrollTop = antes === s ? y : 0; if (antes === s) $$('.tickets').forEach((x, i) => { x.scrollTop = cols[i] || 0; });
    antes = s; relojes();
    const n = pista && $(pista); if (n) { n.focus({ preventScroll: true }); if (typeof sel === 'number' && n.setSelectionRange) try { n.setSelectionRange(sel, sel); } catch { /* tipo sin cursor */ } }
  }
  function relojes() {
    const lim = E().ajustes.objetivo;
    $$('[data-desde]').forEach(t => { const m = C.minutos(+t.dataset.desde, P.ahora()); $('span', t).textContent = m < 1 ? 'Ahora' : mins(Math.floor(m)); t.classList.toggle('tarde', lim > 0 && m >= lim); t.classList.toggle('cerca', lim > 0 && m >= lim * .7 && m < lim); });
  }

  let vistos = new Set(P.sucesos.filter(s => s.tipo === 'pedido').map(s => s.ref)), primera = P.modo === 'nube';
  function actualizar() {
    const s = P.sucesos; R = C.armar(s);
    const nuevos = s.filter(x => x.tipo === 'pedido' && !vistos.has(x.ref)); nuevos.forEach(x => vistos.add(x.ref));
    if (!primera) {
      const de = nuevos.map(x => [x.proto, R[x.proto]?.porRef.get(x.ref)]).filter(([, o]) => o && o.canal !== 'local' && o.estado === 'abierto');
      if (de.length) sonar();
      for (const [p, o] of de.slice(-3)) {
        const aqui = p === ui.proto; if (aqui && seccion() === 'pedidos' && !cajon.open) continue;
        avisar(`Pedido nuevo${aqui ? '' : ` en ${esc(marca(PROTOS.find(x => x.id === p)).nombre)}`}: ${o.cod}, ${dinero(o.total)}`, `<button data-a="ir-pedido" data-p="${p}">Ver</button>`);
      }
    }
    primera = primera && !s.length && P.linea;
    pintar(); if (cajon.open && abierta && !cajon.contains(document.activeElement?.closest('input,select'))) abrir(abierta, true);
    const pub = C.publico(R); for (const p of PROTOS) { const x = marca(p).propio; if (x.nombre) pub[p.id].nombre = x.nombre; if (x.tema) pub[p.id].tema = x.tema; }
    P.publicar(pub);
    if (P.lleno && !actualizar.dicho) { actualizar.dicho = true; avisar('Este navegador se quedó sin espacio. Borra datos en Ajustes para seguir guardando.'); }
  }

  /* ---------- Acciones ---------- */
  const cerrar = () => { cajon.close(); };
  const NOMBRES = ['Ana Pérez', 'Luis Batista', 'María González', 'Carlos Ríos', 'Diana Castro', 'José Vega'];
  const al = l => l[Math.floor(Math.random() * l.length)];
  const A = {
    local: b => { ui.proto = b.dataset.v; ui.q = ''; ui.venta = { modo: 'mesa', nombre: '', lineas: [], cat: '', q: '' }; recordar(); antes = ''; pintar(); },
    abierto: () => { enviar('abierto', '', { si: !E().abierto }); },
    sonido: () => { ui.sonido = !ui.sonido; recordar(); pintarMarco(); $('[data-a=sonido]').focus(); sonar(); },
    lado: () => { ui.lado = !ui.lado; recordar(); pintarMarco(); $('[data-a=lado]').focus(); },
    col: b => { ui.col = b.dataset.v; pintar(); },
    ver: b => verPedido(b.dataset.ref),
    'ir-pedido': b => { b.closest('.aviso-p').remove(); ui.proto = b.dataset.p; ui.col = 'abierto'; recordar(); cajon.open && cerrar(); antes = ''; location.hash === '#pedidos' ? pintar() : location.hash = 'pedidos'; },
    empezar: b => enviar('estado', b.dataset.ref, { a: 'preparando' }),
    finalizar: b => {
      const o = pedido(b.dataset.ref), regala = o.canal === 'local' && o.comida >= cent(CONFIG.compraMinima);
      enviar('estado', o.ref, { a: 'finalizado', ...(regala && { qr: Comun.crearCodigo(o.comida) }) });
      // en pantalla ancha ya se ve en la columna Terminados
      const x = pedido(o.ref); if (seccion() !== 'pedidos' || innerWidth <= 760) avisar(`Pedido ${x.cod} finalizado en ${mins(C.minutos(x.pedido, x.finalizado))}`, x.pago ? '' : `<button data-a="cobrar" data-ref="${x.ref}">Cobrar</button>`);
    },
    cobrar: b => { b.closest('.aviso-p')?.remove(); if (pedido(b.dataset.ref)) cobrar(b.dataset.ref); },
    pagado: b => { $$('.aviso-p').forEach(x => x.remove()); enviar('pago', b.dataset.ref, { metodo: b.dataset.v }); factura(b.dataset.ref); },
    factura: b => factura(b.dataset.ref),
    cancelar: b => cancelar(b.dataset.ref),
    imprimir: () => print(),
    cerrar,
    simular: () => {
      const e = E(), m = e.proto.menu, hay = [...m.productos, ...m.combos].filter(p => !C.agotado(e, p.id)); if (!hay.length) return avisar('No queda nada disponible para vender');
      const lineas = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => { const p = al(hay), ex = C.extrasDe(e, p); return { id: p.id, n: 1 + Math.floor(Math.random() * 2), extras: ex.length && Math.random() < .4 ? [al(ex)[0]] : [], nota: Math.random() < .25 ? 'Sin cebolla' : '' }; });
      const dom = Math.random() < .4; enviar('pedido', azar(24), { cod: azar(4), canal: 'app', modo: dom ? 'domicilio' : 'recoger', nombre: al(NOMBRES), direccion: dom ? 'Calle 50, edificio Mirador, apartamento 4B' : '', lineas });
    },
    'v-cat': b => { ui.venta.cat = b.dataset.v; ui.venta.q = ''; pintar(); },
    'v-modo': b => { ui.venta.modo = b.dataset.v; pintar(); },
    'v-mas': b => { const l = ui.venta.lineas.find(x => x.id === b.dataset.v && !x.extras.length && !x.nota); l ? l.n++ : ui.venta.lineas.push({ id: b.dataset.v, n: 1, extras: [], nota: '' }); pintar(); },
    'v-n': b => { const l = ui.venta.lineas[b.dataset.i]; l.n += +b.dataset.d; if (l.n < 1) ui.venta.lineas.splice(b.dataset.i, 1); pintar(); },
    'v-editar': b => extrasLinea(+b.dataset.i),
    'v-enviar': () => {
      const v = ui.venta, cod = azar(4); enviar('pedido', azar(24), { cod, canal: 'local', modo: v.modo, nombre: v.nombre.trim(), lineas: v.lineas });
      ui.venta = { ...v, nombre: '', lineas: [], q: '' }; pintar(); avisar(`Pedido ${cod} enviado a cocina`);
    },
    inv: b => { ui.inv = b.dataset.v; ui.q = ''; pintar(); },
    insumo: b => { mov = 'compra'; verInsumo(b.dataset.v); },
    mov: b => { mov = b.dataset.v; verInsumo(b.closest('form').dataset.v); $(`[data-a=mov][data-v=${mov}]`).focus(); },
    'insumo-nuevo': insumoNuevo,
    'llego-todo': () => abrir(() => { const l = C.porComprar(E()); return `<h2>¿Llegó toda la compra?</h2><p class="intro">Se suman al inventario ${l.length === 1 ? '1 insumo' : l.length + ' insumos'} con las cantidades de la lista.</p><div class="botones"><button class="boton" data-a="llego-si">Sí, sumarla</button><button class="boton tinte" data-a="cerrar">Todavía no</button></div>`; }),
    'llego-si': () => { const l = C.porComprar(E()); cerrar(); l.forEach(x => enviar('stock', x.id, { m: 'compra', n: x.comprar })); avisar('Inventario actualizado'); },
    pausa: b => { const si = b.getAttribute('aria-checked') === 'true'; enviar('pausa', b.dataset.v, { si }); },
    receta: b => verReceta(b.dataset.v),
    'receta-quitar': b => { delete ui.armando.r[b.dataset.v]; pintarReceta(); },
    rango: b => { ui.rango = b.dataset.v; pintar(); },
    copiar: async b => { try { await navigator.clipboard.writeText(b.dataset.v === 'app' ? P.enlaceApp(ui.proto) : P.enlacePanel()); avisar('Enlace copiado'); } catch { avisar('No se pudo copiar. Prueba desde otro navegador.'); } },
    activar: async b => { b.disabled = true; b.textContent = 'Conectando...'; try { await P.activar(); pintar(); avisar('Listo: ya puedes recibir pedidos de otros teléfonos'); } catch (e) { pintar(); $('#e-activar').textContent = `No se pudo conectar. ${e.rechazo ? e.message : 'Revisa el internet e intenta otra vez.'}`; } },
    cero: () => abrir(() => `<h2>¿Borrar todo?</h2><p class="intro">Se borran los pedidos, las facturas y los cambios de inventario de los cuatro restaurantes. No se puede deshacer.</p><div class="botones"><button class="boton" data-a="cero-si">Borrar todo</button><button class="boton tinte" data-a="cerrar">Cancelar</button></div>`),
    'cero-si': () => { cerrar(); P.vaciar(); avisar('Panel en cero'); },
  };
  const F = {
    ajustes: f => { const d = Object.fromEntries(new FormData(f)); enviar('ajuste', '', { ...d, razon: d.razon.trim(), ruc: d.ruc.trim(), direccion: d.direccion.trim(), itbms: Math.min(50, leerNum(d.itbms) || 0), objetivo: Math.min(600, leerNum(d.objetivo) || 0) }); document.activeElement.blur(); pintar(); avisar('Ajustes guardados'); },
    cancelar: f => { enviar('estado', f.dataset.ref, { a: 'cancelado', motivo: f.motivo.value.trim(), devolver: f.devolver.checked }); cerrar(); avisar('Pedido cancelado'); },
    mover: f => {
      const n = leerCant(f, 'n'); if (!(n > 0 || (mov === 'conteo' && n === 0))) { $('.error', f).textContent = 'Escribe una cantidad, por ejemplo 5.'; return f.elements.n.focus(); }
      enviar('stock', f.dataset.v, { m: mov, n }); const x = E().insumos[f.dataset.v]; cerrar(); avisar(`${esc(x.nombre)}: quedan ${cant(x.hay, x.u)}`);
    },
    insumo: f => {
      const d = { min: leerCant(f, 'min'), ideal: leerCant(f, 'ideal'), costo: leerNum(f.costo.value) };
      if (Object.values(d).some(n => !(n >= 0))) return void ($('.error', f).textContent = 'Revisa los números: deben ser 0 o más.');
      enviar('insumo', f.dataset.v, d); cerrar(); avisar('Insumo actualizado');
    },
    'insumo-nuevo': f => {
      const nombre = f.nombre.value.trim(), n = k => leerNum(f.elements[k].value || 0), d = { nombre, u: f.u.value, hay: n('hay'), min: n('min'), costo: n('costo') };
      const mal = !nombre ? 'Escribe el nombre del insumo.' : [d.hay, d.min, d.costo].some(x => !(x >= 0)) ? 'Revisa los números: deben ser 0 o más.' : Object.values(E().insumos).some(x => sinTilde(x.nombre) === sinTilde(nombre)) ? 'Ya hay un insumo con ese nombre.' : '';
      if (mal) return void ($('.error', f).textContent = mal);
      enviar('insumo', 'x' + azar(8).toLowerCase(), { ...d, ideal: Math.max(d.hay, d.min) }); ui.inv = 'todos'; cerrar(); pintar(); avisar(`${esc(nombre)}: agregado al inventario`);
    },
    receta: () => { const { id, r } = ui.armando; enviar('receta', id, { r: Object.fromEntries(Object.entries(r).filter(([, n]) => n > 0)) }); cerrar(); avisar(`Receta de ${esc(C.articulo(E(), id).nombre)} guardada`); },
    linea: f => { const l = ui.venta.lineas[f.dataset.i]; l.extras = $$('[name=ex]:checked', f).map(x => x.value); l.nota = f.nota.value.trim(); cerrar(); pintar(); },
  };

  document.addEventListener('click', ev => { if (ev.target === cajon) return cerrar(); const b = ev.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b); });
  document.addEventListener('submit', ev => { ev.preventDefault(); F[ev.target.dataset.f]?.(ev.target); });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'i-q') { ui.q = t.value; pintar(); }
    if (t.id === 'v-q') { ui.venta.q = t.value; pintar(); }
    if (t.id === 'v-nombre') ui.venta.nombre = t.value;
    if (t.dataset.receta) { ui.armando.r[t.dataset.receta] = Math.max(0, leerNum(t.value) || 0); $('#receta-costo b').textContent = dinero(Math.round(C.costoDe(E(), ui.armando.r))); }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'receta-mas' && ev.target.value) { const i = ev.target.value; ui.armando.r[i] = C.porKilo(E().insumos[i].u) ? 50 : 1; pintarReceta(); $(`#r-${i}`).select(); } });
  cajon.addEventListener('close', () => { abierta = null; });
  addEventListener('hashchange', () => { ui.q = ''; pintar(); });
  addEventListener('resize', pintarMarco);
  addEventListener('storage', e => { if (e.key === 'demo-restaurante-1') { const t = JSON.stringify(PROTOS.map(marca)); if (t !== marca.antes) { marca.antes = t; actualizar(); } } });
  marca.antes = JSON.stringify(PROTOS.map(marca));

  Red.alCambiar(actualizar); actualizar(); P.iniciar(); setInterval(relojes, 5000);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
