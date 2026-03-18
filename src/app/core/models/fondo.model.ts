export type StrategyTrack = 'Reserva' | 'Crecimiento';
export type StrategyTempo = 'Estable' | 'Balanceado' | 'Dinamico';

export interface StrategyCard {
  id: string;
  title: string;
  minimumCommitment: number;
  track: StrategyTrack;
  thesis: string;
  tempo: StrategyTempo;
  targetReturn: number;
}

export interface ActivePosition extends StrategyCard {
  allocatedAmount: number;
  activatedAt: Date;
}
