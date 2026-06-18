import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Cliente } from '../models';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  constructor(private db: DatabaseService) {}

  async obtenerTodos(): Promise<Cliente[]> {
    return this.db.clientes.orderBy('nombre').toArray();
  }

  async obtenerPorId(id: number): Promise<Cliente | undefined> {
    return this.db.clientes.get(id);
  }

  async crear(cliente: Cliente): Promise<number> {
    return this.db.clientes.add(cliente);
  }

  async actualizar(id: number, cliente: Partial<Cliente>): Promise<void> {
    await this.db.clientes.update(id, cliente);
  }

  async eliminar(id: number): Promise<void> {
    await this.db.clientes.delete(id);
  }

  async buscar(termino: string): Promise<Cliente[]> {
    const t = termino.toLowerCase();
    return this.db.clientes
      .filter(c => c.nombre.toLowerCase().includes(t) || c.telefono.includes(t))
      .toArray();
  }

  async incrementarCompras(clienteId: number, monto: number): Promise<void> {
    const cliente = await this.db.clientes.get(clienteId);
    if (cliente) {
      await this.db.clientes.update(clienteId, {
        totalCompras: cliente.totalCompras + monto
      });
    }
  }
}
