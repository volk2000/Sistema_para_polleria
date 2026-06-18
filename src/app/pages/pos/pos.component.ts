import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { VentaService } from '../../core/services/venta.service';
import { CajaService } from '../../core/services/caja.service';
import { ConfiguracionService } from '../../core/services/configuracion.service';
import { Producto, Categoria, VentaItem, Venta, Configuracion } from '../../core/models';

interface CartItem extends VentaItem {
  imagen?: string;
}

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pos.component.html',
  styleUrl: './pos.component.scss'
})
export class PosComponent implements OnInit {
  categorias: Categoria[] = [];
  productos: Producto[] = [];
  productosFiltrados: Producto[] = [];
  carrito: CartItem[] = [];
  categoriaActiva: number | null = null;
  busqueda = '';
  config: Configuracion | null = null;

  // Checkout
  metodoPago: 'efectivo' | 'yape' | 'plin' | 'tarjeta' | 'pendiente' = 'efectivo';
  montoPagado: number = 0;
  clienteNombre = '';
  tipoPedido: 'local' | 'llevar' = 'local';
  mesa = '';

  // Modal states
  showCheckout = false;
  showTicket = false;
  ultimaVenta: Venta | null = null;

  // Toast
  toasts: { message: string; type: string }[] = [];

  constructor(
    private productoService: ProductoService,
    private ventaService: VentaService,
    private cajaService: CajaService,
    private configService: ConfiguracionService
  ) {}

  async ngOnInit() {
    this.config = await this.configService.obtener();
    this.categorias = await this.productoService.obtenerCategorias();
    this.productos = await this.productoService.obtenerTodos();
    this.productosFiltrados = this.productos.filter(p => p.activo);

    if (this.categorias.length > 0) {
      this.categoriaActiva = null; // Show all initially
    }
  }

  filtrarPorCategoria(categoriaId: number | null) {
    this.categoriaActiva = categoriaId;
    this.aplicarFiltros();
  }

  aplicarFiltros() {
    let filtrados = this.productos.filter(p => p.activo);
    if (this.categoriaActiva) {
      filtrados = filtrados.filter(p => p.categoriaId === this.categoriaActiva);
    }
    if (this.busqueda.trim()) {
      const t = this.busqueda.toLowerCase();
      filtrados = filtrados.filter(p => p.nombre.toLowerCase().includes(t));
    }
    this.productosFiltrados = filtrados;
  }

  onBuscar() {
    this.aplicarFiltros();
  }

  agregarAlCarrito(producto: Producto) {
    const existente = this.carrito.find(c => c.productoId === producto.id);
    if (existente) {
      existente.cantidad++;
      existente.subtotal = existente.cantidad * existente.precioUnitario;
    } else {
      this.carrito.push({
        productoId: producto.id!,
        nombre: producto.nombre,
        cantidad: 1,
        precioUnitario: producto.precioVenta,
        subtotal: producto.precioVenta,
        imagen: producto.imagen
      });
    }
    this.mostrarToast(`${producto.nombre} agregado`, 'success');
  }

  cambiarCantidad(item: CartItem, delta: number) {
    item.cantidad += delta;
    if (item.cantidad <= 0) {
      this.carrito = this.carrito.filter(c => c.productoId !== item.productoId);
    } else {
      item.subtotal = item.cantidad * item.precioUnitario;
    }
  }

  eliminarDelCarrito(item: CartItem) {
    this.carrito = this.carrito.filter(c => c.productoId !== item.productoId);
  }

  limpiarCarrito() {
    this.carrito = [];
  }

  get total(): number {
    return +this.carrito.reduce((s, c) => s + c.subtotal, 0).toFixed(2);
  }

  get igv(): number {
    if (!this.config?.igvActivo) return 0;
    const porcentaje = this.config.igvPorcentaje / 100;
    const subtotalBruto = this.total / (1 + porcentaje);
    return +(this.total - subtotalBruto).toFixed(2);
  }

