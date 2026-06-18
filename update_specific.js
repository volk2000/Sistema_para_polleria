const fs = require('fs');
let content = fs.readFileSync('src/app/core/database/database.service.ts', 'utf8');

content = content.replace(/(nombre: 'Gelatina', .*? imagen: )'[^']+'/g, "$1'assets/img/gelatina_1780772654549.png'");
content = content.replace(/(nombre: 'Coca-Cola 1L', .*? imagen: )'[^']+'/g, "$1'assets/img/coca_cola_1780772666655.png'");
content = content.replace(/(nombre: '1.4 Pollo a la Brasa', .*? imagen: )'[^']+'/g, "$1'assets/img/cuarto_pollo_1780772677709.png'");
content = content.replace(/(nombre: 'Agua Mineral 500ml', .*? imagen: )'[^']+'/g, "$1'assets/img/agua_mineral_1780772697884.png'");
content = content.replace(/(nombre: 'Combo Broaster', .*? imagen: )'[^']+'/g, "$1'assets/img/balde_broaster_1780772710441.png'");
content = content.replace(/(nombre: 'Combo Familiar', .*? imagen: )'[^']+'/g, "$1'assets/img/combo_familiar_1780772722599.png'");
content = content.replace(/(nombre: 'Combo Personal', .*? imagen: )'[^']+'/g, "$1'assets/img/combo_personal_1780772742857.png'");
content = content.replace(/(nombre: 'Pollo Entero a la Brasa', .*? imagen: )'[^']+'/g, "$1'assets/img/pollo_entero_papas_1780772755179.png'");

content = content.replace(/(nombre: 'Pollo Entero a la Brasa', descripcion: )'[^']+'/g, "$1'Pollo entero dorado al carbón con papas'");
content = content.replace(/(nombre: 'Combo Broaster', descripcion: )'[^']+'/g, "$1'Balde de piezas broaster + papas + 2 bebidas'");
content = content.replace(/(nombre: 'Combo Familiar', descripcion: )'[^']+'/g, "$1'Pollo entero + papas + ensalada + bebida grande'");
content = content.replace(/(nombre: 'Combo Personal', descripcion: )'[^']+'/g, "$1'1/4 pollo + papas + gaseosa personal'");

fs.writeFileSync('src/app/core/database/database.service.ts', content);
