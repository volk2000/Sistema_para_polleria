import { Injectable } from '@angular/core';
import { DatabaseService } from '../database/database.service';
import { Configuracion } from '../models';

@Injectable({ providedIn: 'root' })
export class ConfiguracionService {
  constructor(private db: DatabaseService) {}

  async obtener(): Promise<Configuracion> {
    const configs = await this.db.configuracion.toArray();
    return configs[0] || this.configDefault();
  }

  async guardar(config: Configuracion): Promise<void> {
    if (config.id) {
      await this.db.configuracion.update(config.id, config);
    } else {
      await this.db.configuracion.add(config);
    }
  }

  private configDefault(): Configuracion {
    return {
      nombreNegocio: 'Nombre de Pollería',
      logo: '',
      direccion: '',
      telefono: '',
      ruc: '',
      moneda: 'S/',
      igvActivo: true,
      igvPorcentaje: 18,
      mensajeTicket: '¡Gracias por su preferencia!',
      stockMinimoPorDefecto: 10,
      modoOscuro: false
    };
  }
}
