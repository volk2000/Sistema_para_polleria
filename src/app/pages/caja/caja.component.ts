import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CajaService } from '../../core/services/caja.service';
import { VentaService } from '../../core/services/venta.service';
import { Caja, CajaMovimiento, Venta } from '../../core/models';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './caja.component.html',
  styleUrl: './caja.component.scss'
})
export class CajaComponent implements OnInit {
  cajaAbierta: Caja | null = null;
  movimientos: CajaMovimiento[] = [];
  historial: Caja[] = [];
  ventasDelDia: Venta[] = [];
  vista: 'actual' | 'historial' | 'ventas' = 'actual';

  showAperturaModal = false;
  showGastoModal = false;
  showCierreModal = false;

  montoApertura = 100;
  gastoMonto = 0;
  gastoDescripcion = '';
  montoCierre = 0;

  toasts: { message: string; type: string }[] = [];

  constructor(private cajaService: CajaService, private ventaService: VentaService) {}

  async ngOnInit() { await this.cargarDatos(); }

  async cargarDatos() {
    this.cajaAbierta = (await this.cajaService.obtenerCajaAbierta()) || null;
    if (this.cajaAbierta?.id) {
      this.movimientos = await this.cajaService.obtenerMovimientosCaja(this.cajaAbierta.id);
    }
    this.historial = await this.cajaService.obtenerHistorialCajas();
    this.ventasDelDia = await this.ventaService.obtenerHoy();
  }

  async anularVenta(venta: Venta) {
    if (confirm(`¿Estás seguro de anular la venta ${venta.numeroTicket}? Se devolverá el stock y se registrará como egreso en caja.`)) {
      try {
        await this.ventaService.anular(venta.id!);
        this.mostrarToast('Venta anulada correctamente', 'success');
        await this.cargarDatos();
      } catch (e: any) {
        this.mostrarToast(e.message || 'Error al anular', 'error');
      }
    }
  }

  async abrirCaja() {
    try {
      await this.cajaService.abrirCaja(this.montoApertura);
      this.showAperturaModal = false;
      this.mostrarToast('Caja abierta exitosamente', 'success');
      await this.cargarDatos();
    } catch (e: any) { this.mostrarToast(e.message, 'error'); }
  }

  async registrarGasto() {
    if (this.gastoMonto <= 0 || !this.gastoDescripcion) return;
    try {
      await this.cajaService.registrarEgreso(this.gastoMonto, this.gastoDescripcion);
      this.showGastoModal = false;
      this.gastoMonto = 0; this.gastoDescripcion = '';
      this.mostrarToast('Gasto registrado', 'success');
      await this.cargarDatos();
    } catch (e: any) { this.mostrarToast(e.message, 'error'); }
  }

  async cerrarCaja() {
    try {
      await this.cajaService.cerrarCaja(this.montoCierre);
      this.showCierreModal = false;
      this.mostrarToast('Caja cerrada exitosamente', 'success');
      await this.cargarDatos();
    } catch (e: any) { this.mostrarToast(e.message, 'error'); }
  }

  abrirCierreModal() {
    this.montoCierre = this.cajaAbierta?.montoEsperado || 0;
    this.showCierreModal = true;
  }

  get diferenciaCierre(): number {
    return +(this.montoCierre - (this.cajaAbierta?.montoEsperado || 0)).toFixed(2);
  }

  getMovTipoIcon(tipo: string): string {
    const m: Record<string, string> = { apertura: '🔓', ingreso: '💵', egreso: '💸', cierre: '🔒' };
    return m[tipo] || '📋';
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type }; this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
