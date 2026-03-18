import { signal } from '@angular/core';
import { render, screen } from '@testing-library/angular';
import { ActivityRecord } from '../../core/models/transaccion.model';
import { PortfolioPulseService } from '../../core/services/gestion-fondos.service';
import { HistorialTransaccionesComponent } from './historial-transacciones.component';

describe('HistorialTransaccionesComponent', () => {
  function createPortfolioPulseService(records: ActivityRecord[]): PortfolioPulseService {
    return {
      activityFeed: signal(records),
    } as unknown as PortfolioPulseService;
  }

  it('renders the empty state when there are no records', async () => {
    await render(HistorialTransaccionesComponent, {
      providers: [{ provide: PortfolioPulseService, useValue: createPortfolioPulseService([]) }],
    });

    expect(screen.getByText(/todavía no hay actividad/i)).toBeInTheDocument();
  });

  it('renders activity details including contact channel', async () => {
    const records: ActivityRecord[] = [
      {
        id: 'TX-3',
        strategyId: 'ORBITA_ENERGIA_ANDINA',
        strategyTitle: 'Orbita Energia Andina',
        kind: 'ENTRY',
        amount: 125_000,
        contactChannel: 'EMAIL',
        recordedAt: new Date('2026-03-12T08:00:00'),
      },
      {
        id: 'TX-4',
        strategyId: 'AURORA_ACCIONES_GLOBALES',
        strategyTitle: 'Aurora Acciones Globales',
        kind: 'EXIT',
        amount: 250_000,
        contactChannel: 'SMS',
        recordedAt: new Date('2026-03-12T09:30:00'),
      },
    ];

    await render(HistorialTransaccionesComponent, {
      providers: [{ provide: PortfolioPulseService, useValue: createPortfolioPulseService(records) }],
    });

    expect(screen.getByText('Orbita Energia Andina')).toBeInTheDocument();
    expect(screen.getByText('Aurora Acciones Globales')).toBeInTheDocument();
    expect(screen.getByText(/email/i)).toBeInTheDocument();
    expect(screen.getByText(/sms/i)).toBeInTheDocument();
    expect(screen.getAllByText(/125\.000/)).toHaveLength(1);
    expect(screen.getByText(/250\.000/)).toBeInTheDocument();
  });
});