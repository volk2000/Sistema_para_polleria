const fs = require('fs');
let content = fs.readFileSync('src/app/core/database/database.service.ts', 'utf8');

content = content.replace('const ventasMock = [];', 'const ventasMock: Venta[] = [];');
content = content.replace('metodoPago: metodo,', 'metodoPago: metodo as Venta["metodoPago"],');
content = content.replace("tipoPedido: Math.random() > 0.5 ? 'local' : 'llevar'", "tipoPedido: (Math.random() > 0.5 ? 'local' : 'llevar') as Venta['tipoPedido']");

fs.writeFileSync('src/app/core/database/database.service.ts', content);
