const fs = require('fs');
let content = fs.readFileSync('src/app/core/database/database.service.ts', 'utf8');

// Replace Insumos Base
content = content.replace(/stockActual: 0, stockMinimo: 20/g, 'stockActual: 100, stockMinimo: 20');
content = content.replace(/stockActual: 0, stockMinimo: 50/g, 'stockActual: 100, stockMinimo: 50');
content = content.replace(/stockActual: 0, stockMinimo: 30/g, 'stockActual: 100, stockMinimo: 30');

// Replace Images & Stock in Productos
content = content.replace(/'Pollo Entero a la Brasa', .*? imagen: '.*?', stockActual: 0/g, "'Pollo Entero a la Brasa', descripcion: 'Pollo entero dorado al carbón con papas y ensalada', precioVenta: 55.00, costo: 28.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50");
content = content.replace(/'1\/2 Pollo a la Brasa', .*? imagen: '.*?', stockActual: 0/g, "'1/2 Pollo a la Brasa', descripcion: 'Medio pollo a la brasa con papas y ensalada', precioVenta: 30.00, costo: 15.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50");
content = content.replace(/'1\/4 Pollo a la Brasa', .*? imagen: '.*?', stockActual: 0/g, "'1/4 Pollo a la Brasa', descripcion: 'Cuarto de pollo a la brasa con papas y ensalada', precioVenta: 18.00, costo: 9.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50");
content = content.replace(/'Pollo Broaster \(8 pzas\)', .*? imagen: '.*?', stockActual: 0/g, "'Pollo Broaster (8 pzas)', descripcion: '8 piezas de pollo broaster crujiente', precioVenta: 48.00, costo: 24.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_broaster_1780771816568.png', stockActual: 50");
content = content.replace(/'Alitas Broaster x6', .*? imagen: '.*?', stockActual: 0/g, "'Alitas Broaster x6', descripcion: '6 alitas de pollo broaster con salsas', precioVenta: 22.00, costo: 11.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_broaster_1780771816568.png', stockActual: 50");
content = content.replace(/'Papas Fritas', .*? imagen: '.*?', stockActual: 0/g, "'Papas Fritas', descripcion: 'Porción de papas fritas crujientes', precioVenta: 8.00, costo: 3.00, categoriaId: catIds[1], imagen: 'assets/img/papas_fritas_1780771828827.png', stockActual: 50");
content = content.replace(/'Ensalada', .*? imagen: '.*?', stockActual: 0/g, "'Ensalada', descripcion: 'Ensalada fresca de lechuga, tomate y cebolla', precioVenta: 6.00, costo: 2.50, categoriaId: catIds[1], imagen: 'assets/img/ensalada_1780771849195.png', stockActual: 50");
content = content.replace(/'Arroz Chaufa', .*? imagen: '.*?', stockActual: 0/g, "'Arroz Chaufa', descripcion: 'Arroz chaufa de pollo con verduras', precioVenta: 15.00, costo: 7.00, categoriaId: catIds[1], imagen: 'assets/img/arroz_chaufa_1780771893595.png', stockActual: 50");
content = content.replace(/'Porción de Arroz', .*? imagen: '.*?', stockActual: 0/g, "'Porción de Arroz', descripcion: 'Porción de arroz blanco', precioVenta: 5.00, costo: 1.50, categoriaId: catIds[1], imagen: 'assets/img/arroz_chaufa_1780771893595.png', stockActual: 50");
content = content.replace(/'Inca Kola 1L', .*? imagen: '.*?', stockActual: 0/g, "'Inca Kola 1L', descripcion: 'Inca Kola botella de 1 litro', precioVenta: 8.00, costo: 4.00, categoriaId: catIds[2], imagen: 'assets/img/inca_kola_1780771861837.png', stockActual: 50");
content = content.replace(/'Coca-Cola 1L', .*? imagen: '.*?', stockActual: 0/g, "'Coca-Cola 1L', descripcion: 'Coca-Cola botella de 1 litro', precioVenta: 8.00, costo: 4.00, categoriaId: catIds[2], imagen: 'assets/img/inca_kola_1780771861837.png', stockActual: 50");
content = content.replace(/'Chicha Morada 1L', .*? imagen: '.*?', stockActual: 0/g, "'Chicha Morada 1L', descripcion: 'Chicha morada natural de 1 litro', precioVenta: 7.00, costo: 2.50, categoriaId: catIds[2], imagen: 'assets/img/chicha_morada_1780771873048.png', stockActual: 50");
content = content.replace(/'Agua Mineral 500ml', .*? imagen: '.*?', stockActual: 0/g, "'Agua Mineral 500ml', descripcion: 'Agua mineral San Luis 500ml', precioVenta: 3.00, costo: 1.00, categoriaId: catIds[2], imagen: 'assets/img/inca_kola_1780771861837.png', stockActual: 50");
content = content.replace(/'Torta Tres Leches', .*? imagen: '.*?', stockActual: 0/g, "'Torta Tres Leches', descripcion: 'Porción de torta tres leches', precioVenta: 10.00, costo: 4.50, categoriaId: catIds[3], imagen: 'assets/img/torta_tres_leches_1780771905026.png', stockActual: 50");
content = content.replace(/'Gelatina', .*? imagen: '.*?', stockActual: 0/g, "'Gelatina', descripcion: 'Porción de gelatina de fresa', precioVenta: 5.00, costo: 1.50, categoriaId: catIds[3], imagen: 'assets/img/torta_tres_leches_1780771905026.png', stockActual: 50");
content = content.replace(/'Combo Personal', .*? imagen: '.*?', stockActual: 0/g, "'Combo Personal', descripcion: '1/4 pollo + papas + bebida 500ml', precioVenta: 25.00, costo: 13.00, categoriaId: catIds[4], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50");
content = content.replace(/'Combo Familiar', .*? imagen: '.*?', stockActual: 0/g, "'Combo Familiar', descripcion: 'Pollo entero + papas + ensalada + Inca Kola 1.5L', precioVenta: 65.00, costo: 33.00, categoriaId: catIds[4], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50");
content = content.replace(/'Combo Broaster', .*? imagen: '.*?', stockActual: 0/g, "'Combo Broaster', descripcion: '8 pzas broaster + papas + 2 bebidas', precioVenta: 58.00, costo: 30.00, categoriaId: catIds[4], imagen: 'assets/img/pollo_broaster_1780771816568.png', stockActual: 50");

fs.writeFileSync('src/app/core/database/database.service.ts', content);
