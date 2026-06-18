import Dexie, { Table } from 'dexie';
import { Injectable } from '@angular/core';
import {
  Categoria, Producto, Insumo, Venta, Cliente,
  MovimientoInventario, Merma, CajaMovimiento, Caja, Configuracion
} from '../models';

@Injectable({ providedIn: 'root' })
export class DatabaseService extends Dexie {
  categorias!: Table<Categoria, number>;
  productos!: Table<Producto, number>;
  insumos!: Table<Insumo, number>;
  ventas!: Table<Venta, number>;
  clientes!: Table<Cliente, number>;
  movimientosInventario!: Table<MovimientoInventario, number>;
  mermas!: Table<Merma, number>;
  cajaMovimientos!: Table<CajaMovimiento, number>;
  cajas!: Table<Caja, number>;
  configuracion!: Table<Configuracion, number>;

  constructor() {
    super('PolleriaDB');

    this.version(3).stores({
      categorias: '++id, nombre, orden',
      productos: '++id, nombre, categoriaId, activo',
      insumos: '++id, nombre',
      ventas: '++id, numeroTicket, fecha, estado, clienteId',
      clientes: '++id, nombre, telefono',
      movimientosInventario: '++id, productoId, tipo, fecha',
      mermas: '++id, productoId, motivo, fecha',
      cajaMovimientos: '++id, tipo, fecha, cajaId',
      cajas: '++id, estado, fechaApertura',
      configuracion: '++id'
    });
  }

