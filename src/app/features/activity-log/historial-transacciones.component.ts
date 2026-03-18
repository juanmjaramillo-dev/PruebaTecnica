import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { CopCurrencyPipe } from '../../core/pipes/cop-currency.pipe';
import { ActivityRecord } from '../../core/models/transaccion.model';

@Component({
  selector: 'app-historial-transacciones',
  standalone: true,
  imports: [CopCurrencyPipe, DatePipe],
  template: `
    <section class="w-full space-y-6">
      <div class="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div class="paper-panel p-6 sm:p-8">
          <div class="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-canvas-muted">
            <span>Actividad</span>
            <span class="rounded-full border border-canvas-border px-3 py-1 text-ink-700">Ledger mode</span>
          </div>
          <h1 class="mt-5 max-w-3xl text-4xl font-semibold text-ink-950 sm:text-5xl xl:text-[3.8rem]">Registro de actividad</h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-ink-700">Consulta las suscripciones y cancelaciones en una cronología clara, con métricas rápidas y eventos separados por fecha, canal y monto.</p>
        </div>

        @if (roomService.activityFeed().length > 0) {
          <div class="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
            <div class="rounded-[20px] border border-canvas-border bg-canvas p-5">
              <p class="text-[11px] uppercase tracking-[0.2em] text-canvas-muted">Eventos</p>
              <p class="mt-3 text-3xl font-semibold text-ink-950">{{ roomService.activityFeed().length }}</p>
            </div>
            <div class="rounded-[20px] border border-atlas-200 bg-atlas-50 p-5">
              <p class="text-[11px] uppercase tracking-[0.2em] text-canvas-muted">Entradas</p>
              <p class="mt-3 text-3xl font-semibold text-ink-950">{{ countByKind('ENTRY') }}</p>
            </div>
            <div class="rounded-[20px] border border-signal-200 bg-signal-50 p-5">
              <p class="text-[11px] uppercase tracking-[0.2em] text-canvas-muted">Salidas</p>
              <p class="mt-3 text-3xl font-semibold text-ink-950">{{ countByKind('EXIT') }}</p>
            </div>
          </div>
        }
      </div>

      <div>
        @if (roomService.activityFeed().length === 0) {
          <div class="paper-panel overflow-hidden">
            <div class="grid gap-0 lg:grid-cols-[0.95fr_1.05fr]">
              <div class="bg-canvas px-6 py-12 text-center lg:px-8">
                <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-canvas-tint text-ink-700">
                  <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                  </svg>
                </div>
                <p class="text-2xl font-semibold text-ink-950">Todavía no hay actividad</p>
                <p class="mt-1 text-sm text-ink-700">Las aperturas y cierres aparecerán aquí.</p>
              </div>

              <div class="border-t border-canvas-border bg-white px-6 py-12 lg:border-l lg:border-t-0 lg:px-8">
                <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Ledger vacío</p>
                <p class="mt-4 text-3xl font-semibold text-ink-950">La bitácora se activa con la primera operación.</p>
                <p class="mt-4 max-w-md text-sm leading-7 text-ink-700">En cuanto abras o cierres una posición, esta vista mostrará fecha, hora, canal y monto dentro de una cronología más limpia y modular.</p>
              </div>
            </div>
          </div>
        } @else {
          <div class="space-y-4">
            <div class="paper-panel p-6 sm:p-7">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Línea de tiempo</p>
                  <h2 class="mt-2 text-3xl font-semibold text-ink-950">Eventos recientes</h2>
                </div>
                <div class="rounded-full border border-canvas-border bg-canvas px-4 py-2 text-sm text-ink-700">
                  {{ roomService.activityFeed().length }} registros en sesión
                </div>
              </div>
            </div>

            <div class="space-y-4">
              @for (entry of roomService.activityFeed(); track entry.id) {
                <div class="rounded-[22px] border border-canvas-border bg-white p-5">
                  <div class="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                    <div class="min-w-0 xl:max-w-[180px]">
                      <p class="text-[11px] uppercase tracking-[0.18em] text-canvas-muted">Fecha</p>
                      <p class="mt-3 text-xl font-semibold text-ink-950">{{ entry.recordedAt | date:'dd/MM/yy' }}</p>
                      <p class="mt-1 text-sm text-ink-700">{{ entry.recordedAt | date:'HH:mm' }}</p>
                    </div>

                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="badge" [class.badge-alpha]="entry.kind === 'ENTRY'" [class.badge-base]="entry.kind === 'EXIT'">
                          {{ entry.kind === 'ENTRY' ? 'Entrada' : 'Salida' }}
                        </span>
                        <span class="badge border border-canvas-border bg-canvas text-ink-700">
                          {{ entry.contactChannel === 'EMAIL' ? 'Email' : 'SMS' }}
                        </span>
                      </div>
                      <p class="mt-4 text-2xl font-semibold text-ink-950">{{ entry.strategyTitle }}</p>
                      <p class="mt-2 text-sm leading-7 text-ink-700">Registro generado localmente dentro de la sesión actual con trazabilidad de hora y canal.</p>
                    </div>

                    <div class="rounded-[18px] border px-4 py-4 xl:min-w-[190px]"
                         [class.border-atlas-200]="entry.kind === 'ENTRY'"
                         [class.bg-atlas-50]="entry.kind === 'ENTRY'"
                         [class.border-canvas-border]="entry.kind === 'EXIT'"
                         [class.bg-canvas]="entry.kind === 'EXIT'">
                      <p class="text-[11px] uppercase tracking-[0.18em] text-canvas-muted">Monto</p>
                      <p class="mt-3 text-2xl font-semibold text-ink-950">
                        {{ entry.kind === 'EXIT' ? '+' : '-' }}{{ entry.amount | copCurrency }}
                      </p>
                    </div>
                  </div>
                </div>
              }
            </div>

            <p class="text-center text-xs text-ink-700">Los códigos de actividad se generan localmente dentro de esta sesión.</p>
          </div>
        }
      </div>
    </section>
  `,
})
export class HistorialTransaccionesComponent {
  readonly roomService = inject(PortfolioPulseService);

  countByKind(kind: ActivityRecord['kind']): number {
    return this.roomService.activityFeed().filter(record => record.kind === kind).length;
  }

  totalEntries(): number {
    return this.roomService.activityFeed()
      .filter(record => record.kind === 'ENTRY')
      .reduce((sum, record) => sum + record.amount, 0);
  }
}
