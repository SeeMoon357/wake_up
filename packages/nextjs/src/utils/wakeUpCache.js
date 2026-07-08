function buildWakeUpCacheKey({ chainId, contractAddress, address }) {
  return `wakeup_user_${chainId}_${contractAddress.toLowerCase()}_${address.toLowerCase()}`;
}

module.exports = {
  buildWakeUpCacheKey,
};
