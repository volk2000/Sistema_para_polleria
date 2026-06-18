import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Caja, CajaMovimiento } from '../models';

@Injectable({ providedIn: 'root' })
export class CajaService {
  constructor(private db: DatabaseService) {}

  async obtenerCajaAbierta(): Promise<Caja | undefined> {
    return this.db.cajas
      .where('estado').equals('abierta')
      .first();
  }

  async abrirCaja(montoInicial: number): Promise<number> {
    const cajaAbierta = await this.obtenerCajaAbierta();
    if (cajaAbierta) throw new Error('Ya hay una caja abierta');

    const cajaId = await this.db.cajas.add({
      fechaApertura: new Date(),
      montoInicial,
      totalIngresos: 0,
      totalEgresos: 0,
      montoEsperado: montoInicial,
      estado: 'abierta'
    });

    await this.db.cajaMovimientos.add({
      tipo: 'apertura',
      monto: montoInicial,
      descripcion: 'Apertura de caja',
      fecha: new Date(),
      cajaId
    });

    return cajaId;
  }

  async registrarIngreso(monto: number, descripcion: string): Promise<void> {
    const caja = await this.obtenerCajaAbierta();
    if (!caja?.id) throw new Error('No hay caja abierta');

    await this.db.cajaMovimientos.add({
      tipo: 'ingreso',
      monto,
      descripcion,
      fecha: new Date(),
      cajaId: caja.id
    });

    await this.db.cajas.update(caja.id, {
      totalIngresos: caja.totalIngresos + monto,
      montoEsperado: caja.montoEsperado + monto
    });
  }

  async registrarEgreso(monto: number, descripcion: string): Promise<void> {
    const caja = await this.obtenerCajaAbierta();
    if (!caja?.id) throw new Error('No hay caja abierta');

    await this.db.cajaMovimientos.add({
      tipo: 'egreso',
      monto,
      descripcion,
      fecha: new Date(),
      cajaId: caja.id
    });

    await this.db.cajas.update(caja.id, {
      totalEgresos: caja.totalEgresos + monto,
      montoEsperado: caja.montoEsperado - monto
    });
  }

  async cerrarCaja(montoReal: number): Promise<void> {
    const caja = await this.obtenerCajaAbierta();
    if (!caja?.id) throw new Error('No hay caja abierta');

    const diferencia = montoReal - caja.montoEsperado;

    await this.db.cajaMovimientos.add({
      tipo: 'cierre',
      monto: montoReal,
      descripcion: `Cierre de caja. Diferencia: ${diferencia >= 0 ? '+' : ''}${diferencia.toFixed(2)}`,
      fecha: new Date(),
      cajaId: caja.id
    });

    await this.db.cajas.update(caja.id, {
      fechaCierre: new Date(),
      montoReal,
      diferencia,
      estado: 'cerrada'
    });
  }

  async obtenerMovimientosCaja(cajaId: number): Promise<CajaMovimiento[]> {
    return this.db.cajaMovimientos
      .where('cajaId').equals(cajaId)
      .toArray();
  }

  async obtenerHistorialCajas(): Promise<Caja[]> {
    return this.db.cajas.orderBy('fechaApertura').reverse().toArray();
  }
}
