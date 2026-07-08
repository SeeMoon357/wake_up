export interface CoachEventBase {
  type: 'joined' | 'checkIn' | 'restarted' | 'withdrawn';
  blockTimestamp: number;
  transactionHash?: string;
}

export interface CoachSummary {
  streak: number;
  targetStreak: number;
  status: number;
  statusLabel: string;
  restartCount: number;
  checkInCount: number;
  latestCheckInOffsetMinutes: number | null;
  nextCheckInText: string;
  isActive: boolean;
  isComplete: boolean;
  hasHistory: boolean;
}

export function buildCoachSummary(input: {
  userData?: {
    streak?: bigint | number;
    nextCheckIn?: bigint | number;
    deposit?: bigint | number;
    isActive?: boolean;
  } | null;
  userStatus?: { status: number; timeInfo?: bigint | number } | null;
  successThreshold?: bigint | number;
  events?: Array<CoachEventBase & Record<string, unknown>>;
}): CoachSummary;

export function generateFallbackCoachAdvice(summary: CoachSummary): string;
