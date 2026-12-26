/* Iconos de línea (trazo 2, 24x24). Uso: icono('buscar') */
(() => {
  const P = {
    productos: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    promociones: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z"/><circle cx="7.5" cy="7.5" r="1"/>',
    cuenta: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    corazon: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.500 3c-1.800 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7Z"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    menos: '<path d="M5 12h14"/>',
    cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
    atras: '<path d="m15 18-6-6 6-6"/>',
    sigue: '<path d="m9 18 6-6-6-6"/>',
    qr: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 7h4v4H7zM15 7h2v4M7 15h2v2M13 13v4h4v-3"/>',
    estrella: '<path fill="currentColor" d="m12 2.500 2.900 5.900 6.500.950-4.700 4.600 1.100 6.500L12 17.400l-5.800 3.050 1.100-6.500-4.700-4.600 6.500-.950Z"/>',
    basura: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 1H8a2 2 0 0 1-2-1L5 6M10 11v6M14 11v6"/>',
    listo: '<path d="m5 12.500 4.500 4.500L19 7"/>',
    camara: '<path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"/><circle cx="12" cy="13" r="3"/>',
    imagen: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.100-3.100a2 2 0 0 0-2.800 0L6 21"/>',
    teclado: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.010M10 9h.010M14 9h.010M18 9h.010M8 15h8"/>',
    tienda: '<path d="M4 10v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V10M2 7l3-4h14l3 4v1a3 3 0 0 1-5 2 3.500 3.500 0 0 1-5 0 3.500 3.500 0 0 1-5 0 3 3 0 0 1-5-2ZM9 21v-6h6v6"/>',
    moto: '<circle cx="5.500" cy="17.500" r="3"/><circle cx="18.500" cy="17.500" r="3"/><path d="M8.500 17.500h7L13 8h-3M15.500 17.500 17 11h-3"/>',
    regalo: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.500 8a2.500 2.500 0 0 1 0-5C11 3 12 8 12 8s1-5 4.500-5a2.500 2.500 0 0 1 0 5"/>',
    salir: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    ajustes: '<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',
    whatsapp: '<path d="M3 21l1.700-5A9 9 0 1 1 8 19.400Z"/><path d="M9 8.500c0 3.500 3 6.500 6.500 6.500l.500-1.700-2-1-1 .900a5 5 0 0 1-2.200-2.200l.900-1-1-2Z"/>',
    todo: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    cuenco: '<path d="M2 11h20a10 10 0 0 1-6 8.500V21H8v-1.500A10 10 0 0 1 2 11ZM8 8c0-1.500 1.500-1.500 1.500-3M13 8c0-1.500 1.500-1.500 1.500-3"/>',
    rollo: '<ellipse cx="12" cy="8" rx="8" ry="4.500"/><path d="M4 8v8c0 2.500 3.600 4.500 8 4.500s8-2 8-4.500V8"/><ellipse cx="12" cy="8" rx="3" ry="1.500"/>',
    wok: '<path d="M3 11h14a7 7 0 0 1-14 0ZM17 11l5-3M7 21h6M8 7c0-1.500 1.500-1.500 1.500-3"/>',
    empanada: '<path d="M2 16a10 10 0 0 1 20 0c0 1.500-1 2.500-2.500 2.500h-15C3 18.500 2 17.500 2 16ZM7 10.500l1.500 3M12 9v3.500M17 10.500l-1.500 3"/>',
    hoja: '<path d="M4 20c0-10 6-16 17-16 0 11-6 16-13 16-2 0-4-1-4-3 3-5 6-7 10-9"/>',
    vaso: '<path d="M6 8h12l-1.500 12a1.500 1.500 0 0 1-1.500 1h-6a1.500 1.500 0 0 1-1.500-1ZM12 8l1.500-6H17"/>',
    correo: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  };
  window.icono = (n, c = '') =>
    `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
})();
