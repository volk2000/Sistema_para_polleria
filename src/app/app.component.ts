import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DatabaseService } from './core/database/database.service';
import { ConfiguracionService } from './core/services/configuracion.service';
import { Configuracion } from './core/models';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  config: Configuracion | null = null;
  currentTime = '';
  sidebarCollapsed = false;

  navItems: NavItem[] = [
    { icon: '🏠', label: 'Dashboard', route: '/dashboard' },
    { icon: '🛒', label: 'Punto de Venta', route: '/pos' },
    { icon: '🍳', label: 'Pedidos', route: '/pedidos' },
    { icon: '📦', label: 'Inventario', route: '/inventario' },
    { icon: '📉', label: 'Merma', route: '/merma' },
    { icon: '📊', label: 'Estadísticas', route: '/estadisticas' },
    { icon: '💰', label: 'Caja', route: '/caja' },
    { icon: '👥', label: 'Clientes', route: '/clientes' },
    { icon: '🍗', label: 'Productos', route: '/productos' },
    { icon: '⚙️', label: 'Configuración', route: '/configuracion' },
  ];

  constructor(
    private db: DatabaseService,
    private configService: ConfiguracionService,
    public router: Router
  ) {}

  async ngOnInit() {
    await this.db.inicializarDatos();
    this.config = await this.configService.obtener();
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
  }

  updateClock() {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('es-PE', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  getPageTitle(): string {
    const url = this.router.url;
    const item = this.navItems.find(n => url.startsWith(n.route));
    return item?.label || 'Dashboard';
  }

  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
