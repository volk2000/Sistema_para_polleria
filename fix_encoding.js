const fs = require('fs');

const htmlContent = '<div class="page-container">\n' +
'  <div class="flex-between mb-24">\n' +
'    <h1 class="page-title" style="margin-bottom:0"><span class="icon">\uD83D\uDCC8</span> Merma / Desperdicio</h1>\n' +
'    <button class="btn btn-primary" (click)="abrirModal()">\u2795 Registrar Merma</button>\n' +
'  </div>\n' +
'\n' +
'  <div class="kpi-grid" style="grid-template-columns: repeat(3,1fr);">\n' +
'    <div class="kpi-card">\n' +
'      <div class="kpi-icon" style="background:var(--danger-bg);color:var(--danger);">\uD83D\uDCC8</div>\n' +
'      <div class="kpi-info"><div class="kpi-value">{{ mermas.length }}</div><div class="kpi-label">Total Mermas</div></div>\n' +
'    </div>\n' +
'    <div class="kpi-card">\n' +
'      <div class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);">\uD83D\uDCB8</div>\n' +
'      <div class="kpi-info"><div class="kpi-value">S/ {{ totalPerdido.toFixed(2) }}</div><div class="kpi-label">P\u00E9rdida Estimada</div></div>\n' +
'    </div>\n' +
'    <div class="kpi-card">\n' +
'      <div class="kpi-icon" style="background:var(--info-bg);color:var(--info);">\uD83D\uDCCA</div>\n' +
'      <div class="kpi-info"><div class="kpi-value">{{ mermas.length > 0 ? (totalPerdido / mermas.length).toFixed(2) : \'0.00\' }}</div><div class="kpi-label">Promedio/Merma</div></div>\n' +
'    </div>\n' +
'  </div>\n' +
'\n' +
'  <div class="table-container">\n' +
'    <table>\n' +
'      <thead><tr><th>Fecha</th><th>\u00CDtem</th><th>Cantidad</th><th>Motivo</th><th>P\u00E9rdida Est.</th></tr></thead>\n' +
'      <tbody>\n' +
'        <tr *ngFor="let m of mermas">\n' +
'          <td>{{ m.fecha | date:\'dd/MM/yyyy HH:mm\' }}</td>\n' +
'          <td><strong>{{ m.productoNombre || m.insumoNombre }}</strong></td>\n' +
'          <td>{{ m.cantidad }}</td>\n' +
'          <td><span class="badge badge-warning">{{ getMotivoLabel(m.motivo) }}</span></td>\n' +
'          <td class="text-danger">S/ {{ m.costoEstimado.toFixed(2) }}</td>\n' +
'        </tr>\n' +
'        <tr *ngIf="mermas.length === 0"><td colspan="5" class="empty-state">No hay mermas registradas</td></tr>\n' +
'      </tbody>\n' +
'    </table>\n' +
'  </div>\n' +
'</div>\n' +
'\n' +
'<!-- MODAL -->\n' +
'<div class="modal-overlay" *ngIf="showModal" (click)="showModal = false">\n' +
'  <div class="modal-content" (click)="$event.stopPropagation()">\n' +
'    <div class="modal-header"><h2>\uD83D\uDCC8 Registrar Merma</h2><button class="close-btn" (click)="showModal = false">\u2715</button></div>\n' +
'    <div class="form-group"><label>Tipo de \u00CDtem</label>\n' +
'      <select class="form-control" [(ngModel)]="tipoSeleccionado" (change)="onTipoOCategoriaChange()">\n' +
'        <option value="producto">Producto Final</option>\n' +
'        <option value="insumo">Insumo Base / Almac\u00E9n</option>\n' +
'      </select>\n' +
'    </div>\n' +
'    \n' +
'    <div class="form-group" *ngIf="tipoSeleccionado === \'producto\'"><label>Categor\u00EDa</label>\n' +
'      <select class="form-control" [(ngModel)]="categoriaSeleccionadaId" (change)="onTipoOCategoriaChange()">\n' +
'        <option *ngFor="let cat of categorias" [value]="cat.id">{{ cat.nombre }}</option>\n' +
'      </select>\n' +
'    </div>\n' +
'\n' +
'    <div class="form-group"><label>\u00CDtem a registrar</label>\n' +
'      <select class="form-control" [(ngModel)]="form.itemId" *ngIf="itemsFiltrados.length > 0">\n' +
'        <option *ngFor="let item of itemsFiltrados" [ngValue]="item.id">{{ item.nombre }}</option>\n' +
'      </select>\n' +
'      <div class="text-muted" *ngIf="itemsFiltrados.length === 0" style="font-size: 0.85rem; padding: 8px 0;">No hay \u00EDtems disponibles.</div>\n' +
'    </div>\n' +
'    <div class="form-group"><label>Cantidad</label><input type="number" class="form-control" [(ngModel)]="form.cantidad" min="1" /></div>\n' +
'    <div class="form-group"><label>Motivo</label>\n' +
'      <select class="form-control" [(ngModel)]="form.motivo">\n' +
'        <option value="vencimiento">Vencimiento</option><option value="da\u00F1o">Da\u00F1o</option>\n' +
'        <option value="sobreproduccion">Sobreproducci\u00F3n</option><option value="otro">Otro</option>\n' +
'      </select>\n' +
'    </div>\n' +
'    <div class="modal-footer">\n' +
'      <button class="btn btn-outline" (click)="showModal = false">Cancelar</button>\n' +
'      <button class="btn btn-danger" (click)="registrarMerma()">\uD83D\uDCC8 Registrar</button>\n' +
'    </div>\n' +
'  </div>\n' +
'</div>\n' +
'<div class="toast-container"><div *ngFor="let t of toasts" class="toast" [ngClass]="\'toast-\' + t.type">{{ t.message }}</div></div>';

