import {
  Component, inject, input, output, signal, OnInit
} from '@angular/core';
import {
  FormBuilder, FormGroup, Validators, AbstractControl,
  ValidationErrors, ReactiveFormsModule
} from '@angular/forms';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { ToastService } from '../../shared/services/toast.service';
import { CopCurrencyPipe } from '../../core/pipes/cop-currency.pipe';
import { StrategyCard } from '../../core/models/fondo.model';
import { ContactChannel } from '../../core/models/transaccion.model';

@Component({
  selector: 'app-modal-suscripcion',
  standalone: true,
  imports: [ReactiveFormsModule, CopCurrencyPipe],
  template: `
    <div
      class="fixed inset-0 z-40 flex items-center justify-center bg-ink-950/35 p-4 backdrop-blur-md"
      (click)="onBackdropClick($event)"
      (keydown.escape)="cancelled.emit()"
    >
      <div
        class="relative w-full max-w-[980px] overflow-hidden rounded-[30px] border border-canvas-border bg-canvas-card shadow-xl animate-fade-up"
        (click)="$event.stopPropagation()"
        role="dialog"
        aria-modal="true"
        aria-labelledby="allocation-panel-title"
        aria-describedby="allocation-panel-description"
        tabindex="-1"
      >
        <button
          (click)="cancelled.emit()"
          class="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-canvas-border bg-white text-ink-700 transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-atlas-300 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-card"
          aria-label="Cerrar"
        >✕</button>

        <div class="grid lg:grid-cols-[0.92fr_1.08fr]">
          <section class="border-b border-canvas-border bg-canvas px-5 py-5 lg:border-b-0 lg:border-r lg:px-6 lg:py-6">
            <p class="text-[11px] uppercase tracking-[0.22em] text-canvas-muted">Nueva posición</p>
            <h2 id="allocation-panel-title" class="mt-2 max-w-md text-3xl font-bold text-ink-950 lg:text-[2.1rem]">Ficha operativa de entrada</h2>
            <p id="allocation-panel-description" class="mt-3 max-w-sm text-[13px] leading-6 text-ink-700">
              Esta vista abandona el resumen oscuro y se convierte en una hoja operativa: checklist, ticket, retorno y saldo en formato de tablero claro para {{ brief().title }}.
            </p>

            <div class="mt-6 rounded-[26px] border border-canvas-border bg-white p-4">
              <p class="text-[10px] uppercase tracking-[0.18em] text-canvas-muted">Estrategia seleccionada</p>
              <p class="mt-2 text-[2rem] font-bold leading-tight text-ink-950">{{ brief().title }}</p>
              <p class="mt-2 text-[13px] leading-6 text-ink-700">Confirma monto y canal para abrir la posición con validación inmediata de saldo.</p>
            </div>

            <div class="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              <div class="rounded-[20px] border border-canvas-border bg-atlas-50 px-4 py-3.5">
                <p class="text-[10px] uppercase tracking-[0.18em] text-atlas-700">Monto mínimo</p>
                <p class="mt-2 text-sm font-semibold text-ink-950">{{ brief().minimumCommitment | copCurrency }}</p>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-signal-50 px-4 py-3.5">
                <p class="text-[10px] uppercase tracking-[0.18em] text-signal-700">Rentabilidad</p>
                <p class="mt-2 text-sm font-semibold text-ink-950">{{ brief().targetReturn }}% E.A.</p>
              </div>
              <div class="rounded-[20px] border border-canvas-border bg-white px-4 py-3.5">
                <p class="text-[10px] uppercase tracking-[0.18em] text-canvas-muted">Saldo actual</p>
                <p class="mt-2 text-sm font-semibold text-ink-950">{{ roomService.cashBalance() | copCurrency }}</p>
              </div>
            </div>

            <div class="mt-4 rounded-[24px] border border-canvas-border bg-ink-950 p-4 text-white">
              <p class="text-[11px] uppercase tracking-[0.22em] text-white/56">Checklist</p>
              <div class="mt-3 space-y-2.5 text-[13px] text-white/78">
                <div class="flex items-start gap-3 rounded-[18px] border border-white/10 bg-white/6 p-3">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-atlas-200 text-ink-950 text-xs font-bold">1</span>
                  <p>El monto no puede quedar por debajo del mínimo exigido.</p>
                </div>
                <div class="flex items-start gap-3 rounded-[18px] border border-white/10 bg-white/6 p-3">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal-200 text-ink-950 text-xs font-bold">2</span>
                  <p>El canal define por dónde se notifica la confirmación.</p>
                </div>
                <div class="flex items-start gap-3 rounded-[18px] border border-white/10 bg-white/6 p-3">
                  <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-ink-950 text-xs font-bold">3</span>
                  <p>Al confirmar, el capital sale de caja y aparece en actividad.</p>
                </div>
              </div>
            </div>
          </section>

          <section class="bg-white px-5 py-5 lg:px-6 lg:py-6">
            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
              <div>
                <label class="field-label" for="commitment">Monto a invertir (COP)</label>
                <div class="relative mt-2">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-canvas-muted">$</span>
                  <input
                    id="commitment"
                    type="number"
                    formControlName="commitment"
                    class="field-input pl-8"
                    placeholder="0"
                    [min]="brief().minimumCommitment"
                    [max]="roomService.cashBalance()"
                    [attr.aria-invalid]="commitmentCtrl.invalid && commitmentCtrl.touched"
                    [attr.aria-describedby]="commitmentCtrl.invalid && commitmentCtrl.touched ? 'commitment-errors' : 'commitment-help'"
                    autofocus
                  />
                </div>

                @if (commitmentCtrl.invalid && commitmentCtrl.touched) {
                  <div id="commitment-errors" class="mt-2 space-y-1" aria-live="polite">
                    @if (commitmentCtrl.errors?.['required']) {
                      <p class="field-error">El capital es obligatorio.</p>
                    }
                    @if (commitmentCtrl.errors?.['min']) {
                      <p class="field-error">Mínimo requerido: {{ brief().minimumCommitment | copCurrency }}.</p>
                    }
                    @if (commitmentCtrl.errors?.['exceedsBalance']) {
                      <p class="field-error">Supera tu saldo disponible de {{ roomService.cashBalance() | copCurrency }}.</p>
                    }
                  </div>
                }

                @if (commitmentCtrl.valid && commitmentCtrl.value) {
                  <div id="commitment-help" class="mt-3 rounded-[20px] border border-canvas-border bg-canvas px-4 py-3 text-sm text-ink-700">
                    Saldo restante: <span class="font-semibold text-ink-950">{{ (roomService.cashBalance() - commitmentCtrl.value) | copCurrency }}</span>
                  </div>
                }
              </div>

              <fieldset>
                <legend class="field-label">Canal de contacto</legend>
                <div class="mt-3 grid gap-3 sm:grid-cols-2">
                  @for (channel of contactChannels; track channel.value) {
                    <label
                      class="flex cursor-pointer items-center gap-3 rounded-[20px] border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-atlas-300 focus-within:ring-offset-2 focus-within:ring-offset-white"
                      [class.border-atlas-300]="form.get('contactChannel')?.value === channel.value"
                      [class.bg-atlas-50]="form.get('contactChannel')?.value === channel.value"
                      [class.border-canvas-border]="form.get('contactChannel')?.value !== channel.value"
                      [class.hover:border-canvas-muted]="form.get('contactChannel')?.value !== channel.value"
                    >
                      <input
                        type="radio"
                        formControlName="contactChannel"
                        [value]="channel.value"
                        class="sr-only"
                      />
                      <span class="text-base">{{ channel.icon }}</span>
                      <div>
                        <p class="text-sm font-medium text-ink-950">{{ channel.label }}</p>
                        <p class="text-xs text-ink-600">{{ channel.desc }}</p>
                      </div>
                    </label>
                  }
                </div>
              </fieldset>

              <div class="rounded-[24px] border border-canvas-border bg-canvas p-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <p class="text-[11px] uppercase tracking-[0.18em] text-canvas-muted">Resumen</p>
                  <span class="rounded-full border border-canvas-border bg-white px-3 py-1 text-xs font-medium text-ink-700">Validación en vivo</span>
                </div>
                <div class="mt-4 grid gap-3 sm:grid-cols-3">
                  <div class="rounded-[18px] bg-white px-3.5 py-3.5">
                    <p class="text-xs text-ink-600">Estrategia</p>
                    <p class="mt-2 text-sm font-semibold text-ink-950">{{ brief().title }}</p>
                  </div>
                  <div class="rounded-[18px] bg-white px-3.5 py-3.5">
                    <p class="text-xs text-ink-600">Canal</p>
                    <p class="mt-2 text-sm font-semibold text-ink-950">{{ form.get('contactChannel')?.value === 'EMAIL' ? 'Email' : 'SMS' }}</p>
                  </div>
                  <div class="rounded-[18px] bg-white px-3.5 py-3.5">
                    <p class="text-xs text-ink-600">Monto</p>
                    <p class="mt-2 text-sm font-semibold text-ink-950">{{ commitmentCtrl.value | copCurrency }}</p>
                  </div>
                </div>
              </div>

              <div class="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  (click)="cancelled.emit()"
                  class="btn-secondary flex-1"
                  [disabled]="submitting()"
                >Cancelar</button>
                <button
                  type="submit"
                  class="btn-primary flex-1"
                  [disabled]="form.invalid || submitting()"
                >
                  @if (submitting()) {
                    <span class="flex items-center justify-center gap-2">
                      <span class="spinner-sm"></span> Procesando…
                    </span>
                  } @else {
                    Confirmar posición
                  }
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fade-up {
      from { opacity: 0; transform: translateY(16px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-up { animation: fade-up 200ms ease-out both; }
    .info-pill  { @apply flex flex-col rounded-[14px] border border-canvas-border bg-white px-4 py-3; }
    .info-label { @apply text-[11px] uppercase tracking-[0.22em] text-canvas-muted; }
    .info-value { @apply mt-2 text-sm font-semibold text-ink-950; }
  `],
})
export class ModalSuscripcionComponent implements OnInit {
  readonly brief = input.required<StrategyCard>();
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  readonly roomService = inject(PortfolioPulseService);
  readonly toastSvc = inject(ToastService);
  readonly fb = inject(FormBuilder);

