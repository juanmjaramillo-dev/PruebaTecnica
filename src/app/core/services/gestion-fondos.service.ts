import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { ActivePosition, StrategyCard } from '../models/fondo.model';
import { ActivityRecord, ContactChannel } from '../models/transaccion.model';
import {
  MockActivityResponse,
  PortfolioPulseApiService,
} from './mock-fondos-api.service';

const INITIAL_CASH_BALANCE = 500_000;

@Injectable({ providedIn: 'root' })
export class PortfolioPulseService {
  private readonly mockApi = inject(PortfolioPulseApiService);

  readonly cashBalance = signal<number>(INITIAL_CASH_BALANCE);
  readonly strategyCatalog = signal<StrategyCard[]>([]);
  readonly activePositions = signal<ActivePosition[]>([]);
  readonly activityFeed = signal<ActivityRecord[]>([]);

  readonly capitalAtWork = computed(() =>
    this.activePositions().reduce((sum, position) => sum + position.allocatedAmount, 0)
  );

  readonly availableStrategies = computed(() => {
    const activeIds = new Set(this.activePositions().map(position => position.id));
    return this.strategyCatalog().filter(strategy => !activeIds.has(strategy.id));
  });

  loadStrategies(): Observable<StrategyCard[]> {
    return this.mockApi.loadStrategies().pipe(
      tap(strategies => this.strategyCatalog.set(strategies))
    );
  }

  openPosition(
    strategy: StrategyCard,
    amount: number,
    contactChannel: ContactChannel
  ): Observable<ActivityRecord> {
    const validationError = this.validateAllocation(strategy, amount);
    if (validationError) {
      return throwError(() => new Error(validationError));
    }

    return this.mockApi.openPosition(strategy, amount, contactChannel).pipe(
      map(response => this.mapActivity(response)),
      tap(response => {
        this.cashBalance.update(balance => balance - amount);
        this.activePositions.update(list => [
          ...list,
          { ...strategy, allocatedAmount: amount, activatedAt: new Date() },
        ]);
        this.activityFeed.update(list => [response, ...list]);
      })
    );
  }

  closePosition(
    strategyId: string,
    contactChannel: ContactChannel
  ): Observable<ActivityRecord> {
    const activePosition = this.activePositions().find(position => position.id === strategyId);
    if (!activePosition) {
      return throwError(() => new Error('No se encontró una posición activa para cerrar la asignación.'));
    }

    return this.mockApi.closePosition(activePosition, contactChannel).pipe(
      map(response => this.mapActivity(response)),
      tap(response => {
        this.cashBalance.update(balance => balance + activePosition.allocatedAmount);
        this.activePositions.update(list => list.filter(position => position.id !== strategyId));
        this.activityFeed.update(list => [response, ...list]);
      })
    );
  }

  private validateAllocation(strategy: StrategyCard, amount: number): string | null {
    if (amount < strategy.minimumCommitment) {
      return `El monto mínimo para activar "${strategy.title}" es ${new Intl.NumberFormat('es-CO', {
        style: 'currency', currency: 'COP', maximumFractionDigits: 0,
      }).format(strategy.minimumCommitment)}.`;
    }
    if (amount > this.cashBalance()) {
      return `Saldo insuficiente. Tu saldo disponible es ${new Intl.NumberFormat('es-CO', {
        style: 'currency', currency: 'COP', maximumFractionDigits: 0,
      }).format(this.cashBalance())}.`;
    }
    return null;
  }

  private mapActivity(response: MockActivityResponse): ActivityRecord {
    return {
      id: response.id,
      strategyId: response.strategyId,
      strategyTitle: response.strategyTitle,
      kind: response.kind,
      amount: response.amount,
      contactChannel: response.contactChannel,
      recordedAt: new Date(response.createdAt),
    };
  }
}
