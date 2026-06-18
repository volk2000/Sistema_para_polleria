import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../../core/services/cliente.service';
import { VentaService } from '../../core/services/venta.service';
import { Cliente, Venta } from '../../core/models';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.scss'
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  filtrados: Cliente[] = [];
  busqueda = '';
  showModal = false;
  editando: Cliente | null = null;

  form = { nombre: '', telefono: '', direccion: '', notas: '' };
  toasts: { message: string; type: string }[] = [];

  constructor(
    private clienteService: ClienteService,
    private ventaService: VentaService
  ) {}

  async ngOnInit() { await this.cargarDatos(); }

  async cargarDatos() {
    this.clientes = await this.clienteService.obtenerTodos();
    this.filtrados = this.clientes;
  }

  buscar() {
    const t = this.busqueda.toLowerCase();
    this.filtrados = t ? this.clientes.filter(c =>
      c.nombre.toLowerCase().includes(t) || c.telefono.includes(t)
    ) : this.clientes;
  }

  abrirNuevo() {
    this.editando = null;
    this.form = { nombre: '', telefono: '', direccion: '', notas: '' };
    this.showModal = true;
  }

  abrirEditar(c: Cliente) {
    this.editando = c;
    this.form = { nombre: c.nombre, telefono: c.telefono, direccion: c.direccion, notas: c.notas };
    this.showModal = true;
  }

  async guardar() {
    if (!this.form.nombre.trim()) return;
    if (this.editando?.id) {
      await this.clienteService.actualizar(this.editando.id, this.form);
      this.mostrarToast('Cliente actualizado', 'success');
    } else {
      await this.clienteService.crear({ ...this.form, totalCompras: 0, creadoEn: new Date() } as Cliente);
      this.mostrarToast('Cliente creado', 'success');
    }
    this.showModal = false;
    await this.cargarDatos();
  }

  async eliminar(c: Cliente) {
    if (confirm(`¿Eliminar a ${c.nombre}?`)) {
      await this.clienteService.eliminar(c.id!);
      this.mostrarToast('Cliente eliminado', 'success');
      await this.cargarDatos();
    }
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type }; this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
