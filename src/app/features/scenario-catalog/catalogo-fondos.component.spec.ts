import { signal } from '@angular/core';
import { render, screen, fireEvent } from '@testing-library/angular';
import { of } from 'rxjs';
import { ActivePosition, StrategyCard } from '../../core/models/fondo.model';
import { ActivityRecord } from '../../core/models/transaccion.model';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { ToastService } from '../../shared/services/toast.service';
import { CatalogoFondosComponent } from './catalogo-fondos.component';

describe('CatalogoFondosComponent', () => {
  const availableStrategy: StrategyCard = {
    id: 'PULSO_TACTICO_LOCAL',
    title: 'Pulso Tactico Local',
    minimumCommitment: 100_000,
    track: 'Reserva',
    thesis: 'Estrategia táctica de prueba',
    tempo: 'Estable',
    targetReturn: 12.4,
  };

  const activePosition: ActivePosition = {
    id: 'ORBITA_ENERGIA_ANDINA',
    title: 'Orbita Energia Andina',
    minimumCommitment: 125_000,
    track: 'Crecimiento',
    thesis: 'Estrategia activa de prueba',
    tempo: 'Balanceado',
    targetReturn: 13.6,
    allocatedAmount: 125_000,
    activatedAt: new Date('2026-03-12T09:00:00'),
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
      activePositions: signal([activePosition]),
      loadStrategies: jest.fn().mockReturnValue(of([availableStrategy, activePosition])),
      closePosition: jest.fn(),
      ...overrides,
    } as unknown as PortfolioPulseService;
  }

  it('renders the complete radar with visible references and active positions', async () => {
    const pulseService = createPortfolioPulseService();
    const toastService = createToastService();

    await render(CatalogoFondosComponent, {
      providers: [
        { provide: PortfolioPulseService, useValue: pulseService },
        { provide: ToastService, useValue: toastService },
      ],
    });

    expect(screen.getByRole('heading', { level: 1, name: /^radar de estrategias$/i })).toBeInTheDocument();
    expect(screen.getByText(availableStrategy.title)).toBeInTheDocument();
    expect(screen.getByText(`ID ${availableStrategy.id}`)).toBeInTheDocument();
    expect(screen.getByText(`ID ${activePosition.id}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ya activa/i })).toBeDisabled();
    expect(screen.getByText(/posiciones abiertas/i)).toBeInTheDocument();
    expect(screen.getAllByText(activePosition.title)).toHaveLength(3);
  });

  it('closes an active position and shows success feedback', async () => {
    const record: ActivityRecord = {
      id: 'TX-2',
      strategyId: activePosition.id,
      strategyTitle: activePosition.title,
      kind: 'EXIT',
      amount: activePosition.allocatedAmount,
      contactChannel: 'EMAIL',
      recordedAt: new Date('2026-03-12T11:00:00'),
    };

    const pulseService = createPortfolioPulseService({
      closePosition: jest.fn().mockReturnValue(of(record)),
    });
    const toastService = createToastService();

    await render(CatalogoFondosComponent, {
      providers: [
        { provide: PortfolioPulseService, useValue: pulseService },
        { provide: ToastService, useValue: toastService },
      ],
    });

    fireEvent.click(screen.getByRole('button', { name: /cerrar posici[oó]n/i }));

    expect((pulseService.closePosition as jest.Mock)).toHaveBeenCalledWith(activePosition.id, 'EMAIL');
    expect(toastService.success).toHaveBeenCalledWith(
      expect.stringMatching(/volvi[oó] a caja/i)
    );
  });
});