  readonly submitting = signal(false);

  form!: FormGroup;

  readonly contactChannels: { value: ContactChannel; label: string; icon: string; desc: string }[] = [
    { value: 'EMAIL', label: 'Email', icon: '✉️', desc: 'Confirmación por correo' },
    { value: 'SMS', label: 'SMS', icon: '📱', desc: 'Aviso por mensaje corto' },
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      commitment: [
        this.brief().minimumCommitment,
        [
          Validators.required,
          Validators.min(this.brief().minimumCommitment),
          this.exceedsBalanceValidator.bind(this),
        ],
      ],
      contactChannel: ['EMAIL', Validators.required],
    });
  }

  get commitmentCtrl(): AbstractControl {
    return this.form.get('commitment')!;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { commitment, contactChannel } = this.form.value as {
      commitment: number;
      contactChannel: ContactChannel;
    };

    this.submitting.set(true);

    this.roomService.openPosition(this.brief(), commitment, contactChannel).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toastSvc.success(
          `Posición abierta. Asignaste ${new Intl.NumberFormat('es-CO', {
            style: 'currency', currency: 'COP', maximumFractionDigits: 0,
          }).format(commitment)} en ${this.brief().title}.`
        );
        this.confirmed.emit();
      },
      error: (err: Error) => {
        this.submitting.set(false);
        this.toastSvc.error(err.message);
      },
    });
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement) === event.currentTarget) {
      this.cancelled.emit();
    }
  }

  private exceedsBalanceValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value as number;
    if (value > this.roomService.cashBalance()) {
      return { exceedsBalance: true };
    }
    return null;
  }
}
