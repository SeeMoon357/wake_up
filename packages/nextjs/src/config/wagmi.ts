import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { defineChain } from 'viem';

export const botChainTestnet = defineChain({
  id: 968,
  name: 'BOT Chain Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'BOT',
    symbol: 'BOT',
  },
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_BOT_CHAIN_RPC_URL || 'https://rpc.bohr.life'],
    },
    public: {
      http: [process.env.NEXT_PUBLIC_BOT_CHAIN_RPC_URL || 'https://rpc.bohr.life'],
    },
  },
  blockExplorers: {
    default: { name: 'BOTScan', url: 'https://scan.bohr.life' },
  },
  testnet: true,
});

// 从环境变量获取配置
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || '';

if (!projectId) {
  console.warn('⚠️ NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID 未设置');
}

// Wagmi 配置
// 黑客松版本只开放 BOT Chain Testnet，避免跨链地址误读
export const config = getDefaultConfig({
  appName: 'Wake Up on BOT Chain',
  projectId,
  chains: [botChainTestnet],
  ssr: true, // 支持服务端渲染
});

// 合约地址
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
export const CONTRACT_DEPLOY_BLOCK = BigInt(process.env.NEXT_PUBLIC_CONTRACT_DEPLOY_BLOCK || '0');
export const PRIMARY_CHAIN = botChainTestnet;
export const PRIMARY_CHAIN_ID = botChainTestnet.id;

// 网络配置
export const SUPPORTED_CHAINS = {
  botChainTestnet: {
    id: 968,
    name: 'BOT Chain Testnet',
    network: 'bot-chain-testnet',
    nativeCurrency: {
      decimals: 18,
      name: 'BOT',
      symbol: 'BOT',
    },
    rpcUrls: {
      default: {
        http: [process.env.NEXT_PUBLIC_BOT_CHAIN_RPC_URL || 'https://rpc.bohr.life'],
      },
      public: {
        http: [process.env.NEXT_PUBLIC_BOT_CHAIN_RPC_URL || 'https://rpc.bohr.life'],
      },
    },
    blockExplorers: {
      default: { name: 'BOTScan', url: 'https://scan.bohr.life' },
    },
    testnet: true,
  },
};
