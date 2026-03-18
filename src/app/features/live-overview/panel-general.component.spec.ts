import { computed, signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { ActivePosition } from '../../core/models/fondo.model';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { PanelGeneralComponent } from './panel-general.component';

describe('PanelGeneralComponent', () => {
  function createPortfolioPulseService(
    activePositions: ActivePosition[] = []
  ): PortfolioPulseService {
    const cashBalance = signal(500_000);
    const activePositionsSignal = signal(activePositions);

    return {
      cashBalance,
      activePositions: activePositionsSignal,
      capitalAtWork: computed(() =>
        activePositionsSignal().reduce((sum, position) => sum + position.allocatedAmount, 0)
      ),
    } as unknown as PortfolioPulseService;
  }

  it('renders the empty state when the user has no active positions', async () => {
    await render(PanelGeneralComponent, {
      providers: [
        provideRouter([]),
        { provide: PortfolioPulseService, useValue: createPortfolioPulseService() },
      ],
    });

    expect(screen.getByText(/panel general/i)).toBeInTheDocument();
    expect(screen.getByText(/sin posiciones activas/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /explorar radar/i })).toHaveAttribute('href', '/fondos');
  });

  it('renders active strategies summary and totals', async () => {
    const activePositions: ActivePosition[] = [
      {
        id: 'ATLAS_TESORERIA_FLEX',
        title: 'Atlas Tesoreria Flexible',
        minimumCommitment: 75_000,
        track: 'Reserva',
        thesis: 'Estrategia de prueba',
        tempo: 'Estable',
        targetReturn: 11.2,
        allocatedAmount: 125_000,
        activatedAt: new Date('2026-03-12T08:15:00'),
      },
    ];

    await render(PanelGeneralComponent, {
      providers: [
        provideRouter([]),
        { provide: PortfolioPulseService, useValue: createPortfolioPulseService(activePositions) },
      ],
    });

    expect(screen.getByRole('heading', { level: 2, name: /^estrategias activas$/i })).toBeInTheDocument();
    expect(screen.getByText('Atlas Tesoreria Flexible')).toBeInTheDocument();
    expect(screen.getAllByText(/125\.000/)).toHaveLength(3);
    expect(screen.getByRole('link', { name: /ir al radar/i })).toHaveAttribute('href', '/fondos');
  });
});