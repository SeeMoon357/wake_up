'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useChainId } from 'wagmi';
import { useWakeUp } from '@/hooks/useWakeUp';
import { useWakeUpHistory } from '@/hooks/useWakeUpHistory';
import { buildCoachSummary, generateFallbackCoachAdvice, type CoachSummary } from '@/utils/coachAnalysis';

const EXPLORERS: Record<number, string> = {
  968: 'https://scan.bohr.life',
  11155111: 'https://sepolia.etherscan.io',
};

type CoachSource = 'deepseek' | 'fallback' | 'loading';

function formatOffset(minutes: number | null) {
  if (minutes === null) return '暂无';
  if (minutes === 0) return '准点';
  return minutes > 0 ? `晚 ${minutes} 分钟` : `早 ${Math.abs(minutes)} 分钟`;
}

export function AICoachCard() {
  const chainId = useChainId();
  const { userData, userStatus, successThreshold, isConnected } = useWakeUp();
  const { events, stats, isLoading, error } = useWakeUpHistory();
  const [advice, setAdvice] = useState('');
  const [source, setSource] = useState<CoachSource>('fallback');
  const [isOpen, setIsOpen] = useState(false);
  const lastRequestKey = useRef('');

  const summary = useMemo<CoachSummary>(() => buildCoachSummary({
    userData,
    userStatus,
    successThreshold,
    events,
  }), [userData, userStatus, successThreshold, events]);

  const fallbackAdvice = useMemo(() => generateFallbackCoachAdvice(summary), [summary]);
  const recentEvents = useMemo(() => events.slice(-6).map((event) => ({
    type: event.type,
    blockTimestamp: event.blockTimestamp,
    transactionHash: event.transactionHash,
    target: 'target' in event ? event.target : undefined,
    nextTarget: 'nextTarget' in event ? event.nextTarget : undefined,
    newTarget: 'newTarget' in event ? event.newTarget : undefined,
  })), [events]);
  const requestKey = useMemo(() => JSON.stringify({ summary, recentEvents }), [summary, recentEvents]);

  useEffect(() => {
    if (!isConnected) {
      setAdvice('连接钱包后，我会读取你的链上挑战历史，再给出具体建议。');
      setSource('fallback');
      lastRequestKey.current = '';
      return;
    }

    setAdvice((current) => current || fallbackAdvice);
  }, [fallbackAdvice, isConnected]);

  useEffect(() => {
    if (!isOpen || !isConnected || isLoading) return;
    if (lastRequestKey.current === requestKey) return;

    let cancelled = false;
    lastRequestKey.current = requestKey;
    setSource('loading');
    setAdvice(fallbackAdvice);

    const loadAdvice = async () => {
      try {
        const response = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ summary, recentEvents }),
        });

        if (!response.ok) {
          throw new Error(`AI request failed: ${response.status}`);
        }

        const data = await response.json();
        if (!cancelled && typeof data.advice === 'string') {
          setAdvice(data.advice);
          setSource('deepseek');
        }
      } catch {
        if (!cancelled) {
          setAdvice(fallbackAdvice);
          setSource('fallback');
        }
      }
    };

    loadAdvice();

    return () => {
      cancelled = true;
    };
  }, [fallbackAdvice, isConnected, isLoading, isOpen, recentEvents, requestKey, summary]);

  const explorer = EXPLORERS[chainId];
  const latestTx = events.at(-1)?.transactionHash;

  return (
    <div className="fixed right-5 top-28 z-[60] flex flex-col items-end gap-3">
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        className="group flex items-center gap-3 rounded-full border border-orange-200 bg-white/95 px-4 py-3 text-sm font-semibold text-gray-900 shadow-xl backdrop-blur transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-2xl"
        aria-expanded={isOpen}
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-300 shadow-inner">
          <span className="absolute bottom-2 h-2 w-5 rounded-t-full bg-white/80" />
          <span className="h-3 w-3 rounded-full bg-white" />
        </span>
        <span className="hidden sm:block">{isOpen ? '收起教练' : 'AI 教练'}</span>
      </button>

      {isOpen && (
        <div className="w-[min(420px,calc(100vw-2rem))] max-h-[min(680px,calc(100vh-9rem))] overflow-y-auto rounded-2xl border border-orange-100 bg-white shadow-2xl">
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-100 bg-white/95 p-5 backdrop-blur">
            <div className="flex items-center space-x-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-amber-300 text-white shadow-inner">
                <span className="h-3 w-3 rounded-full bg-white" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-gray-900">AI 早起教练</h3>
                <p className="text-xs text-gray-500">读取真实链上历史</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="关闭 AI 教练"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4 p-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gray-50 p-3">
                <div className="text-xs text-gray-500 mb-1">链上打卡</div>
                <div className="text-2xl font-bold text-orange-600">{stats.checkInCount}</div>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <div className="text-xs text-gray-500 mb-1">重启次数</div>
                <div className="text-2xl font-bold text-orange-600">{stats.restartCount}</div>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <div className="text-xs text-gray-500 mb-1">当前进度</div>
                <div className="text-2xl font-bold text-orange-600">{summary.streak}/{summary.targetStreak}</div>
              </div>
              <div className="rounded-xl bg-gray-50 p-3">
                <div className="text-xs text-gray-500 mb-1">最近偏差</div>
                <div className="text-lg font-bold text-orange-600">{formatOffset(summary.latestCheckInOffsetMinutes)}</div>
              </div>
            </div>

            <div className="rounded-xl border border-orange-100 bg-orange-50/50 p-4">
              <div className="text-sm font-semibold text-gray-900 mb-2">教练建议</div>
              <p className="text-sm leading-6 text-gray-700">
                {isLoading ? '正在读取链上历史...' : advice}
              </p>
              {error && (
                <p className="mt-2 text-xs text-amber-700">
                  链上历史读取失败，当前使用状态降级建议：{error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <span>状态：{summary.statusLabel}</span>
              <span>历史事件：{events.length}</span>
              {latestTx && explorer && (
                <a
                  href={`${explorer}/tx/${latestTx}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-orange-600 hover:text-orange-700"
                >
                  查看最近交易
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
