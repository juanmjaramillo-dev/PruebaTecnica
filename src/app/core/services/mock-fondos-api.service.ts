import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { ActivePosition, StrategyCard } from '../models/fondo.model';
import { ActivityKind, ContactChannel } from '../models/transaccion.model';

export interface MockActivityResponse {
  id: string;
  strategyId: string;
  strategyTitle: string;
  kind: ActivityKind;
  amount: number;
  contactChannel: ContactChannel;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class PortfolioPulseApiService {
  private readonly http = inject(HttpClient);

  loadStrategies(): Observable<StrategyCard[]> {
    return this.http.get<StrategyCard[]>('/mock-api/funds.json').pipe(delay(400));
  }

  openPosition(
    strategy: StrategyCard,
    amount: number,
    contactChannel: ContactChannel
  ): Observable<MockActivityResponse> {
    return of({
      id: this.generateActivityId(),
      strategyId: strategy.id,
      strategyTitle: strategy.title,
      kind: 'ENTRY' as const,
      amount,
      contactChannel,
      createdAt: new Date().toISOString(),
    }).pipe(delay(800));
  }

  closePosition(
    position: ActivePosition,
    contactChannel: ContactChannel
  ): Observable<MockActivityResponse> {
    return of({
      id: this.generateActivityId(),
      strategyId: position.id,
      strategyTitle: position.title,
      kind: 'EXIT' as const,
      amount: position.allocatedAmount,
      contactChannel,
      createdAt: new Date().toISOString(),
    }).pipe(delay(600));
  }

  private generateActivityId(): string {
    return `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  }
}