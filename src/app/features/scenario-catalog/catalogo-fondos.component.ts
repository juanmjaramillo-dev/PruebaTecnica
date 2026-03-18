import { Component, inject, signal, OnInit } from '@angular/core';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { ToastService } from '../../shared/services/toast.service';
import { CopCurrencyPipe } from '../../core/pipes/cop-currency.pipe';
import { StrategyCard } from '../../core/models/fondo.model';
import { ModalSuscripcionComponent } from '../allocation-panel/modal-suscripcion.component';

@Component({
  selector: 'app-catalogo-fondos',
  standalone: true,
  imports: [CopCurrencyPipe, ModalSuscripcionComponent],
  template: `
    <section class="w-full space-y-6">
      <div class="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div class="paper-panel p-6 sm:p-8">
          <div class="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-canvas-muted">
            <span>Radar de estrategias</span>
            <span class="rounded-full border border-canvas-border px-3 py-1 text-ink-700">Selection wall</span>
          </div>
          <h1 class="mt-5 max-w-3xl text-4xl font-semibold text-ink-950 sm:text-5xl xl:text-[3.8rem]">Radar de estrategias</h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-ink-700">Consulta los fondos disponibles, valida el monto mínimo y abre una posición desde una grilla más limpia y menos pesada visualmente.</p>

          <div class="mt-8 grid gap-3 sm:grid-cols-3">
            <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
              <p class="text-[11px] uppercase tracking-[0.2em] text-canvas-muted">Disponible</p>
              <p class="mt-3 text-2xl font-semibold text-ink-950">{{ roomService.cashBalance() | copCurrency }}</p>
            </div>
            <div class="rounded-[20px] border border-atlas-200 bg-atlas-50 p-4">
              <p class="text-[11px] uppercase tracking-[0.2em] text-atlas-700">Abiertas</p>
              <p class="mt-3 text-2xl font-semibold text-ink-950">{{ roomService.activePositions().length }}</p>
            </div>
            <div class="rounded-[20px] border border-signal-200 bg-signal-50 p-4">
              <p class="text-[11px] uppercase tracking-[0.2em] text-signal-700">Regla</p>
              <p class="mt-3 text-sm leading-6 text-ink-700">Una posición activa por estrategia.</p>
            </div>
          </div>
        </div>

        <div class="grid gap-4">
          <div class="paper-panel p-6">
            <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Cómo leer el radar</p>
            <div class="mt-4 grid gap-3">
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <p class="text-sm font-semibold text-ink-950">Track</p>
                <p class="mt-2 text-sm leading-6 text-ink-700">Diferencia estrategias de reserva y crecimiento.</p>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <p class="text-sm font-semibold text-ink-950">Tempo</p>
                <p class="mt-2 text-sm leading-6 text-ink-700">Marca el ritmo esperado de despliegue.</p>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-canvas p-4">
                <p class="text-sm font-semibold text-ink-950">Ticket</p>
                <p class="mt-2 text-sm leading-6 text-ink-700">Define el mínimo para activar la posición.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div class="space-y-6">

          @if (isLoading()) {
            <div class="space-y-4">
              @for (i of [1,2,3,4,5]; track i) {
                <div class="paper-panel animate-pulse p-5">
                  <div class="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
                    <div class="space-y-3">
                      <div class="h-4 w-40 rounded bg-canvas-tint"></div>
                      <div class="h-8 w-3/4 rounded bg-canvas-tint"></div>
                      <div class="h-3 w-full rounded bg-canvas-tint"></div>
                      <div class="h-3 w-2/3 rounded bg-canvas-tint"></div>
                    </div>
                    <div class="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                      <div class="h-16 rounded-2xl bg-canvas-tint"></div>
                      <div class="h-16 rounded-2xl bg-canvas-tint"></div>
                      <div class="h-12 rounded-2xl bg-canvas-tint"></div>
                    </div>
                  </div>
                </div>
              }
            </div>
          }

          @if (!isLoading()) {
            @if (strategyCards().length > 0) {
              <div class="grid gap-4 md:grid-cols-2">
                @for (strategy of strategyCards(); track strategy.id) {
                  <div class="group rounded-[24px] border border-canvas-border bg-white p-5 transition-all duration-200 hover:border-signal-300 hover:shadow-card">
                    <div class="flex h-full flex-col gap-5">
                      <div>
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="badge" [class.badge-base]="strategy.track === 'Reserva'" [class.badge-alpha]="strategy.track === 'Crecimiento'">{{ strategy.track }}</span>
                          <span class="badge" [class]="tempoClass(strategy.tempo)">{{ strategy.tempo }}</span>
                          <span class="badge border border-canvas-border bg-white text-ink-700">ID {{ strategy.id }}</span>
                          @if (hasPosition(strategy.id)) {
                            <span class="badge border border-emerald-200 bg-emerald-50 text-emerald-700">Activo</span>
                          }
                        </div>
                        <h3 class="mt-4 max-w-2xl text-3xl font-semibold text-ink-950">{{ strategy.title }}</h3>
                        <p class="mt-3 max-w-2xl text-sm leading-7 text-ink-700">{{ strategy.thesis }}</p>
                      </div>

                      <div class="grid gap-3 sm:grid-cols-2">
                        <div class="rounded-[20px] border border-canvas-border bg-canvas px-4 py-4">
                          <p class="kpi-label">Monto mínimo</p>
                          <p class="mt-2 text-sm font-semibold text-ink-950">{{ strategy.minimumCommitment | copCurrency }}</p>
                        </div>
                        <div class="rounded-[20px] border border-canvas-border bg-canvas px-4 py-4">
                          <p class="kpi-label">Retorno esperado</p>
                          <p class="mt-2 text-sm font-semibold text-ink-950">{{ strategy.targetReturn }}% E.A.</p>
                        </div>
                      </div>

                      <div class="rounded-[20px] border border-canvas-border bg-canvas p-4 text-sm leading-6 text-ink-700">
                        Entrada guiada por ticket mínimo y validación de saldo antes de confirmar el canal.
                      </div>

                      <div>
                        @if (hasPosition(strategy.id)) {
                          <button
                            type="button"
                            disabled
                            class="btn-secondary w-full shrink-0 cursor-not-allowed text-sm opacity-70"
                            title="Ya tienes una posición activa en esta estrategia"
                          >
                            Ya activa
                          </button>
                        } @else {
                          <button
                            (click)="openAllocation(strategy)"
                            [disabled]="roomService.cashBalance() < strategy.minimumCommitment"
                            class="btn-primary w-full shrink-0 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                            [title]="roomService.cashBalance() < strategy.minimumCommitment ? 'Saldo insuficiente para esta estrategia' : 'Abrir posición'"
                          >
                            Abrir posición
                          </button>
                        }
                      </div>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="paper-panel py-10 text-center">
                <p class="text-2xl font-semibold text-ink-950">No hay estrategias cargadas</p>
                <p class="mt-2 text-sm text-ink-700">Revisa la fuente mock y vuelve a intentar.</p>
              </div>
            }
          }

          @if (roomService.activePositions().length > 0) {
            <div class="paper-panel p-6 sm:p-7">
              <div class="mb-3 flex items-center justify-between gap-4">
                <div>
                  <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Gestión de activos</p>
                  <h2 class="mt-2 text-2xl font-semibold text-ink-950">Posiciones abiertas</h2>
                </div>
                <p class="max-w-sm text-sm text-ink-700">Cierra una posición para devolver capital a caja y registrar la salida en la actividad.</p>
              </div>
              <div class="grid gap-3">
                @for (position of roomService.activePositions(); track position.id) {
                  <div class="rounded-[28px] border border-signal-200 bg-signal-50 p-5">
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div class="min-w-0">
                        <h3 class="truncate text-2xl font-bold text-ink-950">{{ position.title }}</h3>
                        <p class="mt-2 text-sm text-ink-700">{{ position.allocatedAmount | copCurrency }} · {{ position.targetReturn }}% E.A.</p>
                      </div>
                      <button
                        (click)="closeAllocation(position.id)"
                        [disabled]="closingStrategyId() === position.id"
                        class="btn-danger shrink-0 text-sm"
                      >
                        @if (closingStrategyId() === position.id) {
                          <span class="flex items-center gap-2">
                            <span class="spinner-sm"></span> Cerrando…
                          </span>
                        } @else {
                          Cerrar posición
                        }
                      </button>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        </div>

        <aside class="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <div class="paper-panel p-6">
            <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Reglas rápidas</p>
            <h2 class="mt-3 text-2xl font-semibold text-ink-950">Control lateral</h2>
            <div class="mt-4 space-y-3 text-sm leading-7 text-ink-700">
              <p>Revisa el ticket mínimo antes de abrir una posición.</p>
              <p>Solo puedes mantener una posición abierta por estrategia.</p>
              <p>Cuando cierras, el capital vuelve a caja de inmediato.</p>
            </div>
          </div>

          @if (roomService.activePositions().length > 0) {
            <div class="paper-panel p-6">
              <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Snapshot</p>
              <div class="mt-4 space-y-3">
                @for (position of roomService.activePositions(); track position.id) {
                  <div class="rounded-[24px] border border-canvas-border bg-canvas p-4">
                    <p class="text-sm font-semibold text-ink-950">{{ position.title }}</p>
                    <p class="mt-2 text-xs text-ink-700">{{ position.allocatedAmount | copCurrency }}</p>
                  </div>
                }
              </div>
            </div>
          }
        </aside>
      </div>
    </section>

    @if (selectedStrategy()) {
      <app-modal-suscripcion
        [brief]="selectedStrategy()!"
        (confirmed)="onAllocationConfirmed()"
        (cancelled)="closeAllocationModal()"
      />
    }
  `,
})
export class CatalogoFondosComponent implements OnInit {
  readonly roomService = inject(PortfolioPulseService);
  readonly toastSvc = inject(ToastService);

