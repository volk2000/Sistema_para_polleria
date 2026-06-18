import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventarioService } from '../../core/services/inventario.service';
import { ProductoService } from '../../core/services/producto.service';
import { Producto, MovimientoInventario, Insumo } from '../../core/models';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.scss'
})
export class InventarioComponent implements OnInit {
  itemsInventario: { id: number, nombre: string, stockActual: number, stockMinimo: number, tipo: 'producto'|'insumo', unidadMedida: string }[] = [];
  movimientos: MovimientoInventario[] = [];
  vista: 'stock' | 'movimientos' = 'stock';
  showEntradaModal = false;
  entradaItemId: string = ''; // Format: "tipo-id" e.g. "producto-1"
  entradaCantidad: number = 1;
  entradaMotivo = 'Compra de mercadería';
  toasts: { message: string; type: string }[] = [];

  constructor(
    private inventarioService: InventarioService,
    private productoService: ProductoService
  ) {}

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    const productos = (await this.productoService.obtenerTodos())
      .filter(p => p.activo && (!p.receta || p.receta.length === 0));
    const insumos = await this.inventarioService.obtenerInsumos();

    this.itemsInventario = [
      ...insumos.map(i => ({ id: i.id!, nombre: i.nombre, stockActual: i.stockActual, stockMinimo: i.stockMinimo, tipo: 'insumo' as const, unidadMedida: i.unidadMedida })),
      ...productos.map(p => ({ id: p.id!, nombre: p.nombre, stockActual: p.stockActual, stockMinimo: p.stockMinimo, tipo: 'producto' as const, unidadMedida: 'Unidad' }))
    ];

    this.movimientos = await this.inventarioService.obtenerMovimientos();
  }

  getEstadoStock(item: { stockActual: number, stockMinimo: number }): string {
    if (item.stockActual <= 0) return 'agotado';
    if (item.stockActual <= item.stockMinimo) return 'bajo';
    return 'ok';
  }

  abrirEntrada() {
    this.entradaItemId = this.itemsInventario[0] ? `${this.itemsInventario[0].tipo}-${this.itemsInventario[0].id}` : '';
    this.entradaCantidad = 1;
    this.entradaMotivo = 'Compra de mercadería';
    this.showEntradaModal = true;
  }

  async confirmarEntrada() {
    if (!this.entradaItemId || this.entradaCantidad <= 0) return;
    const [tipo, idStr] = this.entradaItemId.split('-');
    const id = parseInt(idStr, 10);

    if (tipo === 'insumo') {
      await this.inventarioService.registrarEntradaInsumo(id, this.entradaCantidad, this.entradaMotivo);
    } else {
      await this.inventarioService.registrarEntrada(id, this.entradaCantidad, this.entradaMotivo);
    }

    this.showEntradaModal = false;
    this.mostrarToast('Entrada registrada', 'success');
    await this.cargarDatos();
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type };
    this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