  async inicializarDatos(): Promise<void> {
    const countCat = await this.categorias.count();
    if (countCat > 0) return;

    // Categorías
    const categorias: Categoria[] = [
      { nombre: 'Pollos', icono: '🍗', color: '#E65100', orden: 1 },
      { nombre: 'Complementos', icono: '🍟', color: '#FF8A50', orden: 2 },
      { nombre: 'Bebidas', icono: '🥤', color: '#1E88E5', orden: 3 },
      { nombre: 'Postres', icono: '🍰', color: '#EC407A', orden: 4 },
      { nombre: 'Combos', icono: '⭐', color: '#FDD835', orden: 5 },
    ];
    const catIds = await this.categorias.bulkAdd(categorias, { allKeys: true });

    // Insumos Base
    const insumosBase: Insumo[] = [
      { nombre: 'Pollo Entero Crudo', unidadMedida: 'Unidad', stockActual: 100, stockMinimo: 20, activo: true },
      { nombre: 'Porción de Papas Base', unidadMedida: 'Porción', stockActual: 100, stockMinimo: 50, activo: true },
      { nombre: 'Porción de Ensalada Base', unidadMedida: 'Porción', stockActual: 100, stockMinimo: 30, activo: true }
    ];
    const insIds = await this.insumos.bulkAdd(insumosBase, { allKeys: true });

    // Productos con imágenes SVG inline y Recetas
    const productos: Producto[] = [
      // Pollos
      { nombre: 'Pollo Entero a la Brasa', descripcion: 'Pollo entero dorado al carbón con papas', precioVenta: 55.00, costo: 28.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_entero_papas_1780772755179.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 1}, {insumoId: insIds[1], cantidad: 4}, {insumoId: insIds[2], cantidad: 2}] },
      { nombre: '1/2 Pollo a la Brasa', descripcion: 'Medio pollo a la brasa con papas y ensalada', precioVenta: 30.00, costo: 15.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 0.5}, {insumoId: insIds[1], cantidad: 2}, {insumoId: insIds[2], cantidad: 1}] },
      { nombre: '1/4 Pollo a la Brasa', descripcion: 'Cuarto de pollo a la brasa con papas y ensalada', precioVenta: 18.00, costo: 9.00, categoriaId: catIds[0], imagen: 'assets/img/cuarto_pollo_1780772677709.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 0.25}, {insumoId: insIds[1], cantidad: 1}, {insumoId: insIds[2], cantidad: 1}] },
      { nombre: 'Pollo Broaster (8 pzas)', descripcion: '8 piezas de pollo broaster crujiente', precioVenta: 48.00, costo: 24.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_broaster_1780771816568.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 1}] },
      { nombre: 'Alitas Broaster x6', descripcion: '6 alitas de pollo broaster con salsas', precioVenta: 22.00, costo: 11.00, categoriaId: catIds[0], imagen: 'assets/img/pollo_broaster_1780771816568.png', stockActual: 50, stockMinimo: 8, activo: true, creadoEn: new Date() },
      // Complementos
      { nombre: 'Papas Fritas', descripcion: 'Porción de papas fritas crujientes', precioVenta: 8.00, costo: 3.00, categoriaId: catIds[1], imagen: 'assets/img/papas_fritas_1780771828827.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[1], cantidad: 1}] },
      { nombre: 'Ensalada', descripcion: 'Ensalada fresca de lechuga, tomate y cebolla', precioVenta: 6.00, costo: 2.50, categoriaId: catIds[1], imagen: 'assets/img/ensalada_1780771849195.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[2], cantidad: 1}] },
      { nombre: 'Arroz Chaufa', descripcion: 'Arroz chaufa de pollo con verduras', precioVenta: 15.00, costo: 7.00, categoriaId: catIds[1], imagen: 'assets/img/arroz_chaufa_1780771893595.png', stockActual: 50, stockMinimo: 5, activo: true, creadoEn: new Date() },
      { nombre: 'Porción de Arroz', descripcion: 'Porción de arroz blanco', precioVenta: 5.00, costo: 1.50, categoriaId: catIds[1], imagen: 'assets/img/pollo_a_la_brasa_1780771804418.png', stockActual: 100, stockMinimo: 20, activo: true, creadoEn: new Date() },
      // Bebidas
      { nombre: 'Inca Kola 1L', descripcion: 'Inca Kola botella de 1 litro', precioVenta: 8.00, costo: 4.00, categoriaId: catIds[2], imagen: 'assets/img/inca_kola_1780771861837.png', stockActual: 50, stockMinimo: 12, activo: true, creadoEn: new Date() },
      { nombre: 'Coca-Cola 1L', descripcion: 'Coca-Cola botella de 1 litro', precioVenta: 8.00, costo: 4.00, categoriaId: catIds[2], imagen: 'assets/img/coca_cola_1780772666655.png', stockActual: 50, stockMinimo: 12, activo: true, creadoEn: new Date() },
      { nombre: 'Chicha Morada 1L', descripcion: 'Chicha morada natural de 1 litro', precioVenta: 7.00, costo: 2.50, categoriaId: catIds[2], imagen: 'assets/img/chicha_morada_1780771873048.png', stockActual: 50, stockMinimo: 8, activo: true, creadoEn: new Date() },
      { nombre: 'Agua Mineral 500ml', descripcion: 'Agua mineral San Luis 500ml', precioVenta: 3.00, costo: 1.00, categoriaId: catIds[2], imagen: 'assets/img/agua_mineral_1780772697884.png', stockActual: 50, stockMinimo: 15, activo: true, creadoEn: new Date() },
      // Postres
      { nombre: 'Torta Tres Leches', descripcion: 'Porción de torta tres leches', precioVenta: 10.00, costo: 4.50, categoriaId: catIds[3], imagen: 'assets/img/torta_tres_leches_1780771905026.png', stockActual: 50, stockMinimo: 3, activo: true, creadoEn: new Date() },
      { nombre: 'Gelatina', descripcion: 'Porción de gelatina de fresa', precioVenta: 5.00, costo: 1.50, categoriaId: catIds[3], imagen: 'assets/img/gelatina_1780772654549.png', stockActual: 50, stockMinimo: 5, activo: true, creadoEn: new Date() },
      // Combos
      { nombre: 'Combo Personal', descripcion: '1/4 pollo + papas + gaseosa personal', precioVenta: 25.00, costo: 13.00, categoriaId: catIds[4], imagen: 'assets/img/combo_personal_1780772742857.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 0.25}, {insumoId: insIds[1], cantidad: 1}] }, // Assuming drink is tracked separately or ignoring drink stock here for simplicity
      { nombre: 'Combo Familiar', descripcion: 'Pollo entero + papas + ensalada + bebida grande', precioVenta: 65.00, costo: 33.00, categoriaId: catIds[4], imagen: 'assets/img/combo_familiar_1780772722599.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 1}, {insumoId: insIds[1], cantidad: 4}, {insumoId: insIds[2], cantidad: 2}] },
      { nombre: 'Combo Broaster', descripcion: 'Balde de piezas broaster + papas + 2 bebidas', precioVenta: 58.00, costo: 30.00, categoriaId: catIds[4], imagen: 'assets/img/balde_broaster_1780772710441.png', stockActual: 50, stockMinimo: 0, activo: true, creadoEn: new Date(), receta: [{insumoId: insIds[0], cantidad: 1}, {insumoId: insIds[1], cantidad: 2}] },
    ];
    await this.productos.bulkAdd(productos);

    // Configuración por defecto
    const config: Configuracion = {
      nombreNegocio: 'Nombre de Pollería',
      logo: '',
      direccion: 'Av. Principal 123, Lima',
      telefono: '(01) 555-1234',
      ruc: '20123456789',
      moneda: 'S/',
      igvActivo: true,
      igvPorcentaje: 18,
      mensajeTicket: '¡Gracias por su preferencia! ¡Vuelva pronto!',
      stockMinimoPorDefecto: 10,
      modoOscuro: false
    };
    await this.configuracion.add(config);

    // Mock Ventas
    const countVentas = await this.ventas.count();
    if (countVentas === 0 && productos.length > 0) {
      const ventasMock: Venta[] = [];
      const metodos = ['efectivo', 'yape', 'plin', 'tarjeta'];
      for (let i = 0; i < 45; i++) {
        const d = new Date();
        d.setDate(d.getDate() - Math.floor(Math.random() * 7));
        d.setHours(12 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), 0);
        const p1 = productos[Math.floor(Math.random() * productos.length)];
        const cant1 = Math.floor(Math.random() * 2) + 1;
        const sub1 = p1.precioVenta * cant1;
        const p2 = productos[Math.floor(Math.random() * productos.length)];
        const cant2 = Math.floor(Math.random() * 3) + 1;
        const sub2 = p2.precioVenta * cant2;
        const subtotal = sub1 + sub2;
        const total = subtotal;
        const subtotalSinIgv = total / 1.18;
        const igv = total - subtotalSinIgv;
        const metodo = metodos[Math.floor(Math.random() * metodos.length)];
        ventasMock.push({
          numeroTicket: 'T' + String(1000 + i).padStart(5, '0'),
          fecha: d,
          items: [
            { productoId: p1.id || 1, nombre: p1.nombre, cantidad: cant1, precioUnitario: p1.precioVenta, subtotal: sub1 },
            { productoId: p2.id || 2, nombre: p2.nombre, cantidad: cant2, precioUnitario: p2.precioVenta, subtotal: sub2 }
          ],
          subtotal: subtotalSinIgv,
          igv: igv,
          total: total,
          metodoPago: metodo as Venta["metodoPago"],
          montoPagado: total,
          vuelto: 0,
          estado: 'completada',
          tipoPedido: (Math.random() > 0.5 ? 'local' : 'llevar') as Venta['tipoPedido']
        });
      }
      ventasMock.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
      await this.ventas.bulkAdd(ventasMock);
    }
  }

}
