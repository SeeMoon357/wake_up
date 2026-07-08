import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { defineChain } from 'viem';
import { sepolia } from 'wagmi/chains';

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
// 黑客松版本主推 BOT Chain Testnet，同时保留 Sepolia 体验入口
export const config = getDefaultConfig({
  appName: 'Wake Up on BOT Chain',
  projectId,
  chains: [botChainTestnet, sepolia],
  ssr: true, // 支持服务端渲染
});

// 合约地址
export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS as `0x${string}`;
export const CONTRACT_DEPLOY_BLOCK = BigInt(process.env.NEXT_PUBLIC_CONTRACT_DEPLOY_BLOCK || '0');
export const PRIMARY_CHAIN = botChainTestnet;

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
  sepolia: {
    id: 11155111,
    name: 'Sepolia',
    network: 'sepolia',
    nativeCurrency: {
      decimals: 18,
      name: 'Sepolia ETH',
      symbol: 'ETH',
    },
    rpcUrls: {
      default: {
        http: ['https://rpc.sepolia.org'],
      },
      public: {
        http: ['https://rpc.sepolia.org'],
      },
    },
    blockExplorers: {
      default: { name: 'Etherscan', url: 'https://sepolia.etherscan.io' },
    },
    testnet: true,
  },
};
