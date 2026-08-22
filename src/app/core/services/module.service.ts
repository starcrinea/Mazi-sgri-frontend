import { Injectable } from '@angular/core';

export interface AppModule {
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  roles?: string[];
  /** Módulo aún no construido (Etapa 8): navega a una página "Próximamente". */
  proximamente?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ModuleService {
  // 🔥 MEJORA: en el proyecto original "Prospectos" apuntaba a una ruta
  // que no existía (/prospectos), quedando como un enlace roto en el
  // menú. Aquí el listado de módulos coincide exactamente con las rutas
  // reales registradas en app.routes.ts.
  private mainModules: AppModule[] = [
    {
      title: 'Contactos',
      subtitle: 'Módulo de contactos',
      icon: 'contacts',
      route: '/contactos',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
    },
    {
      title: 'KYC',
      subtitle: 'Módulo de KYC',
      icon: 'validate',
      route: '/kyc',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
      proximamente: true,
    },
    {
      title: 'Comisiones',
      subtitle: 'Módulo de comisiones',
      icon: 'money-bills',
      route: '/comisiones',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
      proximamente: true,
    },
    {
      title: 'Reportería',
      subtitle: 'Reportes',
      icon: 'business-objects-experience',
      route: '/reportes',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
    },
    {
      title: 'Capacitaciones',
      subtitle: 'Módulo de capacitaciones',
      icon: 'course-book',
      route: '/capacitaciones',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
      proximamente: true,
    },
  ];

  private reportModules: AppModule[] = [
    {
      title: 'Avance ejecutivas',
      subtitle: 'Power BI',
      icon: 'line-chart',
      route: '/reportes/avance_ejecutivas',
      roles: ['ejecutivo_inversion', 'supervisor_inversion'],
    },
    {
      title: 'Funnel conversión',
      subtitle: 'Power BI',
      icon: 'bar-chart',
      route: '/reportes/funnel_conversion',
      roles: ['supervisor_inversion'],
    },
    {
      title: 'Control de operaciones',
      subtitle: 'Power BI',
      icon: 'settings',
      route: '/reportes/control_operaciones',
      roles: ['supervisor_inversion'],
    },
  ];

  getMainModules() {
    return this.mainModules;
  }

  getReportModules() {
    return this.reportModules;
  }
}
