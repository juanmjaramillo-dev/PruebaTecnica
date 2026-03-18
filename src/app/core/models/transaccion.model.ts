export type ActivityKind = 'ENTRY' | 'EXIT';
export type ContactChannel = 'EMAIL' | 'SMS';

export interface ActivityRecord {
  id: string;
  strategyId: string;
  strategyTitle: string;
  kind: ActivityKind;
  amount: number;
  contactChannel: ContactChannel;
  recordedAt: Date;
}
