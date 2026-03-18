import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'panel',
    pathMatch: 'full',
  },
  {
    path: 'panel',
    loadComponent: () =>
      import('./features/live-overview/panel-general.component').then(m => m.PanelGeneralComponent),
    title: 'Panel - BTG Fondos',
  },
  {
    path: 'fondos',
    loadComponent: () =>
      import('./features/scenario-catalog/catalogo-fondos.component').then(
        m => m.CatalogoFondosComponent
      ),
    title: 'Fondos - BTG Fondos',
  },
  {
    path: 'historial',
    loadComponent: () =>
      import('./features/activity-log/historial-transacciones.component').then(
        m => m.HistorialTransaccionesComponent
      ),
    title: 'Historial - BTG Fondos',
  },
  {
    path: '**',
    redirectTo: 'panel',
  },
];
