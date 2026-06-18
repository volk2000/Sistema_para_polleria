import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstadisticaService } from '../../core/services/estadistica.service';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estadisticas.component.html',
  styleUrl: './estadisticas.component.scss'
})
export class EstadisticasComponent implements OnInit {
  @ViewChild('ventasLineChart', { static: false }) ventasLineRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoriaChart', { static: false }) categoriaRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pagoChart', { static: false }) pagoRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topBarChart', { static: false }) topBarRef!: ElementRef<HTMLCanvasElement>;

  @ViewChild('ventasMesChart', { static: false }) ventasMesRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoriaMesChart', { static: false }) categoriaMesRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pagoMesChart', { static: false }) pagoMesRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topBarMesChart', { static: false }) topBarMesRef!: ElementRef<HTMLCanvasElement>;

  resumen: any = {};
  periodoSeleccionado = 7;

  vista: 'general' | 'mensual' = 'general';
  mesesDisponibles: { label: string; inicio: Date; fin: Date }[] = [];
  mesSeleccionado: number = 0;
  resumenMensual: any = {};

  private charts: Chart[] = [];

  constructor(private estadisticaService: EstadisticaService) {}

  async ngOnInit() {
    await this.cargarDatos();
  }

  async cargarDatos() {
    this.resumen = await this.estadisticaService.resumenGeneral();
    this.mesesDisponibles = await this.estadisticaService.obtenerMesesDisponibles();
    
    if (this.vista === 'general') {
      setTimeout(() => this.renderCharts(), 150);
    } else {
      if (this.mesesDisponibles.length > 0) {
        await this.seleccionarMes(0);
      }
    }
  }

  async cambiarVista(v: 'general' | 'mensual') {
    this.vista = v;
    if (v === 'general') {
      setTimeout(() => this.renderCharts(), 150);
    } else {
      if (this.mesesDisponibles.length > 0) {
        await this.seleccionarMes(0);
      }
    }
  }

  async seleccionarMes(index: number) {
    this.mesSeleccionado = index;
    const mes = this.mesesDisponibles[index];
    if (mes) {
      this.resumenMensual = await this.estadisticaService.resumenRango(mes.inicio, mes.fin);
      setTimeout(() => this.renderMensualCharts(), 150);
    }
  }

  async renderCharts() {
    this.charts.forEach(c => c.destroy());
    this.charts = [];

    // Ventas por día
    const ventasDia = await this.estadisticaService.ventasPorDia(this.periodoSeleccionado);
    if (this.ventasLineRef) {
      this.charts.push(new Chart(this.ventasLineRef.nativeElement, {
        type: 'line',
        data: {
          labels: ventasDia.map(v => v.fecha),
          datasets: [{
            label: 'Ingresos (S/)', data: ventasDia.map(v => v.total),
            borderColor: '#E65100', backgroundColor: 'rgba(230,81,0,0.1)',
            fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: '#E65100',
          }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { backgroundColor: '#3E2723', cornerRadius: 8, titleFont: { family: 'Nunito' }, bodyFont: { family: 'Nunito' } } },
          scales: { x: { grid: { display: false } }, y: { ticks: { callback: v => 'S/ ' + v } } }
        }
      }));
    }

    // Top productos bar
    const topProds = await this.estadisticaService.productosMasVendidos(8);
    if (this.topBarRef) {
      this.charts.push(new Chart(this.topBarRef.nativeElement, {
        type: 'bar',
        data: {
          labels: topProds.map(p => p.nombre.length > 18 ? p.nombre.substring(0, 18) + '...' : p.nombre),
          datasets: [{ label: 'Unidades vendidas', data: topProds.map(p => p.cantidad),
            backgroundColor: ['#E65100','#FF8A50','#FDD835','#43A047','#1E88E5','#EC407A','#AB47BC','#FF7043'],
            borderRadius: 6, borderSkipped: false }]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { grid: { display: false } }, y: { ticks: { font: { family: 'Nunito', weight: 'bold', size: 11 } } } }
        }
      }));
    }

    // Categorías donut
    const cats = await this.estadisticaService.ventasPorCategoria();
    if (this.categoriaRef) {
      this.charts.push(new Chart(this.categoriaRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: cats.map(c => c.categoria),
          datasets: [{ data: cats.map(c => c.total), backgroundColor: ['#E65100','#FF8A50','#1E88E5','#EC407A','#FDD835'], borderWidth: 3, borderColor: '#fff' }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '60%',
          plugins: { legend: { position: 'bottom', labels: { font: { family: 'Nunito', weight: 'bold' }, usePointStyle: true } } }
        }
      }));
    }

    // Método pago pie
    const pagos = await this.estadisticaService.ventasPorMetodoPago();
    if (this.pagoRef) {
      this.charts.push(new Chart(this.pagoRef.nativeElement, {
        type: 'pie',
        data: {
          labels: pagos.map(p => p.metodo),
          datasets: [{ data: pagos.map(p => p.total), backgroundColor: ['#43A047','#7B1FA2','#1E88E5','#FF7043'], borderWidth: 3, borderColor: '#fff' }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { font: { family: 'Nunito', weight: 'bold' }, usePointStyle: true } } }
        }
      }));
    }
  }

  async cambiarPeriodo(dias: number) {
    this.periodoSeleccionado = dias;
    await this.renderCharts();
  }

  async renderMensualCharts() {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
    const mes = this.mesesDisponibles[this.mesSeleccionado];
    if (!mes) return;

    // Ventas por día del mes
    const ventasDia = await this.estadisticaService.ventasPorDiaEnRango(mes.inicio, mes.fin);
    if (this.ventasMesRef) {
      this.charts.push(new Chart(this.ventasMesRef.nativeElement, {
        type: 'line',
        data: {
          labels: ventasDia.map(v => v.fecha),
          datasets: [{
            label: 'Ingresos (S/)', data: ventasDia.map(v => v.total),
            borderColor: '#E65100', backgroundColor: 'rgba(230,81,0,0.1)',
            fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#E65100',
          }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { backgroundColor: '#3E2723', cornerRadius: 8, titleFont: { family: 'Nunito' }, bodyFont: { family: 'Nunito' } } },
          scales: { x: { grid: { display: false } }, y: { ticks: { callback: v => 'S/ ' + v } } }
        }
      }));
    }

    // Top productos bar
    const topProds = await this.estadisticaService.productosMasVendidos(8, mes.inicio, mes.fin);
    if (this.topBarMesRef) {
      this.charts.push(new Chart(this.topBarMesRef.nativeElement, {
        type: 'bar',
        data: {
          labels: topProds.map(p => p.nombre.length > 18 ? p.nombre.substring(0, 18) + '...' : p.nombre),
          datasets: [{ label: 'Unidades vendidas', data: topProds.map(p => p.cantidad),
            backgroundColor: ['#E65100','#FF8A50','#FDD835','#43A047','#1E88E5','#EC407A','#AB47BC','#FF7043'],
            borderRadius: 6, borderSkipped: false }]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { grid: { display: false } }, y: { ticks: { font: { family: 'Nunito', weight: 'bold', size: 11 } } } }
        }
      }));
    }

    // Categorías donut
    const cats = await this.estadisticaService.ventasPorCategoria(mes.inicio, mes.fin);
    if (this.categoriaMesRef) {
      this.charts.push(new Chart(this.categoriaMesRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: cats.map(c => c.categoria),
          datasets: [{ data: cats.map(c => c.total), backgroundColor: ['#E65100','#FF8A50','#1E88E5','#EC407A','#FDD835'], borderWidth: 3, borderColor: '#fff' }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '60%',
          plugins: { legend: { position: 'bottom', labels: { font: { family: 'Nunito', weight: 'bold' }, usePointStyle: true } } }
        }
      }));
    }

    // Método pago pie
    const pagos = await this.estadisticaService.ventasPorMetodoPago(mes.inicio, mes.fin);
    if (this.pagoMesRef) {
      this.charts.push(new Chart(this.pagoMesRef.nativeElement, {
        type: 'pie',
        data: {
          labels: pagos.map(p => p.metodo),
          datasets: [{ data: pagos.map(p => p.total), backgroundColor: ['#43A047','#7B1FA2','#1E88E5','#FF7043'], borderWidth: 3, borderColor: '#fff' }]
        },
        options: { responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { font: { family: 'Nunito', weight: 'bold' }, usePointStyle: true } } }
        }
      }));
    }
  }
}
