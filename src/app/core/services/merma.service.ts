import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Merma } from '../models';

@Injectable({ providedIn: 'root' })
export class MermaService {
  constructor(private db: DatabaseService) {}

  async obtenerTodas(): Promise<Merma[]> {
    return this.db.mermas.orderBy('fecha').reverse().toArray();
  }

  async obtenerPorFecha(desde: Date, hasta: Date): Promise<Merma[]> {
    return this.db.mermas
      .where('fecha')
      .between(desde, hasta, true, true)
      .reverse()
      .toArray();
  }

  async registrar(merma: Merma): Promise<number> {
    // Descontar stock
    if (merma.insumoId) {
      const insumo = await this.db.insumos.get(merma.insumoId);
      if (insumo) {
        await this.db.insumos.update(merma.insumoId, {
          stockActual: Math.max(0, insumo.stockActual - merma.cantidad)
        });
        merma.insumoNombre = insumo.nombre;
        merma.costoEstimado = 0; // Insumos no tienen costo almacenado en esta versión
        
        await this.db.movimientosInventario.add({
          insumoId: merma.insumoId,
          insumoNombre: insumo.nombre,
          tipo: 'merma',
          cantidad: -merma.cantidad,
          motivo: `Merma: ${merma.motivo} - ${merma.descripcion}`,
          fecha: merma.fecha
        });
      }
    } else if (merma.productoId) {
      const prod = await this.db.productos.get(merma.productoId);
      if (prod) {
        if (prod.receta && prod.receta.length > 0) {
          for (const rec of prod.receta) {
            const insumo = await this.db.insumos.get(rec.insumoId);
            if (insumo) {
              await this.db.insumos.update(rec.insumoId, {
                stockActual: Math.max(0, insumo.stockActual - (merma.cantidad * rec.cantidad))
              });
            }
          }
        } else {
          await this.db.productos.update(merma.productoId, {
            stockActual: Math.max(0, prod.stockActual - merma.cantidad)
          });
        }
        merma.productoNombre = prod.nombre;
        merma.costoEstimado = prod.costo * merma.cantidad;

        // Registrar movimiento de inventario
        await this.db.movimientosInventario.add({
          productoId: merma.productoId,
          productoNombre: prod.nombre,
          tipo: 'merma',
          cantidad: -merma.cantidad,
          motivo: `Merma: ${merma.motivo} - ${merma.descripcion}`,
          fecha: merma.fecha
        });
      }
    }
    return this.db.mermas.add(merma);
  }

  async eliminar(id: number): Promise<void> {
    await this.db.mermas.delete(id);
  }

  async totalMermaMes(): Promise<number> {
    const inicio = new Date();
    inicio.setDate(1);
    inicio.setHours(0, 0, 0, 0);
    const mermas = await this.obtenerPorFecha(inicio, new Date());
    return mermas.reduce((sum, m) => sum + m.costoEstimado, 0);
  }
}
