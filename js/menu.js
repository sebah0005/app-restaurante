/* El menú de Casa Nueve. Los otros prototipos están en prototipos.js. Para cambiar un plato basta con editar su línea.
   La foto de cada producto está en img/<id>.webp
   [id, nombre, precio, descripción] */
(() => {
  const M = {
    hamburguesas: ['Hamburguesas', [
      ['clasica', 'Clásica', 7.5, 'Carne de res, queso, lechuga, cebolla, pepinillos y salsa de la casa.'],
      ['fresca', 'De la huerta', 7.25, 'Carne de res, queso blanco, tomate, cebolla y mucha lechuga en pan con ajonjolí.'],
      ['doble-queso', 'Doble queso', 9.5, 'Dos carnes, doble queso cheddar, tomate y cebolla en pan con ajonjolí.'],
      ['tocineta', 'Con tocineta', 9.25, 'Carne de res, tocineta, queso, tomate, cebolla y lechuga.'],
      ['triple', 'Triple de la casa', 12.5, 'Tres carnes, queso cheddar, tocineta y salsa ahumada. Para llegar con hambre.'],
      ['huevo-jamon', 'Huevo y jamón', 9.75, 'Carne de res, jamón, queso fundido y un huevo de yema suave.'],
      ['pollo-desmechado', 'Pollo y ensalada', 8.5, 'Pollo crujiente con ensalada de repollo cremosa y pepinillos.'],
    ]],
    pizzas: ['Pizzas', [
      ['pepperoni', 'Pepperoni', 13.5, 'Doble pepperoni y mozzarella sobre salsa de tomate. 8 porciones.'],
      ['margarita', 'Margarita', 11.5, 'Tomate, mozzarella y albahaca fresca en masa de borde inflado. 8 porciones.'],
      ['carnes', 'De carnes', 14.5, 'Trozos de carne sazonada, tomate y mozzarella. 8 porciones.'],
      ['jamon', 'Suprema', 14.75, 'Salchicha, aceitunas, champiñones, pimentón y mozzarella. 8 porciones.'],
      ['espinaca', 'Espinaca y queso', 12.75, 'Espinaca fresca, queso suave y salsa de tomate. 8 porciones.'],
    ]],
    pollo: ['Pollo', [
      ['pollo-frito', 'Pollo frito', 10.5, 'Cinco piezas de pollo empanizado con salsa BBQ para mojar.'],
      ['alitas', 'Alitas glaseadas', 9.5, 'Seis alitas en salsa dulce con ajonjolí, cebolla morada y aderezo.'],
      ['crocante', 'Bocados crocantes', 7.95, 'Trozos de pollo bien crujientes, recién fritos.'],
      ['asado', 'Pollo asado entero', 16.5, 'Horneado en sartén de hierro con hierbas. Alcanza para tres o cuatro.'],
    ]],
    mexicana: ['Mexicana', [
      ['tacos', 'Tacos surtidos', 8.75, 'Tres tacos en tortilla de maíz con carne, cebolla, cilantro y limón.'],
      ['burrito', 'Burrito de pollo', 8.95, 'Pollo, arroz, repollo y cilantro en tortilla de harina.'],
      ['nachos', 'Nachos cargados', 8.5, 'Totopos con carne, queso, crema y jalapeño.'],
      ['garbanzo', 'Tacos de garbanzo', 7.75, 'Garbanzos sazonados, tomate y cilantro. Sin carne.'],
    ]],
    fuertes: ['Platos fuertes', [
      ['lomo-papas', 'Lomo con papas', 16.95, 'Lomo a la parrilla en tiras, con hierbas y papas fritas.'],
      ['lomo-esparragos', 'Lomo con espárragos', 18.5, 'Lomo a la parrilla, espárragos y mantequilla de hierbas.'],
      ['salmon', 'Salmón a la plancha', 17.5, 'Filete de salmón con vegetales picados y salsa de soya.'],
      ['ceviche', 'Ceviche de pescado', 11.5, 'Pescado en limón con cebolla, maíz y camote.'],
      ['ramen', 'Ramen con huevo', 12.5, 'Caldo, fideos, huevo marinado, zanahoria y vegetales verdes.'],
      ['sushi', 'Barco de sushi', 32, 'Surtido de rollos y nigiris para compartir entre cuatro.'],
    ]],
    pastas: ['Pastas', [
      ['pasta-camaron', 'Espagueti con camarones', 14.5, 'Camarones salteados, tomate cherry y perejil.'],
      ['carbonara', 'Carbonara', 11.95, 'Espagueti con tocineta crujiente, huevo y queso.'],
      ['penne', 'Penne al pomodoro', 9.95, 'Penne en salsa de tomate con queso rallado.'],
      ['pesto', 'Corbatas al pesto', 10.95, 'Pasta corta con pesto de albahaca y tomate cherry.'],
    ]],
    ensaladas: ['Ensaladas', [
      ['bowl-salmon', 'Bowl de salmón', 12.5, 'Salmón, huevo, maíz, tomate, pepino y repollo morado.'],
      ['bowl-verde', 'Bowl verde', 10.5, 'Aguacate, garbanzos, camote, tomate y brotes. Sin carne.'],
      ['cesar', 'César con crutones', 8.95, 'Lechuga romana, crutones, tomate cherry y queso.'],
      ['ens-camaron', 'Ensalada de camarones', 12.95, 'Camarones, lechuga, tomate, crutones y queso rallado.'],
      ['bowl-huevo', 'Bowl con huevo', 9.75, 'Huevo cocido, vegetales verdes, pepino, tomate y zanahoria.'],
    ]],
    acompanar: ['Para acompañar', [
      ['papas', 'Papas fritas', 3.5, 'Cortadas a mano y servidas en canasta.'],
      ['papas-casa', 'Papas rústicas', 3.95, 'Con cáscara, doradas y con sal gruesa. Porción grande.'],
      ['aros', 'Aros de cebolla', 4.5, 'Empanizados y crujientes.'],
    ]],
    postres: ['Postres', [
      ['brownie', 'Brownie con helado', 5.75, 'Brownie tibio, helado de vainilla y salsa de chocolate.'],
      ['tiramisu', 'Tiramisú', 5.95, 'Bizcocho con café, crema de queso y cacao.'],
      ['frambuesa', 'Pastel de frambuesa', 5.5, 'Capas de bizcocho, crema y frambuesas frescas.'],
      ['copa', 'Copa de chocolate', 5.25, 'Helado, galleta triturada y salsa de chocolate.'],
      ['donas', 'Donas glaseadas', 4.25, 'Dos donas con chocolate y chispas de colores.'],
      ['panqueques', 'Panqueques con miel', 6.5, 'Torre de panqueques con miel y mantequilla.'],
      ['torta', 'Torta de chocolate entera', 24, 'Para celebrar: de 10 a 12 porciones.'],
    ]],
    bebidas: ['Bebidas', [
      ['te-limon', 'Té frío con limón', 2.5, 'Té negro con limón y mucho hielo.'],
      ['limonada', 'Limonada', 2.75, 'Limón recién exprimido y hojas de menta.'],
      ['limon-hierbabuena', 'Soda de hierbabuena', 3.25, 'Agua con gas, limón y hierbabuena. Sin alcohol.'],
      ['naranja', 'Jugo de naranja', 3.25, 'Naranja recién exprimida.'],
      ['ponche', 'Ponche de fresa', 3.5, 'Fresa, limón y menta con hielo. Sin alcohol.'],
      ['moras', 'Batido de moras', 4.25, 'Moras, fresas y yogur.'],
      ['malteada', 'Malteada de galleta', 4.95, 'Helado, leche, galleta de chocolate y crema batida.'],
      ['cafe-frio', 'Café frío con leche', 3.75, 'Café cargado, leche y hielo.'],
    ]],
  };

  const extras = {
    hamburguesas: [['Queso extra', 1], ['Tocineta', 1.5], ['Carne extra', 2.5]],
    pizzas: [['Queso extra', 2], ['Borde relleno', 2.5]],
    pollo: [['Salsa BBQ', .5], ['Salsa picante', .5], ['Papas al lado', 2.5]],
    mexicana: [['Guacamole', 1.75], ['Queso extra', 1], ['Jalapeños', .5]],
    fuertes: [['Porción de arroz', 1.5], ['Ensalada pequeña', 2.25]],
    pastas: [['Pollo', 2.75], ['Queso extra', 1]],
    ensaladas: [['Pollo', 2.75], ['Aguacate', 1.5]],
    postres: [['Bola de helado', 1.25]],
  };

  /* Combos. items: [id del producto, cantidad]. El ahorro se calcula solo. */
  const combos = [
    { id: 'combo-clasico', nombre: 'Combo clásico', para: 'Para una persona', precio: 10.95, items: [['clasica', 1], ['papas', 1], ['te-limon', 1]], desc: 'El almuerzo de siempre: hamburguesa, papas y té frío.' },
    { id: 'combo-pizza', nombre: 'Noche de pizza', para: 'Para tres o cuatro', precio: 25.95, items: [['pepperoni', 1], ['aros', 2], ['limonada', 4]], desc: 'Una pizza de pepperoni, aros para picar y limonada para todos.' },
    { id: 'combo-pareja', nombre: 'Combo para dos', para: 'Para dos personas', precio: 25.5, items: [['doble-queso', 2], ['papas-casa', 1], ['malteada', 2]], desc: 'Dos dobles con queso, papas para compartir y dos malteadas.' },
    { id: 'combo-familiar', nombre: 'Pollo en familia', para: 'Para cuatro personas', precio: 29.95, items: [['asado', 1], ['papas-casa', 2], ['naranja', 4]], desc: 'Un pollo asado entero, papas rústicas y jugo de naranja.' },
    { id: 'combo-taquero', nombre: 'Combo taquero', para: 'Para dos personas', precio: 27.5, items: [['tacos', 2], ['nachos', 1], ['ponche', 2]], desc: 'Seis tacos, nachos cargados al centro y ponche de fresa.' },
    { id: 'combo-ligero', nombre: 'Combo ligero', para: 'Para una persona', precio: 12.95, items: [['bowl-verde', 1], ['moras', 1]], desc: 'Un bowl verde completo con batido de moras.' },
    { id: 'combo-pasta', nombre: 'Cena italiana', para: 'Para dos personas', precio: 29.95, items: [['carbonara', 1], ['penne', 1], ['tiramisu', 2]], desc: 'Dos pastas y tiramisú para cerrar.' },
    { id: 'combo-dulce', nombre: 'Tarde dulce', para: 'Para dos personas', precio: 14.95, items: [['brownie', 1], ['donas', 1], ['cafe-frio', 2]], desc: 'Brownie con helado, donas y dos cafés fríos.' },
  ];

  /* Convierte las listas de arriba en el menú que usa la app */
  window.armarMenu = (M, extras, combos, populares) => {
    const productos = [], categorias = [];
    for (const [id, [nombre, lista]] of Object.entries(M)) {
      categorias.push({ id, nombre });
      for (const [pid, n, precio, desc] of lista) productos.push({ id: pid, nombre: n, precio, desc, cat: id });
    }
    for (const c of combos) {
      c.aparte = c.items.reduce((s, [id, n]) => s + productos.find(p => p.id === id).precio * n, 0);
      if (c.aparte <= c.precio) console.warn('Combo sin ahorro:', c.id);
    }
    return { categorias, productos, extras, combos, populares };
  };

  /* Cada prototipo es un restaurante con su diseño (forma), color y menú */
  window.PROTOS = [{
    id: 'casa', forma: 'casa', tipo: 'Restaurante variado', nombre: CONFIG.nombre, tema: CONFIG.tema, premios: CONFIG.premios,
    hero: 'triple', lema: '¿Qué se te antoja hoy?', buscar: 'Busca pizza, tacos, postres...',
    menu: armarMenu(M, extras, combos, ['triple', 'pepperoni', 'pollo-frito', 'bowl-salmon', 'tacos', 'lomo-papas', 'brownie']),
  }];
})();
