import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../core/services/producto.service';
import { Producto, Categoria } from '../../core/models';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.scss'
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  categorias: Categoria[] = [];
  filtrados: Producto[] = [];
  busqueda = '';
  vistaCards = true;

  showModal = false;
  editando: Producto | null = null;
  showCategoriaModal = false;

  form: any = {};
  catForm = { nombre: '', icono: '📦', color: '#E65100' };
  toasts: { message: string; type: string }[] = [];

  constructor(private productoService: ProductoService) {}

  async ngOnInit() { await this.cargarDatos(); }

  async cargarDatos() {
    this.productos = await this.productoService.obtenerTodos();
    this.categorias = await this.productoService.obtenerCategorias();
    this.filtrados = this.productos.filter(p => p.activo);
  }

  buscar() {
    const t = this.busqueda.toLowerCase();
    this.filtrados = this.productos.filter(p =>
      p.activo && (p.nombre.toLowerCase().includes(t) || this.getCategoriaNombre(p.categoriaId).toLowerCase().includes(t))
    );
  }

  getCategoriaNombre(id: number): string {
    return this.categorias.find(c => c.id === id)?.nombre || 'Sin categoría';
  }

  getCategoriaIcono(id: number): string {
    return this.categorias.find(c => c.id === id)?.icono || '📦';
  }

  abrirNuevo() {
    this.editando = null;
    this.form = {
      nombre: '', descripcion: '', precioVenta: 0, costo: 0,
      categoriaId: this.categorias[0]?.id || 0, imagen: '',
      stockActual: 0, stockMinimo: 10, activo: true
    };
    this.showModal = true;
  }

  abrirEditar(p: Producto) {
    this.editando = p;
    this.form = { ...p };
    this.showModal = true;
  }

  async guardar() {
    if (!this.form.nombre.trim()) return;
    if (this.editando?.id) {
      await this.productoService.actualizar(this.editando.id, this.form);
      this.mostrarToast('Producto actualizado', 'success');
    } else {
      await this.productoService.crear({ ...this.form, creadoEn: new Date() });
      this.mostrarToast('Producto creado', 'success');
    }
    this.showModal = false;
    await this.cargarDatos();
  }

  async eliminar(p: Producto) {
    if (confirm(`¿Desactivar "${p.nombre}"?`)) {
      await this.productoService.eliminar(p.id!);
      this.mostrarToast('Producto desactivado', 'success');
      await this.cargarDatos();
    }
  }

  onImagenChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => { this.form.imagen = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  async guardarCategoria() {
    if (!this.catForm.nombre.trim()) return;
    await this.productoService.crearCategoria({
      ...this.catForm, orden: this.categorias.length + 1
    } as Categoria);
    this.showCategoriaModal = false;
    this.mostrarToast('Categoría creada', 'success');
    await this.cargarDatos();
  }

  async eliminarCategoria(c: Categoria) {
    if (confirm(`¿Eliminar categoría "${c.nombre}"?`)) {
      await this.productoService.eliminarCategoria(c.id!);
      this.mostrarToast('Categoría eliminada', 'success');
      await this.cargarDatos();
    }
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type }; this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
