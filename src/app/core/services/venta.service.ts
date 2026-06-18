import { Injectable, Injector } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Venta, VentaItem } from '../models';
import { CajaService } from './caja.service';

@Injectable({ providedIn: 'root' })
export class VentaService {
  constructor(private db: DatabaseService, private injector: Injector) {}

  async obtenerTodas(): Promise<Venta[]> {
    return this.db.ventas.orderBy('fecha').reverse().toArray();
  }

  async obtenerPorFecha(desde: Date, hasta: Date): Promise<Venta[]> {
    return this.db.ventas
      .where('fecha')
      .between(desde, hasta, true, true)
      .reverse()
      .toArray();
  }

  async obtenerHoy(): Promise<Venta[]> {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date();
    fin.setHours(23, 59, 59, 999);
    return this.obtenerPorFecha(hoy, fin);
  }

  async obtenerPorId(id: number): Promise<Venta | undefined> {
    return this.db.ventas.get(id);
  }

  async crear(venta: Venta): Promise<number> {
    // Descontar stock
    for (const item of venta.items) {
      const prod = await this.db.productos.get(item.productoId);
      if (prod) {
        if (prod.receta && prod.receta.length > 0) {
          // Descontar de insumos
          for (const rec of prod.receta) {
            const insumo = await this.db.insumos.get(rec.insumoId);
            if (insumo) {
              const cantidadDescontar = rec.cantidad * item.cantidad;
              await this.db.insumos.update(insumo.id!, {
                stockActual: Math.max(0, insumo.stockActual - cantidadDescontar)
              });
              // Registrar movimiento de insumo
              await this.db.movimientosInventario.add({
                insumoId: insumo.id,
                insumoNombre: insumo.nombre,
                tipo: 'salida',
                cantidad: cantidadDescontar,
                motivo: `Venta ${venta.numeroTicket} (Prod: ${prod.nombre})`,
                fecha: venta.fecha,
                referencia: venta.numeroTicket
              });
            }
          }
        } else {
          // Descontar del producto directamente
          await this.db.productos.update(item.productoId, {
            stockActual: Math.max(0, prod.stockActual - item.cantidad)
          });
          // Registrar movimiento de producto
          await this.db.movimientosInventario.add({
            productoId: item.productoId,
            productoNombre: item.nombre,
            tipo: 'salida',
            cantidad: item.cantidad,
            motivo: `Venta ${venta.numeroTicket}`,
            fecha: venta.fecha,
            referencia: venta.numeroTicket
          });
        }
      }
    }
    return this.db.ventas.add(venta);
  }

  async anular(id: number): Promise<void> {
    const venta = await this.db.ventas.get(id);
    if (venta && venta.estado !== 'anulada') {
      // Devolver stock
      for (const item of venta.items) {
        const prod = await this.db.productos.get(item.productoId);
        if (prod) {
          if (prod.receta && prod.receta.length > 0) {
            // Devolver a insumos
            for (const rec of prod.receta) {
              const insumo = await this.db.insumos.get(rec.insumoId);
              if (insumo) {
                const cantidadDevolver = rec.cantidad * item.cantidad;
                await this.db.insumos.update(insumo.id!, {
                  stockActual: insumo.stockActual + cantidadDevolver
                });
                await this.db.movimientosInventario.add({
                  insumoId: insumo.id,
                  insumoNombre: insumo.nombre,
                  tipo: 'entrada',
                  cantidad: cantidadDevolver,
                  motivo: `Anulación Venta ${venta.numeroTicket} (Prod: ${prod.nombre})`,
                  fecha: new Date(),
                  referencia: venta.numeroTicket
                });
              }
            }
          } else {
            // Devolver al producto
            await this.db.productos.update(item.productoId, {
              stockActual: prod.stockActual + item.cantidad
            });
            await this.db.movimientosInventario.add({
              productoId: item.productoId,
              productoNombre: item.nombre,
              tipo: 'entrada',
              cantidad: item.cantidad,
              motivo: `Anulación Venta ${venta.numeroTicket}`,
              fecha: new Date(),
              referencia: venta.numeroTicket
            });
          }
        }
      }
      await this.db.ventas.update(id, { estado: 'anulada' });
      
      if (venta.estado === 'completada') {
        try {
          const cajaService = this.injector.get(CajaService);
          await cajaService.registrarEgreso(venta.total, `Anulación Venta ${venta.numeroTicket}`);
        } catch(e) {}
      }
    }
  }

  async generarNumeroTicket(): Promise<string> {
    const count = await this.db.ventas.count();
    return `T-${String(count + 1).padStart(6, '0')}`;
  }

  async obtenerPorCliente(clienteId: number): Promise<Venta[]> {
    return this.db.ventas
      .where('clienteId').equals(clienteId)
      .reverse()
      .toArray();
  }

  async totalVentasHoy(): Promise<number> {
    const ventas = await this.obtenerHoy();
    return ventas
      .filter(v => v.estado === 'completada')
      .reduce((sum, v) => sum + v.total, 0);
  }

  async obtenerPedidosCocina(): Promise<Venta[]> {
    const todas = await this.db.ventas.toArray();
    return todas
      .filter(v => v.estado !== 'anulada' && v.estadoCocina && (v.estadoCocina !== 'entregado' || v.estado === 'pendiente'))
      .sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  }

  async actualizarEstadoCocina(id: number, estadoCocina: 'pendiente' | 'preparando' | 'listo' | 'entregado'): Promise<void> {
    await this.db.ventas.update(id, { estadoCocina });
  }

  async pagarVentaPendiente(id: number, metodoPago: Venta['metodoPago'], montoPagado: number, vuelto: number): Promise<void> {
    await this.db.ventas.update(id, {
      estado: 'completada',
      metodoPago,
      montoPagado,
      vuelto
    });
  }
}
