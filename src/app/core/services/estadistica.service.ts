import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Venta } from '../models';

@Injectable({ providedIn: 'root' })
export class EstadisticaService {
  constructor(private db: DatabaseService) {}

  async obtenerMesesDisponibles(): Promise<{ label: string; inicio: Date; fin: Date }[]> {
    const ventas = await this.db.ventas.orderBy('fecha').toArray();
    const meses = new Map<string, { label: string; inicio: Date; fin: Date }>();
    
    // Si no hay ventas, agregamos al menos el mes actual
    if (ventas.length === 0) {
      const hoy = new Date();
      ventas.push({ fecha: hoy } as Venta);
    }

    for (const v of ventas) {
      const d = new Date(v.fecha);
      const m = d.getMonth();
      const y = d.getFullYear();
      const key = `${y}-${m}`;
      if (!meses.has(key)) {
        const inicio = new Date(y, m, 1);
        const fin = new Date(y, m + 1, 0, 23, 59, 59, 999);
        const nombreMes = inicio.toLocaleDateString('es-PE', { month: 'long', year: 'numeric' });
        meses.set(key, { label: nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1), inicio, fin });
      }
    }
    return Array.from(meses.values()).reverse();
  }

  async ventasPorDia(dias: number = 7): Promise<{ fecha: string; total: number; cantidad: number }[]> {
    const resultado: { fecha: string; total: number; cantidad: number }[] = [];
    const hoy = new Date();

    for (let i = dias - 1; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(fecha.getDate() - i);
      const inicio = new Date(fecha);
      inicio.setHours(0, 0, 0, 0);
      const fin = new Date(fecha);
      fin.setHours(23, 59, 59, 999);

      const ventas = await this.db.ventas
        .where('fecha')
        .between(inicio, fin, true, true)
        .toArray();

      const completadas = ventas.filter(v => v.estado === 'completada');
      resultado.push({
        fecha: fecha.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' }),
        total: +completadas.reduce((s, v) => s + v.total, 0).toFixed(2),
        cantidad: completadas.length
      });
    }
    return resultado;
  }

  async ventasPorDiaEnRango(inicio: Date, fin: Date): Promise<{ fecha: string; total: number }[]> {
    const ventasArr = await this.db.ventas.where('fecha').between(inicio, fin, true, true).toArray();
    const completadas = ventasArr.filter(v => v.estado === 'completada');
    
    const mapa = new Map<number, number>();
    for (const v of completadas) {
      const dia = new Date(v.fecha).getDate();
      mapa.set(dia, (mapa.get(dia) || 0) + v.total);
    }
    
    const diasEnMes = fin.getDate();
    const resultado = [];
    for (let i = 1; i <= diasEnMes; i++) {
       resultado.push({
         fecha: `Día ${i}`,
         total: +(mapa.get(i) || 0).toFixed(2)
       });
    }
    return resultado;
  }

  async productosMasVendidos(limit: number = 5, inicio?: Date, fin?: Date): Promise<{ nombre: string; cantidad: number; total: number }[]> {
    let ventas = await this.db.ventas.filter(v => v.estado === 'completada').toArray();
    if (inicio && fin) {
      ventas = ventas.filter(v => { const d = new Date(v.fecha); return d >= inicio && d <= fin; });
    }
    const mapa = new Map<string, { cantidad: number; total: number }>();

    for (const venta of ventas) {
      for (const item of venta.items) {
        const existing = mapa.get(item.nombre) || { cantidad: 0, total: 0 };
        existing.cantidad += item.cantidad;
        existing.total += item.subtotal;
        mapa.set(item.nombre, existing);
      }
    }

    return Array.from(mapa.entries())
      .map(([nombre, data]) => ({ nombre, ...data }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, limit);
  }

  async ventasPorMetodoPago(inicio?: Date, fin?: Date): Promise<{ metodo: string; total: number; cantidad: number }[]> {
    let ventas = await this.db.ventas.filter(v => v.estado === 'completada').toArray();
    if (inicio && fin) {
      ventas = ventas.filter(v => { const d = new Date(v.fecha); return d >= inicio && d <= fin; });
    }
    const mapa = new Map<string, { total: number; cantidad: number }>();

    for (const venta of ventas) {
      const m = venta.metodoPago;
      const existing = mapa.get(m) || { total: 0, cantidad: 0 };
      existing.total += venta.total;
      existing.cantidad++;
      mapa.set(m, existing);
    }

    const labels: Record<string, string> = {
      efectivo: 'Efectivo',
      yape: 'Yape',
      plin: 'Plin',
      tarjeta: 'Tarjeta'
    };

    return Array.from(mapa.entries())
      .map(([metodo, data]) => ({ metodo: labels[metodo] || metodo, ...data }));
  }

  async ventasPorCategoria(inicio?: Date, fin?: Date): Promise<{ categoria: string; total: number }[]> {
    let ventas = await this.db.ventas.filter(v => v.estado === 'completada').toArray();
    if (inicio && fin) {
      ventas = ventas.filter(v => { const d = new Date(v.fecha); return d >= inicio && d <= fin; });
    }
    const productos = await this.db.productos.toArray();
    const categorias = await this.db.categorias.toArray();

    const prodCatMap = new Map(productos.map(p => [p.id!, p.categoriaId]));
    const catNameMap = new Map(categorias.map(c => [c.id!, c.nombre]));
    const mapa = new Map<string, number>();

    for (const venta of ventas) {
      for (const item of venta.items) {
        const catId = prodCatMap.get(item.productoId);
        const catName = catId ? catNameMap.get(catId) || 'Otros' : 'Otros';
        mapa.set(catName, (mapa.get(catName) || 0) + item.subtotal);
      }
    }

    return Array.from(mapa.entries())
      .map(([categoria, total]) => ({ categoria, total: +total.toFixed(2) }));
  }

  async resumenGeneral(): Promise<{
    ventasHoy: number;
    ingresoHoy: number;
    ticketPromedio: number;
    clientesHoy: number;
    ventasSemana: number;
    ingresoSemana: number;
  }> {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const finHoy = new Date();
    finHoy.setHours(23, 59, 59, 999);

    const inicioSemana = new Date(hoy);
    inicioSemana.setDate(inicioSemana.getDate() - 6);

    const ventasHoyArr = await this.db.ventas
      .where('fecha').between(hoy, finHoy, true, true)
      .toArray();
    const completadasHoy = ventasHoyArr.filter(v => v.estado === 'completada');

    const ventasSemanaArr = await this.db.ventas
      .where('fecha').between(inicioSemana, finHoy, true, true)
      .toArray();
    const completadasSemana = ventasSemanaArr.filter(v => v.estado === 'completada');

    const ingresoHoy = completadasHoy.reduce((s, v) => s + v.total, 0);
    const ingresoSemana = completadasSemana.reduce((s, v) => s + v.total, 0);

    return {
      ventasHoy: completadasHoy.length,
      ingresoHoy: +ingresoHoy.toFixed(2),
      ticketPromedio: completadasHoy.length > 0 ? +(ingresoHoy / completadasHoy.length).toFixed(2) : 0,
      clientesHoy: completadasHoy.length,
      ventasSemana: completadasSemana.length,
      ingresoSemana: +ingresoSemana.toFixed(2)
    };
  }

  async resumenRango(inicio: Date, fin: Date) {
    let ventas = await this.db.ventas.where('fecha').between(inicio, fin, true, true).toArray();
    ventas = ventas.filter(v => v.estado === 'completada');
    const total = ventas.reduce((s, v) => s + v.total, 0);
    return {
      ventasTotales: ventas.length,
      ingresoTotal: +total.toFixed(2),
      ticketPromedio: ventas.length > 0 ? +(total / ventas.length).toFixed(2) : 0
    };
  }
}