  get subtotal(): number {
    return +(this.total - this.igv).toFixed(2);
  }

  get vuelto(): number {
    if (this.metodoPago !== 'efectivo') return 0;
    return +(this.montoPagado - this.total).toFixed(2);
  }

  abrirCheckout() {
    if (this.carrito.length === 0) {
      this.mostrarToast('El carrito está vacío', 'error');
      return;
    }
    if (this.tipoPedido === 'local' && !this.mesa.trim()) {
      this.mostrarToast('Ingrese el número de mesa', 'error');
      return;
    }
    this.montoPagado = this.total;
    this.metodoPago = 'efectivo';
    this.showCheckout = true;
  }

  async enviarACocina() {
    if (this.carrito.length === 0) {
      this.mostrarToast('El carrito está vacío', 'error');
      return;
    }
    if (this.tipoPedido === 'local' && !this.mesa.trim()) {
      this.mostrarToast('Ingrese el número de mesa', 'error');
      return;
    }
    this.metodoPago = 'pendiente';
    await this.procesarVenta('pendiente');
  }

  cerrarCheckout() {
    this.showCheckout = false;
  }

  async confirmarVenta() {
    if (this.metodoPago === 'efectivo' && this.montoPagado < this.total) {
      this.mostrarToast('El monto pagado es insuficiente', 'error');
      return;
    }
    await this.procesarVenta('completada');
  }

  private async procesarVenta(estado: 'completada' | 'pendiente') {

    try {
      const numTicket = await this.ventaService.generarNumeroTicket();

      const venta: Venta = {
        numeroTicket: numTicket,
        fecha: new Date(),
        items: this.carrito.map(c => ({
          productoId: c.productoId,
          nombre: c.nombre,
          cantidad: c.cantidad,
          precioUnitario: c.precioUnitario,
          subtotal: c.subtotal
        })),
        subtotal: this.subtotal,
        igv: this.igv,
        total: this.total,
        metodoPago: this.metodoPago,
        montoPagado: this.metodoPago === 'efectivo' ? this.montoPagado : (this.metodoPago === 'pendiente' ? 0 : this.total),
        vuelto: this.metodoPago === 'efectivo' ? this.vuelto : 0,
        clienteNombre: this.clienteNombre || undefined,
        estado: estado,
        tipoPedido: this.tipoPedido,
        mesa: this.tipoPedido === 'local' ? this.mesa : undefined,
        estadoCocina: 'pendiente',
        tiempoInicio: new Date()
      };

      await this.ventaService.crear(venta);

      // Registrar ingreso en caja si está abierta y completada
      if (estado === 'completada') {
        try {
          await this.cajaService.registrarIngreso(venta.total, `Venta ${numTicket}`);
        } catch (e) {
          // Caja no abierta — no pasa nada
        }
      }

      this.ultimaVenta = venta;
      this.showCheckout = false;
      this.showTicket = true;
      this.carrito = [];
      this.clienteNombre = '';
      this.mostrarToast('¡Venta registrada con éxito!', 'success');

      // Recargar productos para actualizar stock
      this.productos = await this.productoService.obtenerTodos();
      this.aplicarFiltros();
    } catch (error) {
      this.mostrarToast('Error al registrar la venta', 'error');
    }
  }

  cerrarTicket() {
    this.showTicket = false;
    this.ultimaVenta = null;
  }

  imprimirTicket() {
    window.print();
  }

  getCategoriaNombre(id: number): string {
    return this.categorias.find(c => c.id === id)?.nombre || '';
  }

  getCategoriaIcono(id: number): string {
    return this.categorias.find(c => c.id === id)?.icono || '📦';
  }

  // Toast notifications
  mostrarToast(message: string, type: string) {
    const toast = { message, type };
    this.toasts.push(toast);
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t !== toast);
    }, 3000);
  }

  montoRapido(monto: number) {
    this.montoPagado = monto;
  }
}
