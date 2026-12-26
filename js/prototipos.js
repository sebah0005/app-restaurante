/* Prototipos adicionales. Cada uno es un restaurante distinto dentro de la misma app:
   forma  = diseño de las pantallas (ver "Diseños" en css/app.css)
   tema   = color de la marca
   menu   = categorías: { id: ['Nombre', [[id, nombre, precio, descripción], ...]] }
   Las fotos están en img/<id>.webp y se pueden repetir entre prototipos. */
PROTOS.push(
  {
    id: 'nami', forma: 'cuenco', tipo: 'Cocina asiática', nombre: 'Nami', tema: 'azul',
    hero: 'ramen-casa', lema: 'Caldos, sushi y wok', buscar: 'Busca ramen, sushi, curry...',
    lemaCombos: 'Menús para compartir',
    iconos: { todo: 'todo', ramen: 'cuenco', sushi: 'rollo', wok: 'wok', entradas: 'empanada', bowls: 'hoja', bebidas: 'vaso' },
    premios: [
      { producto: 'matcha', puntos: 400 }, { producto: 'gyozas', puntos: 650 },
      { producto: 'fideos-verduras', puntos: 1000 }, { producto: 'ramen-casa', puntos: 1300 },
    ],
    menu: armarMenu({
      ramen: ['Ramen', [
        ['ramen-casa', 'Ramen Nami', 12.5, 'Caldo picante, cerdo molido, huevo marinado y pak choi.'],
        ['ramen-coco', 'Ramen de coco', 13.5, 'Caldo cremoso de coco, pollo en láminas, zanahoria y limón.'],
        ['ramen', 'Ramen con huevo', 12.95, 'Fideos en caldo claro, huevo, zanahoria y vegetales verdes.'],
        ['udon-cangrejo', 'Udon con cangrejo', 13.95, 'Fideos gruesos, palitos de cangrejo, huevo y rábano.'],
      ]],
      sushi: ['Sushi', [
        ['nigiris', 'Tabla de nigiris', 18.5, 'Doce piezas: salmón, camarón, anguila y tortilla de huevo.'],
        ['rollo-salmon', 'Rollo de salmón y aguacate', 11.95, 'Ocho piezas con salmón, aguacate y huevas de salmón.'],
        ['sashimi', 'Sashimi surtido', 22, 'Atún, salmón y pescado blanco sobre hielo.'],
        ['nigiri-salmon', 'Nigiri de salmón', 5.5, 'Dos piezas con salmón fresco.'],
        ['sushi', 'Barco de sushi', 34, 'Surtido de rollos y nigiris para cuatro.'],
      ]],
      wok: ['Wok y arroz', [
        ['fideos-wok', 'Fideos al wok', 10.95, 'Fideos salteados con soya, zanahoria y cebollín.'],
        ['fideos-verduras', 'Fideos con verduras', 9.5, 'Fideos finos con pimentón, zanahoria y ajonjolí.'],
        ['pollo-albahaca', 'Pollo con albahaca', 11.5, 'Trozos de pollo salteados con pimentón y albahaca.'],
        ['curry', 'Curry con pan', 12.5, 'Curry rojo espeso con cilantro y pan plano tibio.'],
        ['arroz-frito', 'Arroz frito', 8.95, 'Arroz salteado con huevo, arvejas y soya.'],
        ['arroz-limon', 'Arroz con hierbas y limón', 9.95, 'Arroz dorado en sartén con hierbas frescas.'],
      ]],
      entradas: ['Entradas', [
        ['gyozas', 'Gyozas al vapor', 6.95, 'Cuatro empanaditas rellenas de cerdo y repollo.'],
        ['dumplings', 'Dumplings en vaporera', 7.95, 'Ocho dumplings de pollo y jengibre.'],
      ]],
      bowls: ['Bowls', [
        ['bowl-salmon', 'Bowl de salmón', 12.95, 'Salmón, huevo, maíz, pepino y repollo morado.'],
        ['bowl-verde', 'Bowl verde', 10.95, 'Aguacate, garbanzos, camote y brotes. Sin carne.'],
        ['bowl-huevo', 'Bowl con huevo', 9.95, 'Huevo cocido, vegetales verdes, pepino y zanahoria.'],
      ]],
      bebidas: ['Bebidas', [
        ['matcha', 'Matcha latte', 4.5, 'Té verde molido con leche caliente.'],
        ['te-limon', 'Té frío con limón', 2.75, 'Té negro con limón y mucho hielo.'],
        ['limon-hierbabuena', 'Soda de hierbabuena', 3.5, 'Agua con gas, limón y hierbabuena. Sin alcohol.'],
        ['limonada', 'Limonada', 2.95, 'Limón recién exprimido y hojas de menta.'],
      ]],
    }, {
      ramen: [['Huevo marinado', 1.5], ['Fideos extra', 2], ['Más picante', 0]],
      sushi: [['Jengibre extra', .5], ['Salsa de anguila', .75]],
      wok: [['Pollo', 2.5], ['Camarones', 3.5], ['Picante', 0]],
      bowls: [['Aguacate', 1.5], ['Huevo', 1]],
    }, [
      { id: 'nami-almuerzo', nombre: 'Almuerzo Nami', para: 'Para una persona', precio: 18.95, items: [['ramen-casa', 1], ['gyozas', 1], ['te-limon', 1]], desc: 'Un ramen de la casa con gyozas y té frío.' },
      { id: 'nami-duo', nombre: 'Sushi para dos', para: 'Para dos personas', precio: 32.95, items: [['nigiris', 1], ['rollo-salmon', 1], ['matcha', 2]], desc: 'Tabla de nigiris, rollo de salmón y dos matcha.' },
      { id: 'nami-wok', nombre: 'Noche de wok', para: 'Para tres personas', precio: 31.5, items: [['fideos-wok', 1], ['pollo-albahaca', 1], ['arroz-frito', 1], ['limonada', 3]], desc: 'Tres platos al centro y limonada para todos.' },
      { id: 'nami-barco', nombre: 'Barco familiar', para: 'Para cuatro o cinco', precio: 49.95, items: [['sushi', 1], ['dumplings', 2], ['limon-hierbabuena', 4]], desc: 'El barco de sushi con dos vaporeras y cuatro sodas.' },
    ], ['ramen-casa', 'nigiris', 'pollo-albahaca', 'ramen-coco', 'gyozas']),
  },

  {
    id: 'cafe', forma: 'cafe', tipo: 'Cafetería', nombre: 'Café Bruma', tema: 'pizarra', porSeccion: 3,
    hero: 'capuchino', lema: 'Café y algo recién horneado', buscar: 'Busca café, croissant, waffles...',
    lemaCombos: 'Combos para cualquier hora',
    premios: [
      { producto: 'espresso', puntos: 200 }, { producto: 'croissant', puntos: 350 },
      { producto: 'capuchino', puntos: 400 }, { producto: 'cheesecake', puntos: 600 }, { producto: 'waffles', puntos: 850 },
    ],
    menu: armarMenu({
      cafe: ['Café', [
        ['capuchino', 'Capuchino', 3.95, 'Espresso doble con leche espumada.'],
        ['latte', 'Latte en vaso', 4.25, 'Espresso suave con mucha leche y capa de espuma.'],
        ['espresso', 'Espresso', 2.25, 'Corto e intenso, de grano recién molido.'],
        ['cafe-frio', 'Café frío con leche', 4.25, 'Café cargado, leche y hielo.'],
        ['chocolate', 'Chocolate caliente', 4.5, 'Chocolate derretido con leche entera.'],
        ['cafe-galletas', 'Café con galletas', 4.95, 'Café con leche y dos galletas de avena.'],
      ]],
      desayunos: ['Desayunos', [
        ['tostada-huevo', 'Tostada con huevo', 6.5, 'Pan integral, aguacate y huevo frito con ají seco.'],
        ['tostada-aguacate', 'Tostadas de aguacate', 6.95, 'Dos tostadas con aguacate machacado y limón.'],
        ['waffles', 'Waffles con arándanos', 7.95, 'Dos waffles crujientes con arándanos frescos.'],
        ['francesa', 'Tostada francesa', 7.75, 'Pan dorado en huevo con banano, arándanos y miel.'],
        ['panqueques', 'Panqueques con miel', 6.95, 'Torre de panqueques con miel y mantequilla.'],
      ]],
      sandwiches: ['Sándwiches', [
        ['tostado', 'Tostado de queso', 5.95, 'Pan a la plancha con queso fundido.'],
        ['sandwich', 'Sándwich de la huerta', 6.95, 'Queso fresco, tomate y lechuga en pan integral.'],
      ]],
      horno: ['Del horno', [
        ['croissant', 'Croissants', 3.5, 'Dos croissants de mantequilla con azúcar en polvo.'],
        ['muffins', 'Muffins de arándano', 5.95, 'Tres muffins con arándanos.'],
        ['galletas', 'Galletas de chocolate', 4.5, 'Canasta de seis galletas con trozos de chocolate.'],
        ['canasta', 'Bandeja de croissants', 16.5, 'Doce croissants para la oficina o la casa.'],
        ['donas', 'Donas glaseadas', 4.25, 'Dos donas con chocolate y chispas de colores.'],
      ]],
      postres: ['Postres', [
        ['cheesecake', 'Cheesecake clásico', 5.75, 'Queso crema horneado con frutos rojos.'],
        ['cheesecake-moras', 'Cheesecake de moras', 5.95, 'Con salsa de moras y base de galleta.'],
        ['tiramisu', 'Tiramisú', 5.95, 'Bizcocho con café, crema de queso y cacao.'],
        ['frambuesa', 'Pastel de frambuesa', 5.5, 'Capas de bizcocho, crema y frambuesas frescas.'],
      ]],
      frias: ['Frías', [
        ['naranja', 'Jugo de naranja', 3.5, 'Naranja recién exprimida.'],
        ['moras', 'Batido de moras', 4.5, 'Moras, fresas y yogur.'],
        ['malteada', 'Malteada de galleta', 5.25, 'Helado, leche, galleta de chocolate y crema batida.'],
      ]],
    }, {
      cafe: [['Leche de almendra', .75], ['Espresso extra', 1], ['Vainilla', .5]],
      desayunos: [['Huevo extra', 1.25], ['Fruta', 1.75]],
      sandwiches: [['Jamón', 1.25], ['Aguacate', 1.5]],
      postres: [['Bola de helado', 1.25]],
    }, [
      { id: 'cafe-clasico', nombre: 'Desayuno clásico', para: 'Para una persona', precio: 11.95, items: [['tostada-huevo', 1], ['capuchino', 1], ['naranja', 1]], desc: 'Tostada con huevo, capuchino y jugo de naranja.' },
      { id: 'cafe-dulce', nombre: 'Mañana dulce', para: 'Para dos personas', precio: 20.95, items: [['waffles', 1], ['francesa', 1], ['latte', 2]], desc: 'Waffles, tostada francesa y dos lattes.' },
      { id: 'cafe-merienda', nombre: 'Merienda para dos', para: 'Para dos personas', precio: 16.5, items: [['cheesecake', 1], ['cheesecake-moras', 1], ['capuchino', 2]], desc: 'Dos cheesecakes distintos y dos capuchinos.' },
      { id: 'cafe-oficina', nombre: 'Reunión de oficina', para: 'Para seis personas', precio: 36.95, items: [['canasta', 1], ['capuchino', 6]], desc: 'Bandeja de doce croissants y seis capuchinos.' },
    ], ['capuchino', 'tostada-huevo', 'croissant', 'cheesecake-moras', 'waffles']),
  },

  {
    id: 'lena', forma: 'brasa', tipo: 'Parrilla', nombre: 'Leña 12', tema: 'naranja',
    hero: 'costillas', lema: 'Carnes a la leña, todos los días', buscar: 'Busca costillas, lomo, papas...',
    lemaCombos: 'Parrilladas para la mesa',
    premios: [
      { producto: 'limonada', puntos: 300 }, { producto: 'papas-casa', puntos: 450 },
      { producto: 'brownie', puntos: 650 }, { producto: 'tocineta', puntos: 1100 }, { producto: 'costillas', puntos: 2200 },
    ],
    menu: armarMenu({
      cortes: ['Cortes', [
        ['entrana', 'Entraña a la leña', 19.5, 'En tiras, sellada a fuego fuerte y con sal gruesa.'],
        ['lomo-rosado', 'Lomo término medio', 21.5, 'Lomo de res rosado en el centro, en láminas gruesas.'],
        ['lomo-esparragos', 'Lomo con espárragos', 20.95, 'Lomo a la parrilla, espárragos y mantequilla de hierbas.'],
        ['filete-vino', 'Filete en salsa de vino', 23.5, 'Filete grueso con reducción de vino tinto y brócoli.'],
        ['lomo-papas', 'Lomo con papas', 18.5, 'Lomo en tiras con hierbas y papas fritas.'],
      ]],
      brasas: ['De las brasas', [
        ['costillas', 'Costillar ahumado', 22.95, 'Costillas de cerdo con especias, papas y salsa BBQ.'],
        ['chuleta', 'Chuleta con piña', 17.5, 'Chuleta de cerdo gruesa con piña asada.'],
        ['cordero', 'Cordero con cebolla', 24.5, 'Cordero a las brasas, cebolla dorada y frambuesas.'],
        ['brocheta', 'Brocheta de res', 8.95, 'Una brocheta larga, marinada y bien dorada.'],
        ['asado', 'Pollo asado entero', 17.95, 'Con hierbas, para tres o cuatro personas.'],
        ['alitas', 'Alitas glaseadas', 9.95, 'Seis alitas con salsa dulce y ajonjolí.'],
        ['salmon', 'Salmón a la plancha', 18.95, 'Con vegetales picados y salsa de soya.'],
      ]],
      hamburguesas: ['Hamburguesas', [
        ['triple', 'Triple ahumada', 13.5, 'Tres carnes, cheddar, tocineta y salsa ahumada.'],
        ['tocineta', 'Con tocineta', 10.5, 'Carne a la leña, tocineta, queso y tomate.'],
        ['doble-queso', 'Doble queso', 10.95, 'Dos carnes con doble cheddar.'],
      ]],
      acompanar: ['Para acompañar', [
        ['papas-casa', 'Papas rústicas', 4.25, 'Con cáscara, doradas y con sal gruesa.'],
        ['papas', 'Papas fritas', 3.75, 'Cortadas a mano y servidas en canasta.'],
        ['aros', 'Aros de cebolla', 4.75, 'Empanizados y crujientes.'],
        ['cesar', 'César con crutones', 8.95, 'Lechuga romana, crutones, tomate cherry y queso.'],
      ]],
      postres: ['Postres', [
        ['brownie', 'Brownie con helado', 5.95, 'Brownie tibio, helado de vainilla y chocolate.'],
        ['copa', 'Copa de chocolate', 5.5, 'Helado, galleta triturada y salsa de chocolate.'],
      ]],
      bebidas: ['Bebidas', [
        ['limonada', 'Limonada', 2.95, 'Limón recién exprimido y hojas de menta.'],
        ['te-limon', 'Té frío con limón', 2.75, 'Té negro con limón y mucho hielo.'],
        ['limon-hierbabuena', 'Soda de hierbabuena', 3.5, 'Con gas, limón y hierbabuena. Sin alcohol.'],
      ]],
    }, {
      cortes: [['Chimichurri', .75], ['Papas al lado', 2.95], ['Ensalada pequeña', 2.5]],
      brasas: [['Salsa BBQ', .5], ['Papas al lado', 2.95], ['Porción de arroz', 1.5]],
      hamburguesas: [['Queso extra', 1], ['Tocineta', 1.5], ['Carne extra', 2.95]],
      postres: [['Bola de helado', 1.25]],
    }, [
      { id: 'lena-parrillada', nombre: 'Parrillada para cuatro', para: 'Para cuatro personas', precio: 62.95, items: [['costillas', 1], ['entrana', 1], ['alitas', 1], ['papas-casa', 2], ['limonada', 4]], desc: 'Costillar, entraña, alitas, papas y limonada.' },
      { id: 'lena-dos', nombre: 'Cena para dos', para: 'Para dos personas', precio: 44.95, items: [['lomo-rosado', 1], ['chuleta', 1], ['brownie', 1], ['te-limon', 2]], desc: 'Dos platos de la parrilla y un brownie para compartir.' },
      { id: 'lena-hamburguesa', nombre: 'Hamburguesa completa', para: 'Para una persona', precio: 17.5, items: [['triple', 1], ['aros', 1], ['te-limon', 1]], desc: 'La triple ahumada con aros y té frío.' },
      { id: 'lena-pollo', nombre: 'Pollo de domingo', para: 'Para cuatro personas', precio: 35.95, items: [['asado', 1], ['papas-casa', 2], ['cesar', 1], ['limonada', 4]], desc: 'Pollo entero, papas, ensalada y limonada.' },
    ], ['costillas', 'entrana', 'triple', 'filete-vino', 'chuleta']),
  },
);
