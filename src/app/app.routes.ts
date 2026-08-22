import { Routes } from '@angular/router';
import { MsalGuard } from '@azure/msal-angular';
import { roleGuard } from './core/guards/role.guard';

const ROLES_COMERCIALES = ['ejecutivo_inversion', 'supervisor_inversion'];

export const routes: Routes = [
  {
    // 🏠 Landing sin restricción de rol (ver home.component.ts): evita que
    // un usuario autenticado sin ejecutivo_inversion/supervisor_inversion
    // quede sin ninguna página accesible.
    path: '',
    canActivate: [MsalGuard],
    data: { title: 'Inicio' },
    loadComponent: () =>
      import('./features/home/pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'contactos',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Contactos' },
    loadComponent: () =>
      import('./features/contactos/pages/contactos.component').then((m) => m.ContactosComponent),
  },
  {
    path: 'contactos/:id',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Ficha de contacto' },
    loadComponent: () =>
      import('./features/contactos/pages/contacto-ficha.component').then(
        (m) => m.ContactoFichaComponent,
      ),
  },
  {
    path: 'reportes',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Reportería' },
    loadComponent: () =>
      import('./features/reportes/pages/reportes-index/reportes-index.component').then(
        (m) => m.ReportesIndexComponent,
      ),
  },
  {
    path: 'reportes/avance_ejecutivas',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Avance ejecutivas' },
    loadComponent: () =>
      import('./features/reportes/pages/powerbi-view/powerbi-view.component').then(
        (m) => m.PowerbiViewComponent,
      ),
  },
  {
    path: 'reportes/funnel_conversion',
    canActivate: [MsalGuard, roleGuard(['supervisor_inversion'])],
    data: { title: 'Funnel de conversión' },
    loadComponent: () =>
      import('./features/reportes/pages/powerbi-view/powerbi-view.component').then(
        (m) => m.PowerbiViewComponent,
      ),
  },
  {
    path: 'reportes/control_operaciones',
    canActivate: [MsalGuard, roleGuard(['supervisor_inversion'])],
    data: { title: 'Control de operaciones' },
    loadComponent: () =>
      import('./features/reportes/pages/powerbi-view/powerbi-view.component').then(
        (m) => m.PowerbiViewComponent,
      ),
  },
  // 🚧 Módulos preparados en el sidebar pero aún no implementados
  // (Etapa 8): muestran una página "Próximamente" en vez de una
  // funcionalidad real.
  {
    path: 'kyc',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'KYC' },
    loadComponent: () =>
      import('./layout/proximamente/proximamente.component').then((m) => m.ProximamenteComponent),
  },
  {
    path: 'comisiones',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Comisiones' },
    loadComponent: () =>
      import('./layout/proximamente/proximamente.component').then((m) => m.ProximamenteComponent),
  },
  {
    path: 'capacitaciones',
    canActivate: [MsalGuard, roleGuard(ROLES_COMERCIALES)],
    data: { title: 'Capacitaciones' },
    loadComponent: () =>
      import('./layout/proximamente/proximamente.component').then((m) => m.ProximamenteComponent),
  },
  {
    path: 'configuracion',
    canActivate: [MsalGuard],
    data: { title: 'Configuración' },
    loadComponent: () =>
      import('./layout/proximamente/proximamente.component').then((m) => m.ProximamenteComponent),
  },
];
