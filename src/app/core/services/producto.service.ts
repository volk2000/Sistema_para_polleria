import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Producto, Categoria } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  constructor(private db: DatabaseService) {}

  async obtenerTodos(): Promise<Producto[]> {
    const productos = await this.db.productos.orderBy('nombre').toArray();
    return this.aplicarStockDinamico(productos);
  }

  async obtenerActivos(): Promise<Producto[]> {
    const productos = await this.db.productos.where('activo').equals(1).toArray();
    return this.aplicarStockDinamico(productos);
  }

  async obtenerPorCategoria(categoriaId: number): Promise<Producto[]> {
    const productos = await this.db.productos
      .where('categoriaId').equals(categoriaId)
      .and(p => p.activo)
      .toArray();
    return this.aplicarStockDinamico(productos);
  }

  async obtenerPorId(id: number): Promise<Producto | undefined> {
    const p = await this.db.productos.get(id);
    if (!p) return undefined;
    return (await this.aplicarStockDinamico([p]))[0];
  }

  async crear(producto: Producto): Promise<number> {
    return this.db.productos.add(producto);
  }

  async actualizar(id: number, producto: Partial<Producto>): Promise<void> {
    await this.db.productos.update(id, producto);
  }

  async eliminar(id: number): Promise<void> {
    await this.db.productos.update(id, { activo: false });
  }

  async buscar(termino: string): Promise<Producto[]> {
    const t = termino.toLowerCase();
    const productos = await this.db.productos
      .filter(p => p.activo && p.nombre.toLowerCase().includes(t))
      .toArray();
    return this.aplicarStockDinamico(productos);
  }

  // Categorías
  async obtenerCategorias(): Promise<Categoria[]> {
    return this.db.categorias.orderBy('orden').toArray();
  }

  async crearCategoria(cat: Categoria): Promise<number> {
    return this.db.categorias.add(cat);
  }

  async actualizarCategoria(id: number, cat: Partial<Categoria>): Promise<void> {
    await this.db.categorias.update(id, cat);
  }

  async eliminarCategoria(id: number): Promise<void> {
    await this.db.categorias.delete(id);
  }

  async actualizarStock(productoId: number, cantidad: number): Promise<void> {
    const prod = await this.db.productos.get(productoId);
    if (prod && (!prod.receta || prod.receta.length === 0)) {
      await this.db.productos.update(productoId, {
        stockActual: prod.stockActual + cantidad
      });
    }
  }

  private async aplicarStockDinamico(productos: Producto[]): Promise<Producto[]> {
    const insumos = await this.db.insumos.toArray();
    const insumosMap = new Map(insumos.map(i => [i.id, i.stockActual]));

    return productos.map(p => {
      if (p.receta && p.receta.length > 0) {
        let maxPosible = Infinity;
        for (const rec of p.receta) {
          const stockInsumo = insumosMap.get(rec.insumoId) || 0;
          const cantPosible = Math.floor(stockInsumo / rec.cantidad);
          if (cantPosible < maxPosible) {
            maxPosible = cantPosible;
          }
        }
        p.stockActual = maxPosible === Infinity ? 0 : maxPosible;
      }
      return p;
    });
  }
}