  readonly strategyCards = signal<StrategyCard[]>([]);
  readonly isLoading = signal(true);
  readonly selectedStrategy = signal<StrategyCard | null>(null);
  readonly closingStrategyId = signal<string | null>(null);

  ngOnInit(): void {
    this.roomService.loadStrategies().subscribe(strategies => {
      this.strategyCards.set(strategies);
      this.isLoading.set(false);
    });
  }

  openAllocation(strategy: StrategyCard): void {
    this.selectedStrategy.set(strategy);
  }

  closeAllocationModal(): void {
    this.selectedStrategy.set(null);
  }

  onAllocationConfirmed(): void {
    this.selectedStrategy.set(null);
  }

  hasPosition(strategyId: string): boolean {
    return this.roomService.activePositions().some(position => position.id === strategyId);
  }

  closeAllocation(strategyId: string): void {
    this.closingStrategyId.set(strategyId);
    this.roomService.closePosition(strategyId, 'EMAIL').subscribe({
      next: () => {
        this.closingStrategyId.set(null);
        this.toastSvc.success('Posición cerrada. El capital ya volvió a caja disponible.');
      },
      error: (err: Error) => {
        this.closingStrategyId.set(null);
        this.toastSvc.error(err.message);
      },
    });
  }

  tempoClass(tempo: string): string {
    const map: Record<string, string> = {
      Estable: 'badge-tempo-calm',
      Balanceado: 'badge-tempo-live',
      Dinamico: 'badge-tempo-bold',
    };
    return map[tempo] ?? '';
  }
}
