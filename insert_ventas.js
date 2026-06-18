const fs = require('fs');
let content = fs.readFileSync('src/app/core/database/database.service.ts', 'utf8');

const mockVentasStr = "\n" +
"    // Mock Ventas\n" +
"    const countVentas = await this.ventas.count();\n" +
"    if (countVentas === 0 && productos.length > 0) {\n" +
"      const ventasMock = [];\n" +
"      const metodos = ['efectivo', 'yape', 'plin', 'tarjeta'];\n" +
"      for (let i = 0; i < 45; i++) {\n" +
"        const d = new Date();\n" +
"        d.setDate(d.getDate() - Math.floor(Math.random() * 7));\n" +
"        d.setHours(12 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), 0);\n" +
"        const p1 = productos[Math.floor(Math.random() * productos.length)];\n" +
"        const cant1 = Math.floor(Math.random() * 2) + 1;\n" +
"        const sub1 = p1.precioVenta * cant1;\n" +
"        const p2 = productos[Math.floor(Math.random() * productos.length)];\n" +
"        const cant2 = Math.floor(Math.random() * 3) + 1;\n" +
"        const sub2 = p2.precioVenta * cant2;\n" +
"        const subtotal = sub1 + sub2;\n" +
"        const total = subtotal;\n" +
"        const subtotalSinIgv = total / 1.18;\n" +
"        const igv = total - subtotalSinIgv;\n" +
"        const metodo = metodos[Math.floor(Math.random() * metodos.length)];\n" +
"        ventasMock.push({\n" +
"          numeroTicket: 'T' + String(1000 + i).padStart(5, '0'),\n" +
"          fecha: d,\n" +
"          items: [\n" +
"            { productoId: p1.id || 1, nombre: p1.nombre, cantidad: cant1, precioUnitario: p1.precioVenta, subtotal: sub1 },\n" +
"            { productoId: p2.id || 2, nombre: p2.nombre, cantidad: cant2, precioUnitario: p2.precioVenta, subtotal: sub2 }\n" +
"          ],\n" +
"          subtotal: subtotalSinIgv,\n" +
"          igv: igv,\n" +
"          total: total,\n" +
"          metodoPago: metodo,\n" +
"          montoPagado: total,\n" +
"          vuelto: 0,\n" +
"          estado: 'completada',\n" +
"          tipoPedido: Math.random() > 0.5 ? 'local' : 'llevar'\n" +
"        });\n" +
"      }\n" +
"      ventasMock.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());\n" +
"      await this.ventas.bulkAdd(ventasMock);\n" +
"    }\n" +
"  }\n";

content = content.replace(/  \}\s*\n\}\s*$/, mockVentasStr + '\n}\n');

fs.writeFileSync('src/app/core/database/database.service.ts', content);
