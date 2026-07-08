import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCoachSummary,
  generateFallbackCoachAdvice,
} from '../src/utils/coachAnalysis.js';

test('buildCoachSummary counts restarts and recent check-in timing', () => {
  const summary = buildCoachSummary({
    userData: {
      streak: 2n,
      nextCheckIn: 1_700_100_000n,
      deposit: 10_000_000_000_000_000n,
      isActive: true,
    },
    userStatus: { status: 1, timeInfo: 3600n },
    successThreshold: 3n,
    events: [
      { type: 'joined', blockTimestamp: 1_700_000_000, target: 1_700_010_000 },
      {
        type: 'checkIn',
        blockTimestamp: 1_700_010_780,
        target: 1_700_010_000,
        nextTarget: 1_700_100_000,
        streak: 1,
      },
      { type: 'restarted', blockTimestamp: 1_700_020_000, newTarget: 1_700_100_000 },
    ],
  });

  assert.equal(summary.streak, 2);
  assert.equal(summary.targetStreak, 3);
  assert.equal(summary.restartCount, 1);
  assert.equal(summary.checkInCount, 1);
  assert.equal(summary.latestCheckInOffsetMinutes, 13);
  assert.equal(summary.statusLabel, '等待中');
});

test('generateFallbackCoachAdvice recommends easier target after missed status', () => {
  const advice = generateFallbackCoachAdvice({
    streak: 0,
    targetStreak: 3,
    status: 3,
    statusLabel: '已错过',
    restartCount: 2,
    checkInCount: 1,
    latestCheckInOffsetMinutes: 12,
    nextCheckInText: '2026-07-09 07:00',
    isActive: true,
    isComplete: false,
    hasHistory: true,
  });

  assert.match(advice, /重启/);
  assert.match(advice, /15/);
});
