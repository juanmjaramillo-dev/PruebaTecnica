import { signal } from '@angular/core';
import { render, screen, fireEvent } from '@testing-library/angular';
import { of } from 'rxjs';
import { StrategyCard } from '../../core/models/fondo.model';
import { ActivityRecord } from '../../core/models/transaccion.model';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalSuscripcionComponent } from './modal-suscripcion.component';

describe('ModalSuscripcionComponent', () => {
  const brief: StrategyCard = {
    id: 'ATLAS_TESORERIA_FLEX',
    title: 'Atlas Tesoreria Flexible',
    minimumCommitment: 75_000,
    track: 'Reserva',
    thesis: 'Estrategia de prueba',
    tempo: 'Estable',
    targetReturn: 11.2,
  };

  function createToastService(): jest.Mocked<Pick<ToastService, 'success' | 'error'>> {
    return {
      success: jest.fn(),
      error: jest.fn(),
    };
  }

  function createPortfolioPulseService(
    overrides: Partial<PortfolioPulseService> = {}
  ): PortfolioPulseService {
    return {
      cashBalance: signal(500_000),
      openPosition: jest.fn(),
      ...overrides,
    } as unknown as PortfolioPulseService;
  }

  it('shows a validation message when the amount is below the strategy minimum', async () => {
    const pulseService = createPortfolioPulseService();
    const toastService = createToastService();

    await render(ModalSuscripcionComponent, {
      componentInputs: { brief },
      providers: [
        { provide: PortfolioPulseService, useValue: pulseService },
        { provide: ToastService, useValue: toastService },
      ],
    });

    const amountInput = screen.getByLabelText(/monto a invertir/i);

    fireEvent.input(amountInput, {
      target: { value: 50_000 },
    });
    fireEvent.blur(amountInput);

    expect(screen.getByText(/^\s*m[ií]nimo requerido:/i)).toBeInTheDocument();
    expect((pulseService.openPosition as jest.Mock)).not.toHaveBeenCalled();
  });

  it('submits the selected contact channel and shows success feedback', async () => {
    const record: ActivityRecord = {
      id: 'TX-1',
      strategyId: brief.id,
      strategyTitle: brief.title,
      kind: 'ENTRY',
      amount: 120_000,
      contactChannel: 'SMS',
      recordedAt: new Date('2026-03-12T10:00:00'),
    };

    const pulseService = createPortfolioPulseService({
      openPosition: jest.fn().mockReturnValue(of(record)),
    });
    const toastService = createToastService();

    await render(ModalSuscripcionComponent, {
      componentInputs: { brief },
      providers: [
        { provide: PortfolioPulseService, useValue: pulseService },
        { provide: ToastService, useValue: toastService },
      ],
    });

    fireEvent.click(screen.getByRole('radio', { name: /sms/i }));
    fireEvent.input(screen.getByLabelText(/monto a invertir/i), {
      target: { value: 120_000 },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirmar posici[oó]n/i }));

    expect((pulseService.openPosition as jest.Mock)).toHaveBeenCalledWith(brief, 120_000, 'SMS');
    expect(toastService.success).toHaveBeenCalledWith(expect.stringMatching(/posici[oó]n abierta/i));
  });
});