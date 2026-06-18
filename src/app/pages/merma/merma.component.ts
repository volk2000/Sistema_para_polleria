import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MermaService } from '../../core/services/merma.service';
import { ProductoService } from '../../core/services/producto.service';
import { DatabaseService } from '../../core/database/database.service';
import { Merma, Producto, Categoria, Insumo } from '../../core/models';

  @Component({
  selector: 'app-merma',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './merma.component.html',
  styleUrl: './merma.component.scss'
})
export class MermaComponent implements OnInit {
  mermas: Merma[] = [];
  productos: Producto[] = [];
  categorias: Categoria[] = [];
  insumos: Insumo[] = [];
  showModal = false;
  totalPerdido = 0;

  tipoSeleccionado: 'insumo' | 'producto' = 'producto';
  categoriaSeleccionadaId: number | null = null;
  itemsFiltrados: any[] = [];

  form = {
    itemId: 0,
    cantidad: 1,
    motivo: 'vencimiento' as Merma['motivo']
  };
  toasts: { message: string; type: string }[] = [];

  constructor(
    private mermaService: MermaService,
    private productoService: ProductoService,
    private db: DatabaseService
  ) {}

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    this.mermas = await this.mermaService.obtenerTodas();
    this.productos = (await this.productoService.obtenerTodos()).filter(p => p.activo);
    this.categorias = await this.productoService.obtenerCategorias();
    this.insumos = await this.db.insumos.toArray();
    this.totalPerdido = this.mermas.reduce((s, m) => s + m.costoEstimado, 0);
  }

  abrirModal() {
    this.tipoSeleccionado = 'producto';
    this.categoriaSeleccionadaId = this.categorias.length > 0 ? this.categorias[0].id! : null;
    this.form = { itemId: 0, cantidad: 1, motivo: 'vencimiento' };
    this.actualizarOpciones();
    this.showModal = true;
  }

  actualizarOpciones() {
    if (this.tipoSeleccionado === 'insumo') {
      this.itemsFiltrados = this.insumos;
    } else {
      if (this.categoriaSeleccionadaId) {
        this.itemsFiltrados = this.productos.filter(p => p.categoriaId === Number(this.categoriaSeleccionadaId));
      } else {
        this.itemsFiltrados = [];
      }
    }
    this.form.itemId = this.itemsFiltrados.length > 0 ? this.itemsFiltrados[0].id : 0;
  }

  onTipoOCategoriaChange() {
    this.actualizarOpciones();
  }

  async registrarMerma() {
    if (!this.form.itemId || this.form.cantidad <= 0) return;
    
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

    const costoEstimado = costoUnitario * this.form.cantidad;

    const merma: Merma = {
      cantidad: this.form.cantidad,
      motivo: this.form.motivo,
      descripcion: '',
      costoEstimado: costoEstimado,
      fecha: new Date()
    };
    
    if (this.tipoSeleccionado === 'insumo') {
       merma.insumoId = this.form.itemId;
       merma.insumoNombre = nombreItem;
    } else {
       merma.productoId = this.form.itemId;
       merma.productoNombre = nombreItem;
    }

    await this.mermaService.registrar(merma);
    this.showModal = false;
    this.mostrarToast('Merma registrada', 'success');
    await this.cargarDatos();
  }

  getMotivoLabel(m: string): string {
    const map: Record<string, string> = { vencimiento: 'Vencimiento', 'daño': 'Daño', sobreproduccion: 'Sobreproducción', otro: 'Otro' };
    return map[m] || m;
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type }; this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
