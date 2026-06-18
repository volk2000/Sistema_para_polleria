const fs = require('fs');

// HTML UPDATE
let htmlContent = fs.readFileSync('src/app/pages/merma/merma.component.html', 'utf8');
htmlContent = htmlContent.replace('<th>Descripción</th>', '');
htmlContent = htmlContent.replace('<th>Producto</th>', '<th>Ítem</th>');
htmlContent = htmlContent.replace(/<td>\{\{ m.descripcion \|\| '-' \}\}<\/td>\r?\n\s*/, '');
htmlContent = htmlContent.replace("<td><strong>{{ m.productoNombre }}</strong></td>", "<td><strong>{{ m.productoNombre || m.insumoNombre }}</strong></td>");
htmlContent = htmlContent.replace('colspan="6"', 'colspan="5"');
fs.writeFileSync('src/app/pages/merma/merma.component.html', htmlContent);

// TS UPDATE
let tsContent = fs.readFileSync('src/app/pages/merma/merma.component.ts', 'utf8');
tsContent = tsContent.replace(/descripcion: ''\r?\n\s*/, '');
tsContent = tsContent.replace(/, descripcion: '' /, ' ');
tsContent = tsContent.replace(/descripcion: this\.form\.descripcion,/, "descripcion: '',");

const newLogic = `
    let costoUnitario = 0;
    let nombreItem = '';

    if (this.tipoSeleccionado === 'insumo') {
      const ins = this.insumos.find(i => i.id === this.form.itemId);
      if (ins) nombreItem = ins.nombre;
    } else {
      const prod = this.productos.find(p => p.id === this.form.itemId);
      if (prod) {
        nombreItem = prod.nombre;
        costoUnitario = prod.costo;
      }
    }

    const costoEstimado = costoUnitario * this.form.cantidad;`;

tsContent = tsContent.replace('costoEstimado: 0', newLogic + '\n      costoEstimado: costoEstimado');

tsContent = tsContent.replace('merma.insumoId = this.form.itemId;', 'merma.insumoId = this.form.itemId;\n       merma.insumoNombre = nombreItem;');
tsContent = tsContent.replace('merma.productoId = this.form.itemId;', 'merma.productoId = this.form.itemId;\n       merma.productoNombre = nombreItem;');

fs.writeFileSync('src/app/pages/merma/merma.component.ts', tsContent);
