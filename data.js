/**
 * LA BÓVEDA CONCEPT STORE — Inventory Data Layer
 * ─────────────────────────────────────────────────────────────────────────────
 * Future-proof schema: replace this array with an Excel/API fetch while keeping
 * the same shape per object.
 *
 * Schema:
 *  id       {number}  – unique identifier
 *  type     {string}  – 'perfume' | 'ropa'
 *  name     {string}  – product display name
 *  price    {number}  – price in BOB (Bolivianos)
 *  cat      {string}  – 'hombre' | 'mujer' | 'unisex'
 *  note     {string}  – olfactory inspiration / dupe reference (perfume) or material (ropa)
 *  stock    {boolean} – true = available, false = sold out
 *  img      {string}  – image URL (Unsplash sourced, replace with CDN in prod)
 *  desc     {string}  – marketing copy
 */

const inventory = [

    // ──────────────────────────────────────────────────────
    // P E R F U M E S  (10)
    // ──────────────────────────────────────────────────────
    {
      id: 1,
      type: 'perfume',
      name: 'Nuit de Cashmere',
      price: 340,
      cat: 'unisex',
      note: 'Inspirado en Tom Ford Black Orchid',
      stock: true,
      img: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=800&q=90',
      desc: 'Una sinfonía oscura de orquídea negra, sándalo ahumado y pachulí especiado. La definición del lujo nocturno encapsulada en 100 ml de obsesión líquida.',
    },
    {
      id: 2,
      type: 'perfume',
      name: 'Soleil Blanc № 3',
      price: 295,
      cat: 'mujer',
      note: 'Inspirado en Chanel Gabrielle',
      stock: true,
      img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&q=90',
      desc: 'Frescura mediterránea que evoca mañanas en la Costa de Amalfi. Notas de flor de azahar, bergamota calabresa y musgo blanco que se funden con tu piel como seda.',
    },
    {
      id: 3,
      type: 'perfume',
      name: 'Oud Marrakech',
      price: 480,
      cat: 'hombre',
      note: 'Inspirado en Montale Black Aoud',
      stock: true,
      img: 'https://images.unsplash.com/photo-1566977776052-6e61e35bf9be?w=800&q=90',
      desc: 'El zoco en un frasco. Oud agarwood de Laos, rosa turca damascena y especias de las rutas de la seda se entrelazan en una composición que permanece durante 14 horas.',
    },
    {
      id: 4,
      type: 'perfume',
      name: 'Vetiver Glacé',
      price: 310,
      cat: 'hombre',
      note: 'Inspirado en Hermès Terre d\'Hermès',
      stock: false,
      img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&q=90',
      desc: 'Tierra húmeda después de la lluvia. Vetiver haitiano, cedro del Atlas y pimienta rosa crean un hombre que no necesita explicarse. Proyección moderada, estela infinita.',
    },
    {
      id: 5,
      type: 'perfume',
      name: 'Rose Sombre',
      price: 265,
      cat: 'mujer',
      note: 'Inspirado en Yves Saint Laurent Mon Paris',
      stock: true,
      img: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800&q=90',
      desc: 'La rosa redefinida para la mujer contemporánea. Pétalos de rosa centifolia de Grasse, frambuesa negra y un fondo de almizcle que convierte cada abrazo en una declaración.',
    },
    {
      id: 6,
      type: 'perfume',
      name: 'Ambre Suprême',
      price: 395,
      cat: 'unisex',
      note: 'Inspirado en Maison Margiela Replica Jazz Club',
      stock: true,
      img: 'https://images.unsplash.com/photo-1608528577891-eb055944f2e7?w=800&q=90',
      desc: 'Una tarde en un jazz club parisino de los 50. Ron añejo, hojas de tabaco curado y benjuí envuelven las notas de corazón de violeta y vainilla bourbon en un abrazo cálido e íntimo.',
    },
    {
      id: 7,
      type: 'perfume',
      name: 'Aqua Regalis',
      price: 255,
      cat: 'hombre',
      note: 'Inspirado en Creed Aventus',
      stock: true,
      img: 'https://images.unsplash.com/photo-1594938298603-c8148c4b984a?w=800&q=90',
      desc: 'El código genético del hombre ambicioso. Piña ahumada, grosella negra y abedul se coronan con base de musgo de roble y ambergris. Éxito embotellado.',
    },
    {
      id: 8,
      type: 'perfume',
      name: 'Gardenia Noire',
      price: 285,
      cat: 'mujer',
      note: 'Inspirado en Chanel Chance Eau Tendre',
      stock: false,
      img: 'https://images.unsplash.com/photo-1616949880484-9fc298d3bc23?w=800&q=90',
      desc: 'La inocencia que nunca existió. Gardenia cremosa, jazmín indio y musgo blanco componen una feminidad sofisticada que desafía la simplificación.',
    },
    {
      id: 9,
      type: 'perfume',
      name: 'Encens Sacré',
      price: 430,
      cat: 'unisex',
      note: 'Inspirado en Serge Lutens Ambre Sultan',
      stock: true,
      img: 'https://images.unsplash.com/photo-1545573881-b573cc2f6e27?w=800&q=90',
      desc: 'Incienso frankincense del Sultanato de Omán, labdano y resinas del Levante. Una oración aromática que transforma cualquier espacio en territorio sagrado.',
    },
    {
      id: 10,
      type: 'perfume',
      name: 'Limon Celeste',
      price: 240,
      cat: 'unisex',
      note: 'Inspirado en Acqua di Parma Colonia',
      stock: true,
      img: 'https://images.unsplash.com/photo-1557170334-a9084e5fb5b6?w=800&q=90',
      desc: 'Limón de Sicilia, neroli y lavanda provenzal. La quintaesencia de la elegancia italiana destilada en un fougère luminoso que captura la luz del Mediterráneo.',
    },
  
    // ──────────────────────────────────────────────────────
    // R O P A  (10)
    // ──────────────────────────────────────────────────────
    {
      id: 11,
      type: 'ropa',
      name: 'Blazer Crepé Milano',
      price: 890,
      cat: 'mujer',
      note: 'Crepé de lana virgen italiana 100%',
      stock: true,
      img: 'https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?w=800&q=90',
      desc: 'Arquitectura italiana en forma de blazer. Corte slim con costuras francesas, botonadura dorada mate y forro de seda natural. Para la mujer que convierte cada entrada en una declaración.',
    },
    {
      id: 12,
      type: 'ropa',
      name: 'Trench Doble Faz',
      price: 1240,
      cat: 'unisex',
      note: 'Gabardina Egyptian cotton / interior cashmere',
      stock: true,
      img: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=90',
      desc: 'El trench reinventado para la contemporaneidad. Doble faz reversible: gabardina beige en exterior, cashmere gris interior. Cinturón con hebilla de latón envejecido.',
    },
    {
      id: 13,
      type: 'ropa',
      name: 'Pantalón Palazzo Silk',
      price: 560,
      cat: 'mujer',
      note: 'Seda charmeuse lavada 22 momme',
      stock: true,
      img: 'https://images.unsplash.com/photo-1594938370090-5603d20a9f33?w=800&q=90',
      desc: 'Gravedad líquida. Seda charmeuse que cae como una cascada desde la cintura alta hasta el suelo. El movimiento es la esencia: cada paso es coreografía involuntaria.',
    },
    {
      id: 14,
      type: 'ropa',
      name: 'Camisa Oxford Oversize',
      price: 385,
      cat: 'hombre',
      note: 'Oxford cotton 120/2 collar spread italiano',
      stock: false,
      img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800&q=90',
      desc: 'La camisa que lo resuelve todo. Corte oversize estudiado, cuello spread abierto, botones de nácar genuino. El lujo discreto que sólo reconoce quien sabe.',
    },
    {
      id: 15,
      type: 'ropa',
      name: 'Jersey Cashmere Grade A',
      price: 720,
      cat: 'unisex',
      note: 'Cashmere mongol Grado A / 2 ply',
      stock: true,
      img: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=90',
      desc: 'El cashmere más suave del mercado, tejido en Escocia con fibras mongolesas de Grado A. Cuello crew, costuras invisibles. Uno de esos jerseys que heredan tus hijos.',
    },
    {
      id: 16,
      type: 'ropa',
      name: 'Vestido Cut-Out Minimal',
      price: 670,
      cat: 'mujer',
      note: 'Cady de polyester reciclado / corte láser',
      stock: true,
      img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=90',
      desc: 'Geometría corporal aplicada a la moda. Cortes estratégicos que revelan sin exponer. Cady de polyester reciclado GRS con caída perfecta. Del museo al after.',
    },
    {
      id: 17,
      type: 'ropa',
      name: 'Chaqueta Cuero Naked',
      price: 1480,
      cat: 'hombre',
      note: 'Piel de cordero nappa full-grain sin tratar',
      stock: true,
      img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=90',
      desc: 'Piel de cordero nappa sin teñir, sin tratar. El cuero en su estado más honesto. Forro de cupro anti-estático. Con el uso, cuenta tu historia. Cada arañazo es una medalla.',
    },
    {
      id: 18,
      type: 'ropa',
      name: 'Falda Midi Plisé',
      price: 440,
      cat: 'mujer',
      note: 'Georgette de seda / plisado permanente',
      stock: false,
      img: 'https://images.unsplash.com/photo-1568252542512-9fe8fe9c87bb?w=800&q=90',
      desc: 'Un acordeón de seda georgette que atrapa la luz con cada movimiento. Plisado permanente heat-set que sobrevive al lavado en frío. Longitud midi exacta: ni un centímetro de más.',
    },
    {
      id: 19,
      type: 'ropa',
      name: 'Abrigo Maxi Wool Coat',
      price: 1650,
      cat: 'unisex',
      note: 'Lana boiled doble faz Italia / estructura boxy',
      stock: true,
      img: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800&q=90',
      desc: 'El abrigo definitivo. Lana boiled italiana de doble faz en el corte más estudiado de la temporada: cuerpo boxy, manga raglan, largo maxi. Monolítico. Absoluto.',
    },
    {
      id: 20,
      type: 'ropa',
      name: 'Polo Piqué Supima',
      price: 295,
      cat: 'hombre',
      note: 'Algodón Supima 2-ply / piqué francés 220gsm',
      stock: true,
      img: 'https://images.unsplash.com/photo-1623754464116-ac9d79e54e3e?w=800&q=90',
      desc: 'El polo reescrito. Algodón Supima extra-largo de Arizona, tejido en piqué francés de 220gsm. Cuello a rayas tono-a-tono, botones de nácar. Para el minimalista exigente.',
    },
  ];
  
  // Export for module usage; also available globally for non-module scripts
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { inventory };
  }