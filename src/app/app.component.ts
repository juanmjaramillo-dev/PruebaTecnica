import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast.component';
import { CopCurrencyPipe } from './core/pipes/cop-currency.pipe';
import { PortfolioPulseService } from './core/services/gestion-fondos.service';
import { AppIconComponent, AppIconName } from './shared/components/app-icon/app-icon.component';

interface NavItem {
  label: string;
  path: string;
  icon: AppIconName;
}

const NAV_ITEMS: ReadonlyArray<NavItem> = [
  { label: 'Panel', path: '/panel', icon: 'radar' },
  { label: 'Fondos', path: '/fondos', icon: 'deck' },
  { label: 'Historial', path: '/historial', icon: 'pulse' },
];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, CopCurrencyPipe, AppIconComponent],
  template: `
    <div class="relative min-h-screen overflow-hidden bg-canvas text-ink-950 font-sans">
      <div class="ambient-orb left-[-4rem] top-[-4rem] h-56 w-56 bg-signal-100"></div>
      <div class="ambient-orb right-[-5rem] top-20 h-72 w-72 bg-atlas-100"></div>
      <div class="absolute inset-x-0 top-0 h-[320px] bg-[linear-gradient(180deg,rgba(7,26,51,0.06),transparent)]"></div>

      <div class="relative z-10 mx-auto max-w-7xl px-4 py-4 lg:px-6 lg:py-6">
        <header class="hero-frame px-5 py-5 sm:px-7 sm:py-7">
          <div class="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal-300/60 to-transparent"></div>
          <div class="flex flex-col gap-8">
            <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex h-14 w-14 items-center justify-center rounded-[18px] border border-white/20 bg-white/95 text-ink-950 shadow-card">
                  <app-icon name="brand" sizeClass="h-11 w-11" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-white/92">BTG Fondos</p>
                  <p class="mt-1 text-xs uppercase tracking-[0.22em] text-white/60">FPV · FIC · Soluciones de inversión</p>
                </div>
              </div>

              <nav class="flex flex-wrap items-center gap-1 border-b border-white/10 pb-2" aria-label="Navegacion principal">
                @for (item of navItems; track item.path) {
                  <a
                    [routerLink]="item.path"
                    routerLinkActive="nav-link-active"
                    class="nav-link"
                  >
                    <app-icon [name]="item.icon" sizeClass="h-4 w-4" />
                    <span>{{ item.label }}</span>
                  </a>
                }
              </nav>
            </div>

            <div class="hero-grid items-start gap-6">
              <div>
              <div class="mt-7 max-w-3xl">
                <p class="text-xs uppercase tracking-[0.24em] text-signal-200">Plataforma de inversión</p>
                <h1 class="mt-3 text-4xl font-semibold text-white sm:text-5xl lg:text-6xl">
                  Gestión de fondos con una interfaz sobria, clara y orientada a consulta operativa.
                </h1>
                <p class="mt-4 max-w-2xl text-sm leading-7 text-white/72 sm:text-base">
                  Se priorizan jerarquía institucional, lectura rápida del saldo, fondos disponibles y movimientos, con un diseño más corporativo y menos ornamental.
                </p>
                <div class="mt-6 flex flex-wrap gap-3">
                  <a routerLink="/fondos" class="btn-primary text-sm">Ver fondos</a>
                  <a routerLink="/historial" class="btn-secondary border-white/20 bg-white/5 text-white hover:border-signal-300 hover:bg-white/10">Ver historial</a>
                </div>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div class="metric-chip">
                <p class="text-[11px] uppercase tracking-[0.2em] text-white/52">Saldo disponible</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ signalRoom.cashBalance() | copCurrency }}</p>
              </div>
              <div class="metric-chip">
                <p class="text-[11px] uppercase tracking-[0.2em] text-white/52">Fondos activos</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ signalRoom.activePositions().length }}</p>
              </div>
              <div class="metric-chip">
                <p class="text-[11px] uppercase tracking-[0.2em] text-white/52">Capital suscrito</p>
                <p class="mt-2 text-2xl font-bold text-white">{{ signalRoom.capitalAtWork() | copCurrency }}</p>
              </div>
            </div>
          </div>
          </div>
        </header>

        <div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <div class="min-w-0 space-y-4">
            <main>
              <router-outlet />
            </main>
          </div>

          <aside class="hidden lg:block">
            <div class="sticky top-6 space-y-4">
              <section class="paper-panel p-6">
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Resumen</p>
                <h2 class="mt-3 text-3xl font-semibold text-ink-950">Gestión de fondos con foco en claridad</h2>
                <p class="mt-3 text-sm leading-7 text-ink-700">
                  El flujo de suscripción, cancelación e historial se mantiene, con una estética institucional inspirada en plataformas financieras de banca de inversión.
                </p>
              </section>

              <section class="paper-panel p-6">
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Estado rápido</p>
                <div class="mt-4 space-y-3">
                  <div class="rounded-[24px] border border-canvas-border bg-canvas p-4">
                    <p class="text-sm text-ink-600">Saldo total</p>
                    <p class="mt-2 text-2xl font-bold text-ink-950">{{ (signalRoom.cashBalance() + signalRoom.capitalAtWork()) | copCurrency }}</p>
                  </div>
                  <div class="rounded-[24px] border border-canvas-border bg-canvas p-4">
                    <p class="text-sm text-ink-600">Experiencia</p>
                    <p class="mt-2 text-sm leading-7 text-ink-700">Tarjetas claras, navegación más liviana y transiciones sutiles en un layout responsive.</p>
                  </div>
                </div>
              </section>

              <footer class="px-1 text-xs leading-6 text-ink-700/80">
                BTG Fondos &copy; {{ currentYear }} · UI blanca, responsiva y enfocada en operaciones FPV/FIC.
              </footer>
            </div>
          </aside>
        </div>
      </div>
    </div>

    <app-toast />
  `,
})
export class AppComponent {
  readonly signalRoom = inject(PortfolioPulseService);
  readonly currentYear = new Date().getFullYear();

  readonly navItems = NAV_ITEMS;
}
