import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { CopCurrencyPipe } from '../../core/pipes/cop-currency.pipe';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-panel-general',
  standalone: true,
  imports: [CopCurrencyPipe, DatePipe, RouterLink],
  template: `
    <section class="w-full space-y-6">
      <div class="space-y-4">
        <div class="paper-panel overflow-hidden p-6 sm:p-8">
          <div class="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div class="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-canvas-muted">
                <span>Panel general</span>
                <span class="rounded-full border border-canvas-border px-3 py-1 text-ink-700">Command deck</span>
              </div>
              <h2 class="mt-5 max-w-3xl text-4xl font-semibold text-ink-950 sm:text-5xl xl:text-[3.8rem]">
                Vista de control con lectura rápida, caja visible y bloques de seguimiento más livianos.
              </h2>
              <p class="mt-4 max-w-2xl text-sm leading-7 text-ink-700 sm:text-base">
                El panel ahora separa resumen, secuencia operativa y estado patrimonial en superficies claras para que la lectura no dependa de grandes masas oscuras.
              </p>
            </div>

            <div class="grid gap-3 self-start sm:grid-cols-3 xl:grid-cols-1">
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <p class="text-[11px] uppercase tracking-[0.2em] text-canvas-muted">Saldo libre</p>
                <p class="mt-3 text-2xl font-semibold text-ink-950">{{ roomService.cashBalance() | copCurrency }}</p>
              </div>
              <div class="rounded-[20px] border border-atlas-200 bg-atlas-50 p-4">
                <p class="text-[11px] uppercase tracking-[0.2em] text-atlas-700">Capital activo</p>
                <p class="mt-3 text-2xl font-semibold text-ink-950">{{ roomService.capitalAtWork() | copCurrency }}</p>
              </div>
              <div class="rounded-[20px] border border-signal-200 bg-signal-50 p-4">
                <p class="text-[11px] uppercase tracking-[0.2em] text-signal-700">Posiciones</p>
                <p class="mt-3 text-2xl font-semibold text-ink-950">{{ roomService.activePositions().length }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
          <div class="paper-panel p-6 sm:p-7">
            <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Resumen operativo</p>
                <h3 class="mt-2 max-w-3xl text-3xl font-semibold text-ink-950 sm:text-4xl">Caja, despliegue y margen</h3>
              </div>
              <div class="w-fit rounded-full border border-canvas-border bg-canvas px-4 py-2 text-sm font-medium text-ink-700">
                {{ roomService.activePositions().length }} señales activas
              </div>
            </div>

            <div class="mt-6 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
              <div class="min-w-0 rounded-[22px] border border-canvas-border bg-canvas p-5 sm:min-h-[210px]">
                <div class="flex h-full flex-col justify-between">
                  <div>
                    <p class="kpi-label">Saldo disponible</p>
                    <p class="mt-4 break-words text-[clamp(1.6rem,2.3vw,2.35rem)] font-semibold leading-none tracking-[-0.04em] text-ink-950">{{ roomService.cashBalance() | copCurrency }}</p>
                  </div>
                  <p class="mt-5 max-w-[18rem] text-sm leading-7 text-ink-700">Capital listo para nuevas aperturas.</p>
                </div>
              </div>
                <div class="min-w-0 rounded-[22px] border border-atlas-200 bg-atlas-50 p-5 sm:min-h-[210px]">
                <div class="flex h-full flex-col justify-between">
                  <div>
                    <p class="kpi-label text-atlas-700">Capital activo</p>
                      <p class="mt-4 break-words text-[clamp(1.6rem,2.3vw,2.35rem)] font-semibold leading-none tracking-[-0.04em] text-ink-950">{{ roomService.capitalAtWork() | copCurrency }}</p>
                  </div>
                  <p class="mt-5 max-w-[18rem] text-sm leading-7 text-ink-700">Total comprometido en estrategias.</p>
                </div>
              </div>
                <div class="min-w-0 rounded-[22px] border border-signal-200 bg-signal-50 p-5 sm:min-h-[210px]">
                <div class="flex h-full flex-col justify-between">
                  <div>
                    <p class="kpi-label text-signal-700">Patrimonio total</p>
                      <p class="mt-4 break-words text-[clamp(1.6rem,2.3vw,2.35rem)] font-semibold leading-none tracking-[-0.04em] text-ink-950">{{ (roomService.cashBalance() + roomService.capitalAtWork()) | copCurrency }}</p>
                  </div>
                  <p class="mt-5 max-w-[18rem] text-sm leading-7 text-ink-700">Caja disponible más despliegue vivo.</p>
                </div>
              </div>
            </div>
          </div>

          <div class="paper-panel p-6 sm:p-7">
            <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Secuencia</p>
            <div class="mt-4 grid gap-3">
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <div class="flex items-start gap-3">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-950 text-xs font-bold text-white">1</span>
                  <div>
                    <p class="text-sm font-semibold text-ink-950">Valida la caja disponible</p>
                    <p class="mt-1 text-sm leading-6 text-ink-700">Confirma el saldo antes de abrir nuevas posiciones.</p>
                  </div>
                </div>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <div class="flex items-start gap-3">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-signal-400 text-xs font-bold text-ink-950">2</span>
                  <div>
                    <p class="text-sm font-semibold text-ink-950">Activa una estrategia</p>
                    <p class="mt-1 text-sm leading-6 text-ink-700">Cada apertura genera rastro en la actividad y reduce caja disponible.</p>
                  </div>
                </div>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <div class="flex items-start gap-3">
                  <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-atlas-500 text-xs font-bold text-white">3</span>
                  <div>
                    <p class="text-sm font-semibold text-ink-950">Cierra cuando lo necesites</p>
                    <p class="mt-1 text-sm leading-6 text-ink-700">El capital vuelve a caja y queda registrado en historial.</p>
                  </div>
                </div>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <div class="rounded-[20px] border border-canvas-border bg-white p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-canvas-muted">Patrimonio</p>
                  <p class="mt-2 text-xl font-semibold text-ink-950">{{ (roomService.cashBalance() + roomService.capitalAtWork()) | copCurrency }}</p>
                </div>
                <div class="rounded-[20px] border border-canvas-border bg-white p-4">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-canvas-muted">Estado</p>
                  <p class="mt-2 text-sm leading-6 text-ink-700">Diseño más liviano, con bloques claros y separación más limpia por prioridad.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        @if (roomService.activePositions().length > 0) {
          <div class="paper-panel p-6 sm:p-7">
            <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Posiciones</p>
                <h2 class="mt-2 text-3xl font-semibold text-ink-950">Estrategias activas</h2>
              </div>
              <a routerLink="/fondos" class="btn-secondary text-sm">Ir al radar</a>
            </div>

            <div class="grid gap-4 lg:grid-cols-2">
              @for (position of roomService.activePositions(); track position.id) {
                <div class="rounded-[24px] border border-canvas-border bg-canvas p-5">
                  <div class="flex h-full flex-col gap-5">
                    <div>
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="badge" [class.badge-base]="position.track === 'Reserva'" [class.badge-alpha]="position.track === 'Crecimiento'">{{ position.track }}</span>
                        <span class="badge" [class]="tempoClass(position.tempo)">{{ position.tempo }}</span>
                      </div>
                      <p class="mt-3 text-2xl font-semibold text-ink-950">{{ position.title }}</p>
                      <p class="mt-2 text-sm leading-7 text-ink-700">{{ position.thesis }}</p>
                    </div>

                    <div class="grid gap-3 sm:grid-cols-3">
                      <div class="rounded-[22px] border border-canvas-border bg-white px-4 py-4">
                        <p class="kpi-label">Monto</p>
                        <p class="mt-2 text-sm font-semibold text-ink-950">{{ position.allocatedAmount | copCurrency }}</p>
                      </div>
                      <div class="rounded-[22px] border border-canvas-border bg-white px-4 py-4">
                        <p class="kpi-label">Retorno</p>
                        <p class="mt-2 text-sm font-semibold text-ink-950">{{ position.targetReturn }}% E.A.</p>
                      </div>
                      <div class="rounded-[22px] border border-canvas-border bg-white px-4 py-4">
                        <p class="kpi-label">Alta</p>
                        <p class="mt-2 text-sm font-semibold text-ink-950">{{ position.activatedAt | date:'dd/MM/yyyy' }}</p>
                      </div>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        } @else {
          <div class="paper-panel overflow-hidden">
            <div class="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div class="bg-canvas px-6 py-8 sm:px-8">
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Estado actual</p>
                <p class="mt-4 text-4xl font-semibold text-ink-950">Sin posiciones activas</p>
                <p class="mt-4 max-w-lg text-sm leading-7 text-ink-700">Todavía no tienes estrategias activadas. Entra al radar para abrir la primera posición.</p>
              </div>

              <div class="flex flex-col justify-center gap-5 border-t border-canvas-border px-6 py-8 sm:px-8 lg:border-l lg:border-t-0">
                <div class="rounded-[20px] border border-canvas-border bg-white p-4 text-sm leading-6 text-ink-700">
                  El tablero queda listo para arrancar: saldo íntegro en caja y sin capital desplegado.
                </div>
                <div>
                  <a routerLink="/fondos" class="btn-primary shrink-0 text-sm">Explorar radar</a>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
  `,
})
export class PanelGeneralComponent {
  readonly roomService = inject(PortfolioPulseService);

  tempoClass(tempo: string): string {
    const map: Record<string, string> = {
      Estable: 'badge-tempo-calm',
      Balanceado: 'badge-tempo-live',
      Dinamico: 'badge-tempo-bold',
    };
    return map[tempo] ?? '';
  }
}
