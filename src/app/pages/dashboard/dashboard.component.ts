import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EstadisticaService } from '../../core/services/estadistica.service';
import { InventarioService } from '../../core/services/inventario.service';
import { Producto } from '../../core/models';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  @ViewChild('ventasChart', { static: false }) ventasChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topChart', { static: false }) topChartRef!: ElementRef<HTMLCanvasElement>;

  resumen: any = {};
  productosBajos: Producto[] = [];
  ventasPorDia: any[] = [];
  topProductos: any[] = [];
  cargando = true;

  private ventasChartInstance: Chart | null = null;
  private topChartInstance: Chart | null = null;

  constructor(
    private estadisticaService: EstadisticaService,
    private inventarioService: InventarioService
  ) {}

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    this.cargando = true;
    try {
      this.resumen = await this.estadisticaService.resumenGeneral();
      this.productosBajos = await this.inventarioService.obtenerProductosBajoStock();
      this.ventasPorDia = await this.estadisticaService.ventasPorDia(7);
      this.topProductos = await this.estadisticaService.productosMasVendidos(5);

      setTimeout(() => {
        this.crearGraficoVentas();
        this.crearGraficoTop();
      }, 100);
    } finally {
      this.cargando = false;
    }
  }

  crearGraficoVentas() {
    if (!this.ventasChartRef) return;
    if (this.ventasChartInstance) this.ventasChartInstance.destroy();

    const ctx = this.ventasChartRef.nativeElement.getContext('2d')!;
    this.ventasChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: this.ventasPorDia.map(v => v.fecha),
        datasets: [{
          label: 'Ventas (S/)',
          data: this.ventasPorDia.map(v => v.total),
          backgroundColor: 'rgba(230, 81, 0, 0.8)',
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#3E2723',
            titleFont: { family: 'Nunito', weight: 'bold' },
            bodyFont: { family: 'Nunito' },
            padding: 12,
            cornerRadius: 8,
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Nunito', weight: 'bold', size: 12 } }
          },
          y: {
            grid: { color: 'rgba(0,0,0,0.05)' },
            ticks: {
              font: { family: 'Nunito', size: 11 },
              callback: (v) => 'S/ ' + v
            }
          }
        }
      }
    });
  }

  crearGraficoTop() {
    if (!this.topChartRef) return;
    if (this.topChartInstance) this.topChartInstance.destroy();

    const colores = ['#E65100', '#FF8A50', '#FDD835', '#43A047', '#1E88E5'];
    const ctx = this.topChartRef.nativeElement.getContext('2d')!;
    this.topChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: this.topProductos.map(p => p.nombre),
        datasets: [{
          data: this.topProductos.map(p => p.cantidad),
          backgroundColor: colores,
          borderWidth: 3,
          borderColor: '#fff',
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 16,
              font: { family: 'Nunito', weight: 'bold', size: 11 },
              usePointStyle: true,
              pointStyleWidth: 10,
            }
          },
          tooltip: {
            backgroundColor: '#3E2723',
            titleFont: { family: 'Nunito', weight: 'bold' },
            bodyFont: { family: 'Nunito' },
            padding: 12,
            cornerRadius: 8,
          }
        }
      }
    });
  }
}
