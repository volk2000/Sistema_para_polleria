import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfiguracionService } from '../../core/services/configuracion.service';
import { Configuracion } from '../../core/models';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './configuracion.component.html',
  styleUrl: './configuracion.component.scss'
})
export class ConfiguracionComponent implements OnInit {
  config: Configuracion = {
    nombreNegocio: '', logo: '', direccion: '', telefono: '', ruc: '',
    moneda: 'S/', igvActivo: true, igvPorcentaje: 18,
    mensajeTicket: '', stockMinimoPorDefecto: 10, modoOscuro: false
  };
  guardando = false;
  toasts: { message: string; type: string }[] = [];

  constructor(private configService: ConfiguracionService) {}

  async ngOnInit() {
    this.config = await this.configService.obtener();
  }

  async guardar() {
    this.guardando = true;
    try {
      await this.configService.guardar(this.config);
      this.mostrarToast('Configuración guardada exitosamente', 'success');
    } catch {
      this.mostrarToast('Error al guardar', 'error');
    } finally {
      this.guardando = false;
    }
  }

  onLogoChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => { this.config.logo = reader.result as string; };
      reader.readAsDataURL(file);
    }
  }

  quitarLogo() {
    this.config.logo = '';
  }

  mostrarToast(message: string, type: string) {
    const t = { message, type }; this.toasts.push(t);
    setTimeout(() => this.toasts = this.toasts.filter(x => x !== t), 3000);
  }
}
