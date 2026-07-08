import { useAccount, useChainId, usePublicClient } from 'wagmi';
import { parseAbiItem, type Address, type Hex } from 'viem';
import { useEffect, useMemo, useState } from 'react';
import { CONTRACT_ADDRESS, CONTRACT_DEPLOY_BLOCK } from '@/config/wagmi';

export type WakeUpHistoryEvent =
  | {
      type: 'joined';
      blockNumber: bigint;
      blockTimestamp: number;
      transactionHash: Hex;
      deposit: bigint;
      target: number;
    }
  | {
      type: 'checkIn';
      blockNumber: bigint;
      blockTimestamp: number;
      transactionHash: Hex;
      streak: number;
      target: number | null;
      nextTarget: number;
    }
  | {
      type: 'restarted';
      blockNumber: bigint;
      blockTimestamp: number;
      transactionHash: Hex;
      newTarget: number;
    }
  | {
      type: 'withdrawn';
      blockNumber: bigint;
      blockTimestamp: number;
      transactionHash: Hex;
      amount: bigint;
    };

type RawHistoryLog = {
  type: WakeUpHistoryEvent['type'];
  blockNumber: bigint;
  logIndex: number;
  transactionHash: Hex;
  args: Record<string, unknown>;
};

const challengeJoinedEvent = parseAbiItem(
  'event ChallengeJoined(address indexed user, uint256 deposit, uint256 firstTarget)',
);
const checkInSuccessEvent = parseAbiItem(
  'event CheckInSuccess(address indexed user, uint256 streak, uint256 nextTarget)',
);
const challengeRestartedEvent = parseAbiItem(
  'event ChallengeRestarted(address indexed user, uint256 newTarget)',
);
const withdrawalSuccessEvent = parseAbiItem(
  'event WithdrawalSuccess(address indexed user, uint256 amount)',
);

function toNumber(value: unknown): number {
  return typeof value === 'bigint' ? Number(value) : Number(value || 0);
}

export function useWakeUpHistory() {
  const { address } = useAccount();
  const chainId = useChainId();
  const publicClient = usePublicClient();
  const [events, setEvents] = useState<WakeUpHistoryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadHistory = async () => {
      if (!address || !publicClient || !CONTRACT_ADDRESS) {
        setEvents([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const base = {
          address: CONTRACT_ADDRESS as Address,
          args: { user: address },
          fromBlock: CONTRACT_DEPLOY_BLOCK,
          toBlock: 'latest' as const,
        };

        const [joinedLogs, checkInLogs, restartedLogs, withdrawnLogs] = await Promise.all([
          publicClient.getLogs({ ...base, event: challengeJoinedEvent }),
          publicClient.getLogs({ ...base, event: checkInSuccessEvent }),
          publicClient.getLogs({ ...base, event: challengeRestartedEvent }),
          publicClient.getLogs({ ...base, event: withdrawalSuccessEvent }),
        ]);

        const rawLogs: RawHistoryLog[] = [
          ...joinedLogs.map((log) => ({
            type: 'joined' as const,
            blockNumber: log.blockNumber,
            logIndex: log.logIndex,
            transactionHash: log.transactionHash,
            args: log.args as Record<string, unknown>,
          })),
          ...checkInLogs.map((log) => ({
            type: 'checkIn' as const,
            blockNumber: log.blockNumber,
            logIndex: log.logIndex,
            transactionHash: log.transactionHash,
            args: log.args as Record<string, unknown>,
          })),
          ...restartedLogs.map((log) => ({
            type: 'restarted' as const,
            blockNumber: log.blockNumber,
            logIndex: log.logIndex,
            transactionHash: log.transactionHash,
            args: log.args as Record<string, unknown>,
          })),
          ...withdrawnLogs.map((log) => ({
            type: 'withdrawn' as const,
            blockNumber: log.blockNumber,
            logIndex: log.logIndex,
            transactionHash: log.transactionHash,
            args: log.args as Record<string, unknown>,
          })),
        ].sort((a, b) => {
          if (a.blockNumber === b.blockNumber) return a.logIndex - b.logIndex;
          return a.blockNumber < b.blockNumber ? -1 : 1;
        });

        const blockTimestampCache = new Map<bigint, number>();
        const getBlockTimestamp = async (blockNumber: bigint) => {
          const cached = blockTimestampCache.get(blockNumber);
          if (cached !== undefined) return cached;
          const block = await publicClient.getBlock({ blockNumber });
          const timestamp = Number(block.timestamp);
          blockTimestampCache.set(blockNumber, timestamp);
          return timestamp;
        };

        let currentTarget: number | null = null;
        const parsedEvents: WakeUpHistoryEvent[] = [];

        for (const log of rawLogs) {
          const blockTimestamp = await getBlockTimestamp(log.blockNumber);

          if (log.type === 'joined') {
            currentTarget = toNumber(log.args.firstTarget);
            parsedEvents.push({
              type: 'joined',
              blockNumber: log.blockNumber,
              blockTimestamp,
              transactionHash: log.transactionHash,
              deposit: BigInt(String(log.args.deposit || 0)),
              target: currentTarget,
            });
          }

          if (log.type === 'checkIn') {
            const nextTarget = toNumber(log.args.nextTarget);
            parsedEvents.push({
              type: 'checkIn',
              blockNumber: log.blockNumber,
              blockTimestamp,
              transactionHash: log.transactionHash,
              streak: toNumber(log.args.streak),
              target: currentTarget,
              nextTarget,
            });
            currentTarget = nextTarget;
          }

          if (log.type === 'restarted') {
            currentTarget = toNumber(log.args.newTarget);
            parsedEvents.push({
              type: 'restarted',
              blockNumber: log.blockNumber,
              blockTimestamp,
              transactionHash: log.transactionHash,
              newTarget: currentTarget,
            });
          }

          if (log.type === 'withdrawn') {
            parsedEvents.push({
              type: 'withdrawn',
              blockNumber: log.blockNumber,
              blockTimestamp,
              transactionHash: log.transactionHash,
              amount: BigInt(String(log.args.amount || 0)),
            });
          }
        }

        if (!cancelled) {
          setEvents(parsedEvents);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '读取链上历史失败');
          setEvents([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [address, publicClient, chainId]);

  const stats = useMemo(() => ({
    checkInCount: events.filter((event) => event.type === 'checkIn').length,
    restartCount: events.filter((event) => event.type === 'restarted').length,
    hasHistory: events.length > 0,
  }), [events]);

  return { events, stats, isLoading, error };
}
