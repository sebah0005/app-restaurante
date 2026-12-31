/* Funciones que usan la app de pedidos y el panel del restaurante. */
(() => {
  const LETRAS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const azar = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => LETRAS[x % 32]).join('');
  const cent = n => Math.round(n * 100);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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

  window.dinero = c => (c < 0 ? '-$' : '$') + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  window.Comun = { azar, cent, esc, crearCodigo, leerCodigo };
})();
