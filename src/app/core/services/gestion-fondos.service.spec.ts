import { TestBed } from '@angular/core/testing';
import { firstValueFrom, of } from 'rxjs';
import { ActivePosition, StrategyCard } from '../models/fondo.model';
import { MockActivityResponse, PortfolioPulseApiService } from './mock-fondos-api.service';
import { PortfolioPulseService } from './gestion-fondos.service';

describe('PortfolioPulseService', () => {
  const strategyCatalog: StrategyCard[] = [
    {
      id: 'ATLAS_TESORERIA_FLEX',
      title: 'Atlas Tesoreria Flexible',
      minimumCommitment: 75_000,
      track: 'Reserva',
      thesis: 'Estrategia de prueba 1',
      tempo: 'Estable',
      targetReturn: 11.2,
    },
    {
      id: 'AURORA_ACCIONES_GLOBALES',
      title: 'Aurora Acciones Globales',
      minimumCommitment: 250_000,
      track: 'Crecimiento',
      thesis: 'Estrategia de prueba 2',
      tempo: 'Dinamico',
      targetReturn: 18.9,
    },
  ];

  const openingResponse: MockActivityResponse = {
    id: 'TX-100',
    strategyId: strategyCatalog[0].id,
    strategyTitle: strategyCatalog[0].title,
    kind: 'ENTRY',
    amount: 125_000,
    contactChannel: 'SMS',
    createdAt: '2026-03-12T10:00:00.000Z',
  };

  let service: PortfolioPulseService;
  let mockApi: {
    loadStrategies: jest.Mock;
    openPosition: jest.Mock;
    closePosition: jest.Mock;
  };

  function setupService(): void {
    mockApi = {
      loadStrategies: jest.fn(),
      openPosition: jest.fn(),
      closePosition: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        PortfolioPulseService,
        { provide: PortfolioPulseApiService, useValue: mockApi },
      ],
    });

    service = TestBed.inject(PortfolioPulseService);
  }

  beforeEach(() => {
    setupService();
  });

  it('loads the strategy catalog from the mock API and caches it in state', async () => {
    mockApi.loadStrategies.mockReturnValueOnce(of(strategyCatalog));

    const strategies = await firstValueFrom(service.loadStrategies());

    expect(strategies).toEqual(strategyCatalog);
    expect(service.strategyCatalog()).toEqual(strategyCatalog);
    expect(mockApi.loadStrategies).toHaveBeenCalledTimes(1);
  });

  it('opens a position successfully and updates cash balance, active positions and activity', async () => {
    service.strategyCatalog.set(strategyCatalog);
    mockApi.openPosition.mockReturnValueOnce(of(openingResponse));

    const record = await firstValueFrom(
      service.openPosition(strategyCatalog[0], openingResponse.amount, 'SMS')
    );

    expect(record).toMatchObject({
      id: openingResponse.id,
      strategyId: strategyCatalog[0].id,
      kind: 'ENTRY',
      amount: 125_000,
      contactChannel: 'SMS',
    });
    expect(record.recordedAt).toBeInstanceOf(Date);
    expect(service.cashBalance()).toBe(375_000);
    expect(service.activePositions()).toHaveLength(1);
    expect(service.activePositions()[0]).toMatchObject({
      id: strategyCatalog[0].id,
      allocatedAmount: 125_000,
    });
    expect(service.activityFeed()).toHaveLength(1);
    expect(service.capitalAtWork()).toBe(125_000);
    expect(service.availableStrategies()).toEqual([strategyCatalog[1]]);
    expect(mockApi.openPosition).toHaveBeenCalledWith(strategyCatalog[0], 125_000, 'SMS');
  });

  it('rejects allocations below the minimum strategy amount', async () => {
    await expect(firstValueFrom(service.openPosition(strategyCatalog[0], 50_000, 'EMAIL'))).rejects.toThrow(
      /monto m[ií]nimo/i
    );

    expect(mockApi.openPosition).not.toHaveBeenCalled();
    expect(service.cashBalance()).toBe(500_000);
    expect(service.activePositions()).toHaveLength(0);
  });

  it('rejects allocations when the user does not have enough balance', async () => {
    await expect(firstValueFrom(service.openPosition(strategyCatalog[1], 600_000, 'EMAIL'))).rejects.toThrow(
      /saldo insuficiente/i
    );

    expect(mockApi.openPosition).not.toHaveBeenCalled();
    expect(service.cashBalance()).toBe(500_000);
  });

  it('closes an active position and restores the balance', async () => {
    const activePosition: ActivePosition = {
      ...strategyCatalog[0],
      allocatedAmount: 125_000,
      activatedAt: new Date('2026-03-12T09:00:00.000Z'),
    };

    service.cashBalance.set(375_000);
    service.activePositions.set([activePosition]);
    service.activityFeed.set([
      {
        id: openingResponse.id,
        strategyId: activePosition.id,
        strategyTitle: activePosition.title,
        kind: 'ENTRY',
        amount: activePosition.allocatedAmount,
        contactChannel: 'EMAIL',
        recordedAt: new Date(openingResponse.createdAt),
      },
    ]);

    const closeResponse: MockActivityResponse = {
      id: 'TX-101',
      strategyId: activePosition.id,
      strategyTitle: activePosition.title,
      kind: 'EXIT',
      amount: activePosition.allocatedAmount,
      contactChannel: 'EMAIL',
      createdAt: '2026-03-12T11:00:00.000Z',
    };
    mockApi.closePosition.mockReturnValueOnce(of(closeResponse));

    const record = await firstValueFrom(service.closePosition(activePosition.id, 'EMAIL'));

    expect(record).toMatchObject({
      id: 'TX-101',
      kind: 'EXIT',
      amount: 125_000,
    });
    expect(service.cashBalance()).toBe(500_000);
    expect(service.activePositions()).toHaveLength(0);
    expect(service.activityFeed()[0]).toMatchObject({ id: 'TX-101', kind: 'EXIT' });
    expect(mockApi.closePosition).toHaveBeenCalledWith(activePosition, 'EMAIL');
  });

  it('rejects closure when the strategy is not active', async () => {
    await expect(firstValueFrom(service.closePosition('UNKNOWN', 'EMAIL'))).rejects.toThrow(
      /posici[oó]n activa/i
    );

    expect(mockApi.closePosition).not.toHaveBeenCalled();
  });
});