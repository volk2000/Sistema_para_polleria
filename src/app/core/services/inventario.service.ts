import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { MovimientoInventario, Producto, Insumo } from '../models';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  constructor(private db: DatabaseService) {}

  async obtenerMovimientos(): Promise<MovimientoInventario[]> {
    return this.db.movimientosInventario.orderBy('fecha').reverse().toArray();
  }

  async obtenerMovimientosPorFecha(desde: Date, hasta: Date): Promise<MovimientoInventario[]> {
    return this.db.movimientosInventario
      .where('fecha')
      .between(desde, hasta, true, true)
      .reverse()
      .toArray();
  }

  async registrarEntrada(productoId: number, cantidad: number, motivo: string): Promise<void> {
    const prod = await this.db.productos.get(productoId);
    if (prod) {
      await this.db.productos.update(productoId, {
        stockActual: prod.stockActual + cantidad
      });
      await this.db.movimientosInventario.add({
        productoId,
        productoNombre: prod.nombre,
        tipo: 'entrada',
        cantidad,
        motivo,
        fecha: new Date()
      });
    }
  }

  async registrarEntradaInsumo(insumoId: number, cantidad: number, motivo: string): Promise<void> {
    const insumo = await this.db.insumos.get(insumoId);
    if (insumo) {
      await this.db.insumos.update(insumoId, {
        stockActual: insumo.stockActual + cantidad
      });
      await this.db.movimientosInventario.add({
        insumoId,
        insumoNombre: insumo.nombre,
        tipo: 'entrada',
        cantidad,
        motivo,
        fecha: new Date()
      });
    }
  }

  async registrarAjuste(productoId: number, nuevoStock: number, motivo: string): Promise<void> {
    const prod = await this.db.productos.get(productoId);
    if (prod) {
      const diferencia = nuevoStock - prod.stockActual;
      await this.db.productos.update(productoId, { stockActual: nuevoStock });
      await this.db.movimientosInventario.add({
        productoId,
        productoNombre: prod.nombre,
        tipo: 'ajuste',
        cantidad: diferencia,
        motivo,
        fecha: new Date()
      });
    }
  }

  async obtenerProductosBajoStock(): Promise<Producto[]> {
    return this.db.productos
      .filter(p => p.activo && p.stockActual <= p.stockMinimo)
      .toArray();
  }

  async obtenerProductosAgotados(): Promise<Producto[]> {
    return this.db.productos
      .filter(p => p.activo && p.stockActual === 0)
      .toArray();
  }

  async obtenerInsumos(): Promise<Insumo[]> {
    return this.db.insumos.filter(i => i.activo).toArray();
  }
}
