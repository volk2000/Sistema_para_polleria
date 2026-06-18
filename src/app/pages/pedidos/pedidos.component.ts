import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../../core/services/venta.service';
import { CajaService } from '../../core/services/caja.service';
import { ConfiguracionService } from '../../core/services/configuracion.service';
import { Venta, Configuracion } from '../../core/models';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.scss'
})
export class PedidosComponent implements OnInit, OnDestroy {
  pedidos: Venta[] = [];
  pendientes: Venta[] = [];
  preparando: Venta[] = [];
  listos: Venta[] = [];
  cobrosPendientes: Venta[] = [];
  config: Configuracion | null = null;
  timer: any;
  now: Date = new Date();

  // Modal Cobrar
  showCheckout = false;
  pedidoACobrar: Venta | null = null;
  metodoPago: 'efectivo' | 'yape' | 'plin' | 'tarjeta' = 'efectivo';
  montoPagado: number = 0;
  
  toasts: { message: string; type: string }[] = [];

  constructor(
    private ventaService: VentaService,
    private cajaService: CajaService,
    private configService: ConfiguracionService
  ) {}

  async ngOnInit() {
    this.config = await this.configService.obtener();
    await this.cargarPedidos();
    
    this.timer = setInterval(() => {
      this.now = new Date();
      // Auto refresh every 5 seconds
      if (this.now.getTime() % 5000 < 1000) {
        this.cargarPedidos();
      }
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  async cargarPedidos() {
    this.pedidos = await this.ventaService.obtenerPedidosCocina();
    this.pendientes = this.pedidos.filter(p => p.estadoCocina === 'pendiente');
    this.preparando = this.pedidos.filter(p => p.estadoCocina === 'preparando');
    this.listos = this.pedidos.filter(p => p.estadoCocina === 'listo');
    this.cobrosPendientes = this.pedidos.filter(p => p.estadoCocina === 'entregado' && p.estado === 'pendiente');
  }

  trackByPedido(index: number, pedido: Venta): number | undefined {
    return pedido.id;
  }

  getTiempoTranscurrido(inicio?: Date): string {
    if (!inicio) return '00:00';
    const diff = this.now.getTime() - new Date(inicio).getTime();
    if (diff < 0) return '00:00';
    
    const min = Math.floor(diff / 60000);
    const sec = Math.floor((diff % 60000) / 1000);
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  }

  esPedidoRetrasado(inicio?: Date): boolean {
    if (!inicio) return false;
    const diff = this.now.getTime() - new Date(inicio).getTime();
    // Consider delayed if more than 15 minutes (900000 ms)
    return diff > 900000;
  }

  async cambiarEstadoCocina(pedido: Venta, nuevoEstado: 'pendiente' | 'preparando' | 'listo' | 'entregado') {
    await this.ventaService.actualizarEstadoCocina(pedido.id!, nuevoEstado);
    this.mostrarToast(`Estado actualizado a ${nuevoEstado}`, 'success');
    await this.cargarPedidos();
  }

  abrirCobrar(pedido: Venta) {
    this.pedidoACobrar = pedido;
    this.montoPagado = pedido.total;
    this.metodoPago = 'efectivo';
    this.showCheckout = true;
  }

  cerrarCheckout() {
    this.showCheckout = false;
    this.pedidoACobrar = null;
  }

  get vuelto(): number {
    if (this.metodoPago !== 'efectivo' || !this.pedidoACobrar) return 0;
    return +(this.montoPagado - this.pedidoACobrar.total).toFixed(2);
  }

  async confirmarCobro() {
    if (!this.pedidoACobrar) return;
    if (this.metodoPago === 'efectivo' && this.montoPagado < this.pedidoACobrar.total) {
      this.mostrarToast('El monto pagado es insuficiente', 'error');
      return;
    }

    try {
      await this.ventaService.pagarVentaPendiente(
        this.pedidoACobrar.id!,
        this.metodoPago,
        this.metodoPago === 'efectivo' ? this.montoPagado : this.pedidoACobrar.total,
        this.metodoPago === 'efectivo' ? this.vuelto : 0
      );

      try {
        await this.cajaService.registrarIngreso(this.pedidoACobrar.total, `Cobro Pedido ${this.pedidoACobrar.numeroTicket}`);
      } catch (e) {
        // Caja no abierta
      }

      this.mostrarToast('¡Cobro registrado con éxito!', 'success');
      this.cerrarCheckout();
      await this.cargarPedidos();
    } catch (error) {
      this.mostrarToast('Error al procesar el cobro', 'error');
    }
  }

  mostrarToast(message: string, type: string) {
    const toast = { message, type };
    this.toasts.push(toast);
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t !== toast);
    }, 3000);
  }
}