fs.writeFileSync('src/app/pages/merma/merma.component.html', htmlContent, 'utf8');

const tsContent = 'import { Component, OnInit } from \'@angular/core\';\n' +
'import { CommonModule } from \'@angular/common\';\n' +
'import { FormsModule } from \'@angular/forms\';\n' +
'import { MermaService } from \'../../core/services/merma.service\';\n' +
'import { ProductoService } from \'../../core/services/producto.service\';\n' +
'import { DatabaseService } from \'../../core/database/database.service\';\n' +
'import { Merma, Producto, Categoria, Insumo } from \'../../core/models\';\n' +
'\n' +
'  @Component({\n' +
'  selector: \'app-merma\',\n' +
'  standalone: true,\n' +
'  imports: [CommonModule, FormsModule],\n' +
'  templateUrl: \'./merma.component.html\',\n' +
'  styleUrl: \'./merma.component.scss\'\n' +
'})\n' +
'export class MermaComponent implements OnInit {\n' +
'  mermas: Merma[] = [];\n' +
'  productos: Producto[] = [];\n' +
'  categorias: Categoria[] = [];\n' +
'  insumos: Insumo[] = [];\n' +
'  showModal = false;\n' +
'  totalPerdido = 0;\n' +
'\n' +
'  tipoSeleccionado: \'insumo\' | \'producto\' = \'producto\';\n' +
'  categoriaSeleccionadaId: number | null = null;\n' +
'  itemsFiltrados: any[] = [];\n' +
'\n' +
'  form = {\n' +
'    itemId: 0,\n' +
'    cantidad: 1,\n' +
'    motivo: \'vencimiento\' as Merma[\'motivo\']\n' +
'  };\n' +
'  toasts: { message: string; type: string }[] = [];\n' +
'\n' +
'  constructor(\n' +
'    private mermaService: MermaService,\n' +
'    private productoService: ProductoService,\n' +
'    private db: DatabaseService\n' +
'  ) {}\n' +
'\n' +
'  async ngOnInit() {\n' +
'    await this.cargarDatos();\n' +
'  }\n' +
'\n' +
'  async cargarDatos() {\n' +
'    this.mermas = await this.mermaService.obtenerTodas();\n' +
'    this.productos = (await this.productoService.obtenerTodos()).filter(p => p.activo);\n' +
'    this.categorias = await this.productoService.obtenerCategorias();\n' +
'    this.insumos = await this.db.insumos.toArray();\n' +
'    this.totalPerdido = this.mermas.reduce((s, m) => s + m.costoEstimado, 0);\n' +
'  }\n' +
'\n' +
'  abrirModal() {\n' +
'    this.tipoSeleccionado = \'producto\';\n' +
'    this.categoriaSeleccionadaId = this.categorias.length > 0 ? this.categorias[0].id! : null;\n' +
'    this.form = { itemId: 0, cantidad: 1, motivo: \'vencimiento\' };\n' +
'    this.actualizarOpciones();\n' +
'    this.showModal = true;\n' +
'  }\n' +
'\n' +
'  actualizarOpciones() {\n' +
'    if (this.tipoSeleccionado === \'insumo\') {\n' +
'      this.itemsFiltrados = this.insumos;\n' +
'    } else {\n' +
'      if (this.categoriaSeleccionadaId) {\n' +
'        this.itemsFiltrados = this.productos.filter(p => p.categoriaId === Number(this.categoriaSeleccionadaId));\n' +
'      } else {\n' +
'        this.itemsFiltrados = [];\n' +
'      }\n' +
'    }\n' +
'    this.form.itemId = this.itemsFiltrados.length > 0 ? this.itemsFiltrados[0].id : 0;\n' +
'  }\n' +
'\n' +
'  onTipoOCategoriaChange() {\n' +
'    this.actualizarOpciones();\n' +
'  }\n' +
'\n' +
'  async registrarMerma() {\n' +
'    if (!this.form.itemId || this.form.cantidad <= 0) return;\n' +
'    \n' +
'    let costoUnitario = 0;\n' +
'    let nombreItem = \'\';\n' +
'\n' +
'    if (this.tipoSeleccionado === \'insumo\') {\n' +
'      const ins = this.insumos.find(i => i.id === this.form.itemId);\n' +
'      if (ins) nombreItem = ins.nombre;\n' +
'    } else {\n' +
'      const prod = this.productos.find(p => p.id === this.form.itemId);\n' +
'      if (prod) {\n' +
'        nombreItem = prod.nombre;\n' +
'        costoUnitario = prod.costo;\n' +
'      }\n' +
'    }\n' +
'\n' +
'    const costoEstimado = costoUnitario * this.form.cantidad;\n' +
'\n' +
'    const merma: Merma = {\n' +
'      cantidad: this.form.cantidad,\n' +
'      motivo: this.form.motivo,\n' +
'      descripcion: \'\',\n' +
'      costoEstimado: costoEstimado,\n' +
'      fecha: new Date()\n' +
'    };\n' +
'    \n' +
'    if (this.tipoSeleccionado === \'insumo\') {\n' +
'       merma.insumoId = this.form.itemId;\n' +
'       merma.insumoNombre = nombreItem;\n' +
'    } else {\n' +
'       merma.productoId = this.form.itemId;\n' +
'       merma.productoNombre = nombreItem;\n' +
'    }\n' +
'\n' +
'    await this.mermaService.registrar(merma);\n' +
'    this.showModal = false;\n' +
'    this.mostrarToast(\'Merma registrada\', \'success\');\n' +
'    await this.cargarDatos();\n' +
'  }\n' +
'\n' +
'  getMotivoLabel(m: string): string {\n' +
'    const map: Record<string, string> = { vencimiento: \'Vencimiento\', \'da\u00F1o\': \'Da\u00F1o\', sobreproduccion: \'Sobreproducci\u00F3n\', otro: \'Otro\' };\n' +
'    return map[m] || m;\n' +
'  }\n' +
'\n' +
'  mostrarToast(message: string, type: string) {\n' +
'    const t = { message, type }; this.toasts.push(t);\n' +
'    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);\n' +
'  }\n' +
'}\n';

fs.writeFileSync('src/app/pages/merma/merma.component.ts', tsContent, 'utf8');
