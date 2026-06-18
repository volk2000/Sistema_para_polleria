// ============================================================
// MODELOS DEL SISTEMA POS POLLERÍA
// ============================================================

export interface Categoria {
  id?: number;
  nombre: string;
  icono: string;
  color: string;
  orden: number;
}

export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precioVenta: number;
  costo: number;
  categoriaId: number;
  imagen: string;
  stockActual: number; // Para productos que no usan receta (ej. bebidas)
  stockMinimo: number;
  activo: boolean;
  creadoEn: Date;
  receta?: { insumoId: number; cantidad: number }[]; // Lista de insumos que componen este producto
}

export interface Insumo {
  id?: number;
  nombre: string;
  unidadMedida: string; // ej: 'Unidad', 'Porción', 'Litro', 'Kg'
  stockActual: number;
  stockMinimo: number;
  activo: boolean;
}

export interface VentaItem {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface Venta {
  id?: number;
  numeroTicket: string;
  fecha: Date;
  items: VentaItem[];
  subtotal: number;
  igv: number;
  total: number;
  metodoPago: 'efectivo' | 'yape' | 'plin' | 'tarjeta' | 'pendiente';
  montoPagado: number;
  vuelto: number;
  clienteId?: number;
  clienteNombre?: string;
  estado: 'pendiente' | 'completada' | 'anulada';
  tipoPedido?: 'local' | 'llevar';
  mesa?: string;
  estadoCocina?: 'pendiente' | 'preparando' | 'listo' | 'entregado';
  tiempoInicio?: Date;
}

export interface Cliente {
  id?: number;
  nombre: string;
  telefono: string;
  direccion: string;
  notas: string;
  totalCompras: number;
  creadoEn: Date;
}

export interface MovimientoInventario {
  id?: number;
  productoId?: number;
  productoNombre?: string;
  insumoId?: number;
  insumoNombre?: string;
  tipo: 'entrada' | 'salida' | 'merma' | 'ajuste';
  cantidad: number;
  motivo: string;
  fecha: Date;
  referencia?: string;
}

export interface Merma {
  id?: number;
  productoId?: number;
  productoNombre?: string;
  insumoId?: number;
  insumoNombre?: string;
  cantidad: number;
  motivo: 'vencimiento' | 'daño' | 'sobreproduccion' | 'otro';
  descripcion: string;
  costoEstimado: number;
  fecha: Date;
}

export interface CajaMovimiento {
  id?: number;
  tipo: 'apertura' | 'ingreso' | 'egreso' | 'cierre';
  monto: number;
  descripcion: string;
  fecha: Date;
  cajaId: number;
}

export interface Caja {
  id?: number;
  fechaApertura: Date;
  fechaCierre?: Date;
  montoInicial: number;
  totalIngresos: number;
  totalEgresos: number;
  montoEsperado: number;
  montoReal?: number;
  diferencia?: number;
  estado: 'abierta' | 'cerrada';
}

export interface Configuracion {
  id?: number;
  nombreNegocio: string;
  logo: string;
  direccion: string;
  telefono: string;
  ruc: string;
  moneda: string;
  igvActivo: boolean;
  igvPorcentaje: number;
  mensajeTicket: string;
  stockMinimoPorDefecto: number;
  modoOscuro: boolean;
}
