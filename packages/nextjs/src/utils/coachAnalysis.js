const STATUS_LABELS = {
  0: '未加入',
  1: '等待中',
  2: '可打卡',
  3: '已错过',
  4: '已完成',
};

function toNumber(value, fallback = 0) {
  if (typeof value === 'bigint') return Number(value);
  if (typeof value === 'number') return value;
  return fallback;
}

function formatDateTime(timestamp) {
  if (!timestamp) return '';
  return new Date(timestamp * 1000).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function buildCoachSummary({ userData, userStatus, successThreshold, events }) {
  const history = Array.isArray(events) ? events : [];
  const checkIns = history.filter((event) => event.type === 'checkIn');
  const restarts = history.filter((event) => event.type === 'restarted');
  const latestCheckIn = checkIns.at(-1);
  const latestCheckInOffsetMinutes = latestCheckIn && latestCheckIn.target
    ? Math.round((latestCheckIn.blockTimestamp - latestCheckIn.target) / 60)
    : null;
  const status = userStatus ? Number(userStatus.status) : userData?.isActive ? 1 : 0;
  const streak = toNumber(userData?.streak);
  const targetStreak = toNumber(successThreshold, 3) || 3;

  return {
    streak,
    targetStreak,
    status,
    statusLabel: STATUS_LABELS[status] || '未知',
    restartCount: restarts.length,
    checkInCount: checkIns.length,
    latestCheckInOffsetMinutes,
    nextCheckInText: formatDateTime(toNumber(userData?.nextCheckIn)),
    isActive: Boolean(userData?.isActive),
    isComplete: status === 4 || streak >= targetStreak,
    hasHistory: history.length > 0,
  };
}

function generateFallbackCoachAdvice(summary) {
  if (!summary.isActive) {
    return '建议先从小额质押和现实可达的起床时间开始。第一轮目标是建立连续性，不要一开始就把时间设得过早。';
  }

  if (summary.isComplete) {
    return `你已经完成 ${summary.targetStreak}/${summary.targetStreak}。建议先提现确认闭环，再把同一时间升级成 7 天或 21 天挑战。`;
  }

  if (summary.status === 3) {
    return `这轮已经错过窗口。建议先重启挑战，并把下一次目标比原计划晚 15 分钟，先恢复连续性，再逐步提前。`;
  }

  if (summary.status === 2) {
    return `窗口已经开启，先完成本次打卡。设置下一次时间时不要临时激进，保持和今天接近的节奏更容易拿回押金。`;
  }

  if (summary.latestCheckInOffsetMinutes !== null && summary.latestCheckInOffsetMinutes >= 10) {
    return `你最近一次打卡接近窗口后段，晚了约 ${summary.latestCheckInOffsetMinutes} 分钟。明天建议把目标晚 15 分钟，先保证连续完成。`;
  }

  if (summary.restartCount > 0) {
    return `你已经重启过 ${summary.restartCount} 次。今天的目标是降低波动，睡前把闹钟、钱包和打卡页面都准备好。`;
  }

  if (summary.streak >= Math.max(1, summary.targetStreak - 1)) {
    return `你已经完成 ${summary.streak}/${summary.targetStreak}，现在最重要的是稳定。下一次不要改到更早，保持当前时间完成最后一步。`;
  }

  return `当前进度是 ${summary.streak}/${summary.targetStreak}。建议今晚提前 30 分钟结束屏幕时间，并在 ${summary.nextCheckInText || '目标时间'} 前 15 分钟打开页面等待窗口。`;
}

module.exports = {
  buildCoachSummary,
  generateFallbackCoachAdvice,
};
