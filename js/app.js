/* Pantallas y navegación. Cada pantalla tiene su dirección: #productos, #producto-pepperoni, #carrito... */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('.app'), vista = $('.vista'), toast = $('.toast'), hoja = $('#hoja'), logro = $('#logro');
  const { esc } = Comun;
  const img = (id, alt = '', extra = 'loading="lazy"') => `<img src="img/${id}.webp" alt="${esc(alt)}" ${extra}>`;
  const precio = n => dinero(T.cent(n));
  const corto = c => dinero(c).replace('.00', '');
  const minimo = () => T.cent(T.cfg().compraMinima);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fecha = f => new Date(f).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  const miles = n => n.toLocaleString('en-US');

  /* Estado que solo vive mientras la app está abierta */
  const ui = { cat: 'todo', busca: '', cant: 1, extras: [], nota: '', caja: { tipo: 'local', total: '', pedido: '', codigo: '' }, codigoPedido: T.azar(4), refPedido: T.azar(24), sinCupon: [], scroll: {} };

  /* ---------- Piezas ---------- */
  const botonFav = id => {
    const si = T.cuenta().favoritos.includes(id);
    return `<button class="redondo fav" data-a="fav" data-id="${id}" aria-pressed="${si}" aria-label="Guardar ${esc(T.articulo(id).nombre)} en favoritos">${icono('corazon')}</button>`;
  };
  const tarjeta = (p, estrella) => `<li class="prod ${estrella ? 'estrella en-marca' : ''} ${T.agotado(p.id) ? 'agotado' : ''}">
    <a href="#producto-${p.id}"><span class="foto">${img(p.id, '', estrella ? '' : 'loading="lazy"')}</span><h3>${p.nombre}</h3><p>${p.desc}</p></a>
    <span class="precio num">${T.agotado(p.id) ? 'Agotado' : precio(p.precio)}</span>${botonFav(p.id)}
    ${T.agotado(p.id) ? '' : `<button class="mas" data-a="sumar" data-id="${p.id}" aria-label="Agregar ${esc(p.nombre)} al pedido">${icono('mas')}</button>`}</li>`;
  const cerrado = () => (T.abierto() ? '' : `<p class="aviso cerrado">${icono('reloj')}<span>Ahora estamos cerrados. Puedes ver el menú y pedir cuando abramos.</span></p>`);
  const titulo = (t, cat) => `<div class="titulo"><h2>${t}</h2>${cat ? `<button class="enlace" data-a="cat" data-cat="${cat}" aria-label="Ver todo: ${t}">Ver todo</button>` : ''}</div>`;
  const tope = (t, a = 'productos') => `<header class="tope"><button class="redondo" data-a="atras" data-a-donde="${a}" aria-label="Volver">${icono('atras')}</button><h1 tabindex="-1">${t}</h1></header>`;
  const pasos = (n, a, k = '') => `<div class="pasos"><button data-a="${a}" data-k="${esc(k)}" data-dif="-1" aria-label="Quitar uno">${icono(a === 'linea' && n === 1 ? 'basura' : 'menos')}</button><span class="num">${n}</span><button data-a="${a}" data-k="${esc(k)}" data-dif="1" aria-label="Agregar uno">${icono('mas')}</button></div>`;
  const fotosCombo = c => `<div class="combo-foto ${c.items.length === 2 ? 'dos' : ''}">${c.items.map(([id]) => img(id)).join('')}</div>`;
  const qrSvg = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }); };
  const aNota = t => `<p class="gana">${icono('estrella')}<span>${t}</span></p>`;

  /* ---------- Pantallas ---------- */
  const V = {};

  V.entrar = () => `<div class="entrada en-marca">
    <div class="entrada-foto"><b>${esc(T.cfg().nombre)}</b>${img(T.proto().hero, '', 'fetchpriority="high"')}</div>
    <form class="entrada-hoja" data-f="entrar" novalidate>
      <h1 tabindex="-1">Entra con tu correo</h1>
      <p>¿Primera vez? Creamos tu cuenta al momento, sin contraseña.</p>
      <label class="campo"><span>Correo electrónico</span>
        <input id="correo" type="email" inputmode="email" autocomplete="email" autocapitalize="none" placeholder="nombre@correo.com" aria-describedby="e-correo">
        <small class="error" id="e-correo" role="alert"></small></label>
      <button class="boton ancho">Continuar</button>
      <a class="enlace" href="panel.html" target="_blank">Soy el restaurante: abrir el panel</a>
    </form></div>`;

  /* La portada usa siempre las mismas piezas; cada diseño las ordena a su manera */
  V.productos = () => {
    const p = T.proto(), pts = miles(T.cuenta().puntos);
    const fila = `<div class="cab-fila"><strong>${esc(T.cfg().nombre)}</strong>
        <a class="pts num" href="#cuenta" aria-label="Tienes ${pts} puntos. Ver mi cuenta">${icono('estrella')}${pts}</a>
        <a class="redondo velo" href="#escanear" aria-label="Escanear QR para sumar puntos">${icono('qr')}</a></div>`;
    const h1 = `<h1 tabindex="-1">${p.lema}</h1>`;
    const busca = `<div class="busca">${icono('buscar')}<input id="busca" type="search" placeholder="${p.buscar}" aria-label="Buscar en el menú" value="${esc(ui.busca)}" autocomplete="off"></div>`;
    const chips = `<div class="chips" role="group" aria-label="Categorías">${[{ id: 'todo', nombre: 'Todo' }, ...MENU.categorias].map(c => `<button data-a="cat" data-cat="${c.id}" aria-pressed="${ui.cat === c.id}">${p.iconos ? icono(p.iconos[c.id] || 'productos') : ''}${c.nombre}</button>`).join('')}</div>`;
    const cab = (x, c = 'en-marca') => `<header class="cab inicio ${c}">${x}</header>`;
    const orden = {
      casa: () => cab(fila + h1) + busca + chips,
      cuenco: () => cab(fila, '') + chips + h1 + busca,
      cafe: () => cab(fila + h1, '') + busca + chips,
      brasa: () => cab(fila + h1) + busca + chips,
    };
    return `${orden[p.forma]()}${cerrado()}<div id="lista">${lista()}</div>`;
  };

  const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function lista() {
    const q = llano(ui.busca.trim());
    if (q) {
      const nomCat = Object.fromEntries(MENU.categorias.map(c => [c.id, c.nombre]));
      const r = MENU.productos.filter(p => q.split(/\s+/).every(w => llano(`${p.nombre} ${p.desc} ${nomCat[p.cat]}`).includes(w.length > 4 ? w.replace(/s$/, '') : w)));
      return r.length ? titulo(r.length === 1 ? '1 resultado' : `${r.length} resultados`) + `<ul class="rejilla">${r.map(p => tarjeta(p)).join('')}</ul>`
        : `<div class="vacio">${img(T.proto().hero)}<h2>No encontramos “${esc(ui.busca.trim())}”</h2><p>Prueba con otra palabra o mira todo el menú.</p><button class="boton tinte" data-a="limpiar">Ver todo el menú</button></div>`;
    }
    if (ui.cat !== 'todo') {
      const c = MENU.categorias.find(x => x.id === ui.cat);
      return titulo(c.nombre) + `<ul class="rejilla">${MENU.productos.filter(p => p.cat === c.id).map(p => tarjeta(p)).join('')}</ul>`;
    }
    return titulo('Los más pedidos') + `<ul class="fila alta">${MENU.populares.map(id => tarjeta(T.articulo(id), true)).join('')}</ul>` +
      MENU.categorias.map(c => titulo(c.nombre, c.id) + `<ul class="fila">${MENU.productos.filter(p => p.cat === c.id).slice(0, T.proto().porSeccion).map(p => tarjeta(p)).join('')}</ul>`).join('');
  }

  const contenido = c => c.items.map(([id, n]) => `${n > 1 ? n + ' ' : ''}${T.articulo(id).nombre}`).join(', ');
  V.promociones = () => `<header class="cab baja en-marca"><h1 tabindex="-1">${T.proto().lemaCombos || 'Combos que rinden más'}</h1><p>Pide todo junto y paga menos que por separado.</p></header>
    <div class="combos">${MENU.combos.map(c => `<article class="combo"><a href="#producto-${c.id}">${fotosCombo(c)}
      <div class="combo-txt"><h2>${c.nombre}</h2><p>${c.para}: ${contenido(c)}.</p></div></a>
      <div class="combo-pie num"><div><b>${precio(c.precio)}</b><s><span class="oculto">Por separado </span>${precio(c.aparte)}</s><small>Ahorras ${precio(c.aparte - c.precio)}</small></div>
      <button class="boton chico" data-a="sumar" data-id="${c.id}" aria-label="Agregar ${c.nombre} al pedido" ${T.agotado(c.id) ? 'disabled' : ''}>${T.agotado(c.id) ? 'Agotado' : 'Agregar'}</button></div></article>`).join('')}</div>`;

  const unitario = p => T.cent(p.precio) + T.extrasDe(p).filter(e => ui.extras.includes(e[0])).reduce((s, e) => s + T.cent(e[1]), 0);
  V.producto = id => {
    const p = T.articulo(id); if (!p) return V.productos();
    const ex = T.extrasDe(p), pts = T.cfg().puntosPorDolar;
    return `<div class="det-foto en-marca"><div class="det-barra"><button class="redondo" data-a="atras" data-a-donde="${p.items ? 'promociones' : 'productos'}" aria-label="Volver">${icono('atras')}</button>${botonFav(id)}</div>
      ${p.items ? fotosCombo(p) : img(id, p.nombre, 'fetchpriority="high"')}</div>
    <div class="det"><div class="det-nom"><h1 tabindex="-1">${p.nombre}</h1><b class="num">${precio(p.precio)}</b></div>
      <p>${p.desc}</p>${aNota(`Cada $1 suma ${pts} puntos en compras desde ${corto(minimo())}`)}
      ${p.items ? `<span class="leyenda">Qué trae</span><ul class="lista">${p.items.map(([i, n]) => `<li>${img(i)}<span class="crece">${T.articulo(i).nombre}</span><b class="num">${n}</b></li>`).join('')}</ul>` : ''}
      ${ex.length ? `<span class="leyenda">¿Le agregamos algo?</span><div class="lista">${ex.map(([n, $$]) => `<label class="extra"><input type="checkbox" data-extra="${n}" ${ui.extras.includes(n) ? 'checked' : ''}><i>${icono('listo')}</i><span class="crece">${n}</span><span class="num">${$$ ? '+' + precio($$) : 'Sin costo'}</span></label>`).join('')}</div>` : ''}
      <label class="campo"><span class="leyenda">Nota para la cocina</span><textarea id="nota" maxlength="120" placeholder="Por ejemplo: sin cebolla">${esc(ui.nota)}</textarea></label></div>`;
  };
  const pieProducto = id => T.agotado(id) ? '<div class="pie"><button class="boton solo" disabled>Agotado por ahora</button></div>' : `<div class="pie">${pasos(ui.cant, 'cant')}<button class="boton" data-a="agregar" data-id="${id}"><span>Agregar</span><span class="num">${dinero(unitario(T.articulo(id)) * ui.cant)}</span></button></div>`;

  /* ---------- Carrito y WhatsApp ---------- */
  const cuponesPedido = () => T.cuponesActivos().filter(c => !ui.sinCupon.includes(c.codigo));
  V.carrito = () => {
    const { carrito, entrega: e } = T.d;
    if (!carrito.length) return tope('Tu pedido') + `<div class="vacio">${img(T.proto().hero)}<h2>Todavía no hay nada aquí</h2><p>Agrega platos del menú y envía tu pedido.</p><a class="boton" href="#productos">Ver el menú</a></div>`;
    const sub = T.subtotal(), pts = T.puntosPor(sub), cup = T.cuponesActivos();
    return tope('Tu pedido') + `<div class="sub con-pie">
      <ul class="lista">${carrito.map(l => { const p = T.articulo(l.id); return `<li class="linea-ped">${img(p.items ? p.items[0][0] : p.id)}<div class="crece"><strong>${p.nombre}</strong>${[...l.extras, l.nota].filter(Boolean).map(x => `<small>${esc(x)}</small>`).join('')}${T.agotado(l.id) ? '<small class="error">Se agotó. Quítalo para poder pedir.</small>' : ''}<b class="num">${dinero(T.precioLinea(l))}</b></div>${pasos(l.n, 'linea', l.k)}</li>`; }).join('')}</ul>
      <p class="aviso">${icono('estrella')}<span>${pts ? `Este pedido suma <b>${miles(pts)} puntos</b>.` : `Te faltan <b>${dinero(minimo() - sub)}</b> para que este pedido sume puntos.`}</span></p>
      ${cup.length ? `<section class="bloque"><h2>Tus cupones</h2><div class="lista">${cup.map(c => `<label class="extra"><input type="checkbox" data-cupon="${c.codigo}" ${ui.sinCupon.includes(c.codigo) ? '' : 'checked'}><i>${icono('listo')}</i>${img(c.producto)}<span class="crece">${T.articulo(c.producto).nombre} gratis</span></label>`).join('')}</div></section>` : ''}
      <section class="bloque"><h2>¿Cómo lo quieres?</h2>
        <div class="segmento">${[['recoger', 'Paso por él', 'tienda'], ['domicilio', 'A domicilio', 'moto']].map(([k, t, i]) => `<button data-a="entrega" data-m="${k}" aria-pressed="${e.modo === k}">${icono(i)}${t}</button>`).join('')}</div>
        ${e.modo === 'domicilio' ? `<label class="campo"><span>Dirección</span><textarea id="direccion" autocomplete="street-address" placeholder="Calle, edificio, apartamento y una referencia" aria-describedby="e-dir">${esc(e.direccion)}</textarea><small class="error" id="e-dir" role="alert"></small></label>` : ''}
        <label class="campo"><span>¿A nombre de quién?</span><input id="nombre" autocomplete="name" placeholder="Tu nombre" value="${esc(e.nombre)}" aria-describedby="e-nom"><small class="error" id="e-nom" role="alert"></small></label></section>
      <div class="cuentas num"><div><span>Comida</span><span>${dinero(sub)}</span></div>${T.envio() ? `<div><span>Envío</span><span>${dinero(T.envio())}</span></div>` : ''}<div class="total"><span>Total</span><span>${dinero(sub + T.envio())}</span></div></div></div>`;
  };
  const enlacePedido = () => T.enlace(T.textoPedido(ui.codigoPedido, cuponesPedido()));
  const pieCarrito = () => T.d.carrito.length ? `<div class="pie col"><p class="error" id="e-enviar" role="alert"></p><button class="boton" data-a="enviar">Enviar pedido al restaurante</button><a class="boton tinte" id="wa" target="_blank" rel="noopener" href="${esc(enlacePedido())}">${icono('whatsapp')}Pedir por WhatsApp</a></div>` : '';

  const FIN = { recoger: 'Listo para recoger', domicilio: 'Va en camino' };
  const estadoPed = p => ({ abierto: 'Recibido', preparando: 'En preparación', finalizado: FIN[p.modo], cancelado: 'Cancelado' })[p.estado];
  const horaDe = t => new Date(t).toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit' });
  V.pedido = cod => {
    const p = T.cuenta().pedidos.find(x => x.codigo.toLowerCase() === cod.toLowerCase()); if (!p) return V.cuenta();
    const i = ['abierto', 'preparando', 'finalizado'].indexOf(p.estado), wa = p.canal !== 'app';
    const puntos = p.estado === 'cancelado' ? 'Este pedido no suma puntos' : p.pts ? `<strong>${p.listo ? 'Sumaste' : 'Vas a sumar'} ${miles(p.pts)} puntos</strong>` : `Pedido menor a ${corto(minimo())}: no suma puntos`;
    return tope(`Pedido ${p.codigo}`, 'cuenta') + `<div class="sub">
      <div class="cobro"><h2 class="num">${dinero(p.total)}</h2><p>${esc(p.resumen)}</p>${puntos}</div>
      ${p.estado === 'cancelado' ? `<p class="aviso">${icono('cerrar')}<span>El restaurante canceló este pedido${p.motivo ? `: ${esc(p.motivo)}` : ''}.</span></p>` : i >= 0 ? `<section class="bloque"><h2>Tu pedido</h2><ol class="lista marcha">${[['Recibido', p.fecha], ['En preparación', p.preparando], [FIN[p.modo], p.finalizado]].map(([t, h], k) => `<li class="${k < i || i === 2 ? 'hecho' : k === i ? 'ahora' : ''}" ${k === i ? 'aria-current="step"' : ''}><i>${icono('listo')}</i><span class="crece">${t}</span>${k <= i && h ? `<small class="num">${horaDe(h)}</small>` : ''}</li>`).join('')}</ol>
        ${p.pts && !p.listo ? '<p class="nota" style="margin-top:10px">Los puntos se suman solos cuando el restaurante termine tu pedido.</p>' : ''}
        ${p.pendiente ? '<p class="nota" style="margin-top:10px">Todavía no llega al panel del restaurante. Lo seguimos intentando.</p>' : Red.App.modo === 'navegador' ? '<p class="nota" style="margin-top:10px">Demostración: el pedido llega al panel abierto en este mismo navegador.</p>' : ''}</section>` : ''}
      ${p.listo || p.estado === 'finalizado' || p.estado === 'cancelado' || !wa ? '' : `<section class="bloque"><h2>Por WhatsApp</h2><ul class="lista">
        <li>${icono('whatsapp')}<span class="crece">Toca <b>Enviar</b> en WhatsApp para que el restaurante reciba tu mensaje.</span></li></ul></section>`}
      <div class="bloque">${p.listo || p.estado === 'finalizado' || p.estado === 'cancelado' ? '' : `<a class="boton ancho tinte" target="_blank" rel="noopener" href="${esc(T.enlace(p.texto))}">${icono('whatsapp')}${wa ? 'Abrir WhatsApp otra vez' : 'Escribir por WhatsApp'}</a>`}
      <a class="enlace" style="margin-top:12px" href="#productos">Volver al menú</a></div></div>`;
  };

  /* ---------- Cuenta ---------- */
  const selector = () => `<section class="protos-sec">${titulo('Versiones')}<p class="nota cuerpo">Toca una y toda la app cambia de diseño, menú y fotos.</p>
    <ul class="fila protos">${PROTOS.map(p => { const c = T.cfg(p), si = p.id === T.proto().id; return `<li><button class="proto" data-a="proto" data-id="${p.id}" aria-pressed="${si}">
      <span class="mini" data-tema="${c.tema}" data-mini="${p.forma}" aria-hidden="true"><b>${esc(c.nombre)}</b>${img(p.hero)}<i></i><i></i></span>
      <strong>${esc(c.nombre)}</strong><small>${si ? 'Lo estás viendo' : p.tipo}</small></button></li>`; }).join('')}</ul></section>`;
  V.cuenta = () => {
    const c = T.cuenta(), premios = [...T.cfg().premios].sort((a, b) => a.puntos - b.puntos);
    const meta = premios.find(p => p.puntos > c.puntos), curso = T.enCurso(), pend = c.pedidos.filter(p => !p.listo && p.pts && p.estado !== 'cancelado' && !curso.includes(p)), cup = T.cuponesActivos();
    const favs = c.favoritos.map(T.articulo).filter(Boolean);
    return `<header class="cab baja en-marca"><div class="cab-fila"><h1 tabindex="-1" style="margin:0;flex:1;font-size:25px">Mi cuenta</h1></div>
        <p style="margin-top:4px;overflow-wrap:anywhere">${esc(c.correo)}</p>
        <div class="saldo"><div><b class="num">${miles(c.puntos)}</b><span>puntos</span></div><a class="boton claro chico" href="#escanear">${icono('qr')}Escanear QR</a></div>
        ${meta ? `<div class="barra"><i style="width:${Math.max(3, Math.round(c.puntos / meta.puntos * 100))}%"></i></div><p class="meta">Te faltan ${miles(meta.puntos - c.puntos)} puntos para: ${T.articulo(meta.producto).nombre} gratis</p>` : '<p class="meta">Ya te alcanza para cualquier premio.</p>'}</header>
      ${selector()}
      ${curso.length ? `<section class="bloque cuerpo"><h2>Pedidos en curso</h2><ul class="lista">${curso.map(p => `<li><a href="#pedido-${p.codigo}" class="crece"><strong>Pedido ${p.codigo}</strong><small>${estadoPed(p)}</small></a>${icono('sigue')}</li>`).join('')}</ul></section>` : ''}
      ${pend.length ? `<section class="bloque cuerpo"><h2>Puntos por sumar</h2><ul class="lista">${pend.map(p => `<li><a href="#pedido-${p.codigo}" class="crece"><strong>Pedido ${p.codigo}</strong><small>Escanea el QR que llega con tu pedido</small></a><b class="num">+${miles(p.pts)}</b></li>`).join('')}</ul></section>` : ''}
      ${cup.length ? `<section class="bloque cuerpo"><h2>Tus cupones</h2><div class="lista">${cup.map(x => `<button data-a="cupon" data-c="${x.codigo}">${img(x.producto)}<span class="crece"><strong>${T.articulo(x.producto).nombre} gratis</strong><small>Muéstralo en caja o úsalo en tu próximo pedido</small></span>${icono('sigue')}</button>`).join('')}</div></section>` : ''}
      ${titulo('Cambia tus puntos')}<ul class="fila">${premios.map(p => { const a = T.articulo(p.producto), si = c.puntos >= p.puntos; return `<li class="premio">${img(a.id)}<h3>${a.nombre}</h3><span class="num">${miles(p.puntos)} puntos</span><button class="boton chico" data-a="canjear" data-id="${a.id}" ${si ? '' : 'disabled'} aria-label="Canjear ${a.nombre}">${si ? 'Canjear' : `Faltan ${miles(p.puntos - c.puntos)}`}</button></li>`; }).join('')}</ul>
      <section class="bloque cuerpo" style="margin-top:12px"><h2>Movimientos</h2>${c.historial.length ? `<ul class="lista hist">${c.historial.slice(0, 8).map(h => `<li><span class="crece">${esc(h.detalle)}<small class="num">${fecha(h.fecha)}${h.monto ? `, ${dinero(h.monto)}` : ''}</small></span><b class="${h.pts > 0 ? 'gano' : ''}">${h.pts > 0 ? '+' : '−'}${miles(Math.abs(h.pts))}</b></li>`).join('')}</ul>` : `<p class="nota">Aquí verás los puntos que sumas y los que cambias.</p>`}</section>
      ${favs.length ? titulo('Tus favoritos').replace('class="titulo"', 'class="titulo" style="margin-top:28px"') + `<ul class="fila">${favs.map(p => p.items ? `<li class="premio">${img(p.items[0][0])}<h3>${p.nombre}</h3><span class="num">${precio(p.precio)}</span><a class="boton chico" href="#producto-${p.id}">Ver combo</a></li>` : tarjeta(p)).join('')}</ul>` : ''}
      <section class="bloque cuerpo"><h2>Para el restaurante</h2><div class="lista">
        <a href="panel.html?p=${T.proto().id}" target="_blank">${icono('pedidos')}<span class="crece">Panel: pedidos, facturas e inventario</span>${icono('sigue')}</a>
        <a href="#caja">${icono('tienda')}<span class="crece">Caja: crear QR de puntos</span>${icono('sigue')}</a>
        <a href="#demo">${icono('ajustes')}<span class="crece">Personalizar la demo</span>${icono('sigue')}</a></div></section>
      <div class="cuerpo" style="margin-top:14px"><button class="enlace" data-a="salir">${icono('salir')}Cerrar sesión</button></div>`;
  };

  /* ---------- Escáner ---------- */
  V.escanear = () => `<div class="escaner"><header class="tope"><button class="redondo velo" data-a="atras" data-a-donde="cuenta" aria-label="Volver">${icono('atras')}</button><h1 tabindex="-1">Escanear QR</h1></header>
    <div class="visor" id="visor"></div>
    <div class="esc-pie"><p id="esc-guia">Pide en caja el QR de tu compra, o busca el que llega con tu pedido.</p><div class="esc-error" id="esc-error" role="alert"></div>
      <div id="esc-acc">${accionesEsc()}</div></div></div>`;
  const accionesEsc = () => `<div class="dos-btn"><label class="boton velo" tabindex="0" role="button">${icono('imagen')}Subir foto<input class="oculto" id="foto-qr" type="file" accept="image/*" tabindex="-1"></label><button class="boton velo" data-a="teclear">${icono('teclado')}Escribir código</button></div>
      <button class="boton velo ancho" style="margin-top:10px" data-a="simular">Demo: simular compra de $18.50</button>`;
  let flujo = null, vuelta = 0;
  const lienzo = document.createElement('canvas'), ctx = lienzo.getContext('2d', { willReadFrequently: true });
  const apagar = () => { vuelta++; flujo?.getTracks().forEach(t => t.stop()); flujo = null; };
  const apagada = (h, p, b = 'Activar cámara') => { const v = $('#visor'); if (v) v.innerHTML = `<div class="apagada"><h2>${h}</h2><p>${p}</p>${b ? `<button class="boton claro" data-a="camara">${icono('camara')}${b}</button>` : ''}</div>`; };
  function decodificar(fuente, w, h, max = 640) {
    const k = Math.min(1, max / Math.max(w, h)); lienzo.width = Math.round(w * k); lienzo.height = Math.round(h * k);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.drawImage(fuente, 0, 0, lienzo.width, lienzo.height);
    return jsQR(ctx.getImageData(0, 0, lienzo.width, lienzo.height).data, lienzo.width, lienzo.height)?.data || '';
  }
  async function camara() {
    apagar(); const mia = vuelta;
    if (!navigator.mediaDevices?.getUserMedia) return apagada('La cámara no está disponible aquí', 'Abre la app en el navegador del teléfono, sube una foto del QR o escribe el código.', '');
    apagada('Abriendo la cámara', 'Si el teléfono pide permiso, toca Permitir.', '');
    let s;
    try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); }
    catch (e) {
      if (mia !== vuelta) return;
      return e.name === 'NotFoundError' ? apagada('No encontramos una cámara', 'Sube una foto del QR o escribe el código que aparece debajo.', '')
        : apagada('No se pudo usar la cámara', 'Revisa el permiso de cámara del navegador. También puedes subir una foto del QR o escribir el código.', 'Intentar otra vez');
    }
    if (mia !== vuelta || !$('#visor')) return s.getTracks().forEach(t => t.stop());
    flujo = s;
    $('#visor').innerHTML = '<video playsinline muted autoplay></video><div class="mira"></div>';
    const v = $('#visor video'); v.srcObject = s; v.play().catch(() => {});
    let ultimo = '';
    const leer = () => {
      if (mia !== vuelta) return;
      if (v.readyState >= 2 && v.videoWidth) {
        const t = decodificar(v, v.videoWidth, v.videoHeight);
        if (t && t !== ultimo) { ultimo = t; if (sumar(t)) return; }
      }
      setTimeout(leer, 140);
    };
    leer();
  }
  function sumar(texto) {
    const r = T.reclamar(texto), e = $('#esc-error');
    if (r.error) { if (e) e.textContent = r.error; navigator.vibrate?.(60); return false; }
    apagar(); navigator.vibrate?.([40, 60, 90]); celebrar(r); return true;
  }
  function celebrar(r) {
    const foto = T.proto().hero;
    logro.innerHTML = `<div class="en-marca">${img(foto, '', '')}<b class="num" aria-hidden="true">+${quieto ? miles(r.pts) : 0}</b><h2><span class="oculto">${miles(r.pts)} </span>puntos sumados</h2>
      <p>Por tu compra de ${dinero(r.centavos)}. Ahora tienes ${miles(T.cuenta().puntos)} puntos.</p>
      <button class="boton claro" data-a="logro" data-ir="cuenta">Ver mis premios</button><button class="boton" data-a="logro" data-ir="productos">Volver al menú</button></div>`;
    logro.showModal();
    if (quieto) return;
    const b = $('b', logro), t0 = performance.now() + 250;
    const id = setInterval(() => { const k = Math.min(1, Math.max(0, (performance.now() - t0) / 900)); b.textContent = '+' + miles(Math.round(r.pts * (1 - (1 - k) ** 4))); if (k === 1) clearInterval(id); }, 16);
  }

  /* ---------- Caja del restaurante ---------- */
  V.caja = () => {
    const c = ui.caja, pend = (T.cuenta()?.pedidos || []).filter(p => !p.listo && p.pts && p.estado !== 'cancelado');
    if (c.codigo) {
      const q = T.leerCodigo(c.codigo), pts = T.puntosPor(q.centavos);
      return tope('QR para el cliente', 'caja').replace('data-a="atras"', 'data-a="otro-cobro"') + `<div class="sub"><div class="cobro"><h2 class="num">${dinero(q.centavos)}</h2><p>${q.pedido ? `Pedido ${q.pedido}, ` : ''}suma ${miles(pts)} puntos</p>
        <div class="qr" role="img" aria-label="Código QR de la compra">${qrSvg(c.codigo)}</div><p class="codigo">${c.codigo}</p></div>
        <p class="nota" style="margin:14px 4px">El cliente lo escanea desde su teléfono. Sirve una sola vez. Para WhatsApp, imprímelo o pégalo en la bolsa.</p>
        <button class="boton ancho" data-a="otro-cobro">Hacer otro cobro</button>
        ${T.cuenta() ? '<button class="boton ancho tinte" style="margin-top:10px" data-a="usar-aqui">Demo: escanearlo con este teléfono</button>' : ''}</div>`;
    }
    return tope('Caja', 'cuenta') + `<form class="sub" data-f="caja" novalidate><p class="nota" style="margin-bottom:18px">Esta pantalla es del restaurante. Ábrela en otro teléfono o en la computadora de la caja.</p>
      <div class="segmento">${[['local', 'Compra aquí'], ['whatsapp', 'Pedido WhatsApp']].map(([k, t]) => `<button type="button" data-a="tipo" data-m="${k}" aria-pressed="${c.tipo === k}">${t}</button>`).join('')}</div>
      ${c.tipo === 'whatsapp' ? `${pend.length ? `<div class="lista" style="margin-bottom:18px">${pend.map(p => `<button type="button" data-a="pend" data-c="${p.codigo}"><span class="crece"><strong>Pedido ${p.codigo}</strong><small>Hecho desde este teléfono</small></span><b class="num">${dinero(p.centavos)}</b></button>`).join('')}</div>` : ''}
        <label class="campo"><span>Número de pedido</span><input id="c-pedido" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="Las 4 letras del mensaje" value="${esc(c.pedido)}" aria-describedby="e-ped"><small class="error" id="e-ped" role="alert"></small></label>` : ''}
      <label class="campo"><span>Total de la comida</span><input id="c-total" inputmode="decimal" autocomplete="off" placeholder="0.00" value="${esc(c.total)}" aria-describedby="e-tot"><small>Desde ${corto(minimo())} suma puntos. No incluyas el envío.</small><small class="error" id="e-tot" role="alert"></small></label>
      <button class="boton ancho">${icono('qr')}Crear QR</button></form>`;
  };

  /* ---------- Personalizar ---------- */
  V.demo = () => { const c = T.cfg(); return tope('Personalizar la demo', 'cuenta') + `<div class="sub"><p class="nota" style="margin-bottom:18px">Ponle el nombre y el color del restaurante a esta versión antes de mostrarla.</p>
      <label class="campo"><span>Nombre del restaurante</span><input id="a-nombre" maxlength="28" value="${esc(c.nombre)}"></label>
      <span class="leyenda" style="display:block;margin-bottom:10px">Color</span><div class="colores" style="margin-bottom:22px">${['rojo', 'azul', 'pizarra', 'verde', 'naranja', 'carbon'].map(t => `<button data-a="tema" data-t="${t}" data-tema="${t}" aria-pressed="${c.tema === t}" aria-label="${t === 'carbon' ? 'carbón' : t}">${icono('listo')}</button>`).join('')}</div>
      <label class="campo"><span>WhatsApp del restaurante</span><input id="a-whatsapp" inputmode="tel" placeholder="50760000000" value="${esc(c.whatsapp)}"><small>Con código de país. Si lo dejas vacío, WhatsApp pregunta a quién enviarlo.</small></label>
      <div class="par"><label class="campo"><span>Compra mínima ($)</span><input id="a-compraMinima" inputmode="decimal" value="${esc(c.compraMinima)}"></label><label class="campo"><span>Puntos por $1</span><input id="a-puntosPorDolar" inputmode="numeric" value="${esc(c.puntosPorDolar)}"></label></div>
      <p class="nota" id="a-estado" role="status">Los cambios se guardan solos.</p>
      <claude-share></claude-share>
      <button class="enlace" style="margin-top:16px" data-a="reiniciar">${icono('basura')}Empezar la demo de cero</button></div>`; };

  /* ---------- Pintar y navegar ---------- */
  const TABS = ['productos', 'promociones', 'cuenta'];
  let actual = '';
  let pila = []; // pantallas visitadas, para que Volver no se salga de la app
  function ruta() {
    const [v, ...r] = decodeURIComponent(location.hash.slice(1)).split('-'), id = r.join('-');
    if (!T.cuenta()) return [v === 'caja' ? 'caja' : 'entrar', ''];
    if (!V[v] || v === 'entrar') return ['productos', ''];
    if (v === 'producto' && !T.articulo(id)) return ['productos', ''];
    return [v, id];
  }
  function pie(v, id) {
    const conPie = v === 'producto' ? pieProducto(id) : v === 'carrito' ? pieCarrito() : '';
    const n = T.unidades(), nav = TABS.includes(v), curso = nav && !n && T.enCurso()[0];
    app.classList.toggle('sin-nav', !nav); app.classList.toggle('con-carrito', nav && (n > 0 || !!curso));
    $('#pie').innerHTML = conPie || (nav ? `${n ? `<a class="ver" href="#carrito"><i class="num">${n}</i><span>Ver pedido</span><span class="num" style="flex:none">${dinero(T.subtotal())}</span></a>` : curso ? `<a class="ver" href="#pedido-${curso.codigo}"><i>${icono('reloj')}</i><span>Pedido ${curso.codigo}</span><span style="flex:none">${estadoPed(curso)}</span></a>` : ''}
      <nav class="nav" aria-label="Secciones">${[['productos', 'Productos'], ['promociones', 'Promociones'], ['cuenta', 'Cuenta']].map(([k, t]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${icono(k)}${t}</a>`).join('')}</nav>` : '');
  }
  function marca() {
    const c = T.cfg(); Object.assign(document.documentElement.dataset, { tema: c.tema, forma: T.proto().forma });
    $('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--marca').trim();
  }
  /* Repinta la pantalla actual sin perder el scroll ni el foco */
  function repintar() {
    const [v, id] = ruta(), f = document.activeElement, y = vista.scrollTop;
    const pista = f?.id ? `#${CSS.escape(f.id)}` : f?.dataset?.a ? Object.entries(f.dataset).filter(([k]) => /^(a|id|k|dif|m|cat|t)$/.test(k)).map(([k, x]) => `[data-${k}="${CSS.escape(x)}"]`).join('') : '';
    vista.innerHTML = V[v](id); pie(v, id); vista.scrollTop = y;
    if (pista) document.querySelector(pista)?.focus({ preventScroll: true });
  }
  function mostrar() {
    const [v, id] = ruta(), clave = v + id;
    if (pila.at(-2) === clave) pila.pop(); else if (pila.at(-1) !== clave) pila.push(clave);
    if (actual) ui.scroll[actual] = vista.scrollTop;
    apagar();
    if (v === 'producto' && clave !== actual) Object.assign(ui, { cant: 1, extras: [], nota: '' });
    if (v !== 'caja') ui.caja.codigo = '';
    const pintar = () => {
      vista.innerHTML = V[v](id); pie(v, id);
      vista.scrollTop = TABS.includes(v) ? ui.scroll[clave] || 0 : 0;
      if (actual) $('h1', vista)?.focus({ preventScroll: true });
      actual = clave;
      if (v === 'escanear') pideCamara ? camara() : apagada('Apunta al QR de tu compra', 'Usamos la cámara solo para leer el código.');
      pideCamara = false;
    };
    const elegido = foto; foto = null;
    if (!document.startViewTransition || quieto || document.hidden || !actual) return pintar();
    if (elegido && v === 'producto') elegido.style.viewTransitionName = 'plato';
    const t = document.startViewTransition(() => { if (elegido) elegido.style.viewTransitionName = ''; pintar(); });
    const seguro = setTimeout(() => t.skipTransition(), 400); // si el teléfono se traba, muestra la pantalla sin animación
    t.updateCallbackDone.finally(() => clearTimeout(seguro)).catch(() => {});
    t.ready.catch(() => {}); t.finished.catch(() => {});
  }
  let foto = null, pideCamara = false;
  const ir = h => { if (location.hash === '#' + h) mostrar(); else location.hash = h; };
  let reloj;
  function avisar(t) { toast.innerHTML = icono('estrella'); toast.append(t); toast.classList.add('on'); clearTimeout(reloj); reloj = setTimeout(() => toast.classList.remove('on'), 2600); }
  const abrirHoja = h => { hoja.innerHTML = h; hoja.showModal(); };
  const cerrarHoja = () => hoja.close();

  function verCupon(cod) {
    const c = T.cuenta().cupones.find(x => x.codigo === cod), a = T.articulo(c.producto);
    abrirHoja(`<h2>${a.nombre} gratis</h2><p>Muestra este código en caja.</p><div class="qr" role="img" aria-label="Código QR del cupón">${qrSvg('CUPON-' + cod)}</div><p class="codigo" style="margin:12px 0 0;color:inherit">${cod}</p>
      <div class="botones"><button class="boton" data-a="usado" data-c="${cod}">Ya lo usé</button><button class="boton tinte" data-a="cerrar">Guardar para después</button></div>`);
  }

  /* ---------- Acciones ---------- */
  const A = {
    atras: b => (pila.length > 1 ? history.back() : ir(b.dataset.aDonde)),
    fav: b => { const si = T.favorito(b.dataset.id); document.querySelectorAll(`.fav[data-id="${b.dataset.id}"]`).forEach(x => x.setAttribute('aria-pressed', si)); avisar(si ? 'Guardado en tus favoritos' : 'Quitado de tus favoritos'); },
    sumar: b => { if (T.agotado(b.dataset.id)) return repintar(); T.agregar(b.dataset.id); pie(...ruta()); avisar(`${T.articulo(b.dataset.id).nombre}: agregado a tu pedido`); },
    cat: b => {
      ui.cat = b.dataset.cat; ui.busca = ''; $('#busca').value = '';
      document.querySelectorAll('.chips button').forEach(x => { const si = x.dataset.cat === ui.cat; x.setAttribute('aria-pressed', si); if (si) $('.chips').scrollTo({ left: x.offsetLeft - 60, behavior: quieto ? 'auto' : 'smooth' }); });
      $('#lista').innerHTML = lista();
      const y = $('#lista').offsetTop - $('.chips').offsetHeight; if (vista.scrollTop > y) vista.scrollTop = y;
    },
    limpiar: () => { ui.busca = ''; ui.cat = 'todo'; repintar(); $('#busca').focus({ preventScroll: true }); },
    cant: b => { ui.cant = Math.min(20, Math.max(1, ui.cant + +b.dataset.dif)); const d = b.dataset.dif; pie(...ruta()); $(`#pie [data-dif="${d}"]`).focus(); },
    agregar: b => { const n = ui.cant, p = T.articulo(b.dataset.id); T.agregar(p.id, n, [...ui.extras], ui.nota); avisar(`${p.nombre}: agregado a tu pedido`); A.atras({ dataset: { aDonde: p.items ? 'promociones' : 'productos' } }); },
    enviar: b => enviarDirecto(b),
    linea: b => { T.cantidad(b.dataset.k, +b.dataset.dif); repintar(); },
    entrega: b => { T.d.entrega.modo = b.dataset.m; T.guardar(); repintar(); },
    canjear: b => {
      const p = T.cfg().premios.find(x => x.producto === b.dataset.id), a = T.articulo(b.dataset.id);
      abrirHoja(`${img(a.id, '', '')}<h2>¿Cambiar ${miles(p.puntos)} puntos?</h2><p>Te llevas ${a.nombre} gratis y te quedan ${miles(T.cuenta().puntos - p.puntos)} puntos.</p><div class="botones"><button class="boton" data-a="canje-si" data-id="${a.id}">Sí, cambiar</button><button class="boton tinte" data-a="cerrar">Ahora no</button></div>`);
    },
    'canje-si': b => { const c = T.canjear(b.dataset.id); cerrarHoja(); repintar(); if (c) verCupon(c.codigo); },
    cupon: b => verCupon(b.dataset.c),
    usado: b => { T.cuenta().cupones.find(x => x.codigo === b.dataset.c).usado = true; T.guardar(); cerrarHoja(); repintar(); avisar('Cupón usado. ¡Buen provecho!'); },
    cerrar: cerrarHoja,
    salir: () => { T.salir(); Object.assign(ui, { cat: 'todo', busca: '', scroll: {} }); pila = []; history.replaceState(null, '', '#entrar'); mostrar(); },
    camara,
    teclear: () => { $('#esc-acc').innerHTML = `<form data-f="codigo"><input type="text" id="codigo" autocomplete="off" autocapitalize="characters" aria-label="Código de la compra" placeholder="Código bajo el QR"><button class="boton claro">Sumar</button></form>`; $('#codigo').focus(); },
    simular: () => sumar(T.crearCodigo(1850)),
    logro: b => { logro.close(); ir(b.dataset.ir); },
    tipo: b => { ui.caja.tipo = b.dataset.m; repintar(); },
    pend: b => { const p = T.cuenta().pedidos.find(x => x.codigo === b.dataset.c); Object.assign(ui.caja, { pedido: p.codigo, total: (p.centavos / 100).toFixed(2) }); ui.caja.codigo = T.crearCodigo(p.centavos, p.codigo); repintar(); vista.scrollTop = 0; },
    'otro-cobro': () => { Object.assign(ui.caja, { codigo: '', total: '', pedido: '' }); repintar(); vista.scrollTop = 0; },
    'usar-aqui': () => { const r = T.reclamar(ui.caja.codigo); r.error ? avisar(r.error) : celebrar(r); },
    proto: b => {
      if (b.dataset.id === T.proto().id) return ir('productos');
      T.usar(b.dataset.id); Object.assign(ui, { cat: 'todo', busca: '', scroll: {}, sinCupon: [], codigoPedido: T.azar(4), refPedido: T.azar(24) }); pila = [];
      marca(); actual = ''; ir('productos'); avisar(`Ahora ves ${T.cfg().nombre}`);
    },
    tema: b => { T.ajustar({ tema: b.dataset.t }); marca(); repintar(); },
    reiniciar: () => abrirHoja(`<h2>¿Empezar de cero?</h2><p>Se borran las cuentas, los puntos, los pedidos y los ajustes guardados en este teléfono.</p><div class="botones"><button class="boton" data-a="reiniciar-si">Borrar y empezar</button><button class="boton tinte" data-a="cerrar">Cancelar</button></div>`),
    'reiniciar-si': () => { cerrarHoja(); T.reiniciar(); marca(); A.salir(); },
  };

  /* Un pedido solo sale si los datos están completos, el restaurante está abierto y hay todo lo que pide */
  function revisar() {
    const e = T.d.entrega, malDir = e.modo === 'domicilio' && e.direccion.trim().length < 6, malNom = !e.nombre.trim();
    const poner = (campo, err, t) => { const c = $(campo); if (!c) return; $(err).textContent = t; t ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid'); };
    poner('#direccion', '#e-dir', malDir ? 'Escribe la dirección para llevarte el pedido.' : '');
    poner('#nombre', '#e-nom', malNom ? 'Escribe un nombre para identificar tu pedido.' : '');
    const no = !T.abierto() ? 'El restaurante está cerrado ahora. Tu pedido queda guardado aquí.' : T.d.carrito.some(l => T.agotado(l.id)) ? 'Quita los platos agotados para poder pedir.' : '';
    $('#e-enviar').textContent = no;
    if (malDir || malNom) $(malDir ? '#direccion' : '#nombre').focus();
    return !(malDir || malNom || no);
  }
  function pedidoListo(canal, cupones, pendiente) {
    const cod = ui.codigoPedido; T.crearPedido(cod, cupones, ui.refPedido, canal, pendiente);
    Object.assign(ui, { codigoPedido: T.azar(4), refPedido: T.azar(24), sinCupon: [] });
    pila.pop(); history.replaceState(null, '', '#pedido-' + cod); mostrar();
  }
  let enviando = false;
  async function enviarDirecto(b) {
    if (enviando || !revisar()) return;
    enviando = true; b.disabled = true; b.textContent = 'Enviando...';
    const cupones = cuponesPedido(), datos = T.datosPedido(ui.codigoPedido, cupones, 'app'), proto = T.proto().id;
    try { await Red.App.pedir(proto, ui.refPedido, datos); pedidoListo('app', cupones); avisar('Pedido enviado al restaurante'); }
    catch (e) { pie(...ruta()); const x = $('#e-enviar'); if (x) x.textContent = e.rechazo ? e.message : 'No se pudo enviar. Revisa tu internet e intenta otra vez.'; }
    enviando = false;
  }
  function enviarPedido(ev) {
    if (enviando || !revisar()) return ev.preventDefault();
    const cupones = cuponesPedido(), datos = T.datosPedido(ui.codigoPedido, cupones, 'whatsapp');
    setTimeout(() => { pedidoListo('whatsapp', cupones, datos); seguir(); }, 60); // el enlace ya se abrió con el texto listo
  }

  /* Pregunta al restaurante cómo van los pedidos y qué se agotó */
  let siguiendo = false, vueltas = 0;
  async function seguir() {
    if (siguiendo) return; siguiendo = true;
    try {
      const proto = T.proto().id, curso = T.enCurso();
      for (const p of curso.filter(x => x.pendiente)) { await Red.App.pedir(proto, p.ref, p.pendiente); delete p.pendiente; T.guardar(); }
      const r = await Red.App.seguir(curso.map(p => p.ref).slice(0, 20));
      if (proto === T.proto().id) {
        const { cambios, publico } = T.seguimiento(r), p = cambios.at(-1);
        if (publico) marca();
        if ((cambios.length || publico) && T.cuenta()) {
          const f = document.activeElement; f?.matches?.('input,textarea') && vista.contains(f) ? pie(...ruta()) : hoja.open || ruta()[0] === 'escanear' ? 0 : repintar();
        }
        if (p) avisar(p.estado === 'cancelado' ? `El restaurante canceló tu pedido ${p.codigo}` : p.sumados ? `Pedido ${p.codigo}: ${estadoPed(p).toLowerCase()}. Sumaste ${miles(p.pts)} puntos` : `Pedido ${p.codigo}: ${estadoPed(p).toLowerCase()}`);
      }
    } catch { /* sin internet: se intenta en la próxima vuelta */ }
    siguiendo = false;
  }

  document.addEventListener('click', ev => {
    if (ev.target.closest('#wa')) return enviarPedido(ev);
    const b = ev.target.closest('[data-a]');
    if (b && !b.disabled) { A[b.dataset.a]?.(b); return; }
    const a = ev.target.closest('a[href^="#"]'); if (!a) return;
    toast.classList.remove('on');
    foto = $('.foto img', a); pideCamara = a.hash === '#escanear';
  });
  document.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('label[role=button]')) { ev.preventDefault(); $('input', ev.target).click(); } });

  document.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.f;
    if (f === 'entrar') {
      const c = $('#correo'), v = c.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { $('#e-correo').textContent = v ? 'Revisa el correo: debe verse como nombre@correo.com' : 'Escribe tu correo para continuar.'; c.setAttribute('aria-invalid', 'true'); c.focus(); return; }
      const nueva = T.entrar(v), b = T.cfg().puntosBienvenida;
      pila = []; history.replaceState(null, '', '#productos'); mostrar();
      avisar(nueva ? (b > 0 ? `Cuenta creada. Te regalamos ${b} puntos` : 'Cuenta creada') : 'Hola de nuevo');
    }
    if (f === 'codigo') sumar($('#codigo').value);
    if (f === 'caja') {
      const c = ui.caja, n = T.cent(parseFloat(c.total.replace(',', '.'))), cod = c.pedido.trim().toUpperCase();
      const malPed = c.tipo === 'whatsapp' && !/^[2-9A-HJ-NP-Z]{4}$/.test(cod);
      if ($('#e-ped')) $('#e-ped').textContent = malPed ? 'Son las 4 letras o números que vienen en el mensaje.' : '';
      $('#e-tot').textContent = !(n > 0 && n < 1e7) ? 'Escribe el total de la compra, por ejemplo 18.50' : n < minimo() ? `Con menos de ${corto(minimo())} la compra no suma puntos.` : '';
      if (malPed || $('#e-tot').textContent) return $(malPed ? '#c-pedido' : '#c-total').focus();
      c.codigo = T.crearCodigo(n, c.tipo === 'whatsapp' ? cod : ''); repintar(); vista.scrollTop = 0;
    }
  });

  document.addEventListener('input', ev => {
    const t = ev.target, e = T.d.entrega;
    if (t.id === 'busca') { ui.busca = t.value; $('#lista').innerHTML = lista(); }
    if (t.id === 'nota') ui.nota = t.value;
    if (t.id === 'direccion' || t.id === 'nombre') { e[t.id] = t.value; T.guardar(); $('#wa').href = enlacePedido(); }
    if (t.id === 'c-total') ui.caja.total = t.value;
    if (t.id === 'c-pedido') ui.caja.pedido = t.value;
    if (t.id.startsWith('a-')) {
      const k = t.id.slice(2), num = k === 'compraMinima' || k === 'puntosPorDolar', v = num ? parseFloat(t.value.replace(',', '.')) : t.value.trim();
      const mal = num ? !(v >= 0 && v < 1e5) : k === 'nombre' && !v;
      $('#a-estado').textContent = mal ? 'Ese valor no sirve; se mantiene el anterior.' : 'Guardado.';
      if (!mal) T.ajustar({ [k]: v });
    }
  });
  document.addEventListener('change', async ev => {
    const t = ev.target;
    if (t.dataset.extra) { ui.extras = [...document.querySelectorAll('[data-extra]:checked')].map(x => x.dataset.extra); pie(...ruta()); }
    if (t.dataset.cupon) { ui.sinCupon = [...document.querySelectorAll('[data-cupon]:not(:checked)')].map(x => x.dataset.cupon); $('#wa').href = enlacePedido(); }
    if (t.id === 'foto-qr' && t.files[0]) {
      const url = URL.createObjectURL(t.files[0]), im = new Image(); im.src = url;
      try { await im.decode(); const x = decodificar(im, im.naturalWidth, im.naturalHeight, 1000) || decodificar(im, im.naturalWidth, im.naturalHeight, 500); x ? sumar(x) : $('#esc-error').textContent = 'No encontramos un QR en esa foto. Acércate más y que se vea completo.'; }
      catch { $('#esc-error').textContent = 'No pudimos abrir esa imagen. Prueba con otra foto.'; }
      URL.revokeObjectURL(url); t.value = '';
    }
  });

  hoja.addEventListener('click', ev => { if (ev.target === hoja) cerrarHoja(); });
  logro.addEventListener('cancel', ev => { ev.preventDefault(); logro.close(); ir('cuenta'); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && flujo) { apagar(); apagada('Cámara en pausa', 'Tócala para seguir escaneando.', 'Seguir escaneando'); } });
  addEventListener('hashchange', mostrar);

  marca(); mostrar(); seguir();
  Red.alCambiar(seguir);
  addEventListener('storage', e => { // se usó la app en otra pestaña
    if (e.key !== 'demo-restaurante-1' || hoja.open || logro.open) return;
    marca(); const [v, id] = ruta();
    if (v + id !== actual) mostrar(); else if (v !== 'escanear' && v !== 'entrar' && !document.activeElement?.matches?.('input,textarea')) repintar();
  });
  setInterval(() => { if (!document.hidden && (T.enCurso().length || ++vueltas % 6 === 0)) seguir(); }, 3500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) seguir(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
