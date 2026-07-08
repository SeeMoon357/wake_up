# Wake Up on BOT Chain

> A real-world habit commitment DApp on BOT Chain: stake BOT, check in on-chain, and get AI coaching from real challenge history.

Wake Up 是一个早起质押挑战应用。用户把 BOT 质押进智能合约，按目标时间窗口连续打卡 3 次后即可提现押金。本黑客松分支将原有 EVM DApp 接入 BOT Chain Testnet，并新增 DeepSeek AI Coach：前端读取用户真实链上事件历史，再由 `/api/coach` 服务端路由调用 DeepSeek 生成个性化建议。

## BOT Chain Deployment

- Network: BOT Chain Testnet
- Chain ID: `968`
- RPC: `https://rpc.bohr.life`
- Explorer: `https://scan.bohr.life`
- Faucet: `https://faucet.botchain.ai/basic`
- WakeUp contract: `0xb5586CC5D58f25Bb28260aa5405493930c8E2DFe`
- Contract link: `https://scan.bohr.life/address/0xb5586CC5D58f25Bb28260aa5405493930c8E2DFe`
- Deploy tx: `0xec9deb704d7be1d88906351208efbde4ad649f001a10703af4a17e97041d20d1`
- Deploy tx link: `https://scan.bohr.life/tx/0xec9deb704d7be1d88906351208efbde4ad649f001a10703af4a17e97041d20d1`
- Deploy block: `15566696`

## Hackathon Highlights

- **BOT Chain Testnet integration**: Wake Up runs on BOT Chain Testnet with BOT as the native staking token.
- **High-frequency real-world commitment**: daily wake-up check-ins are a natural low-cost on-chain action.
- **On-chain history analysis**: the frontend reads `ChallengeJoined`, `CheckInSuccess`, `ChallengeRestarted`, and `WithdrawalSuccess` events.
- **DeepSeek AI Coach**: advice is generated from the user’s real on-chain challenge summary. The API key stays server-side in `DEEPSEEK_API_KEY`.
- **No database or indexer**: Next.js reads directly from BOT Chain and uses `/api/coach` as a lightweight serverless route.

## Tech Stack

- Solidity 0.8.20 + Foundry
- Next.js 14 + TypeScript + Tailwind CSS
- RainbowKit + Wagmi + Viem
- BOT Chain Testnet
- DeepSeek Chat Completion API

## Local Setup

### 1. Contract tests

```bash
cd packages/foundry
forge test
```

### 2. Frontend env

```bash
cd packages/nextjs
cp .env.local.example .env.local
```

Required variables:

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
NEXT_PUBLIC_CONTRACT_ADDRESS=0xb5586CC5D58f25Bb28260aa5405493930c8E2DFe
NEXT_PUBLIC_CONTRACT_DEPLOY_BLOCK=15566696
NEXT_PUBLIC_CHAIN_ID=968
NEXT_PUBLIC_NETWORK_NAME=bot-chain-testnet
NEXT_PUBLIC_BOT_CHAIN_RPC_URL=https://rpc.bohr.life
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-chat
```

Do not commit real keys. `DEEPSEEK_API_KEY` must not use the `NEXT_PUBLIC_` prefix.

### 3. Run frontend

```bash
cd packages/nextjs
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo Flow

1. Open Wake Up and connect a wallet.
2. Switch to BOT Chain Testnet in RainbowKit or MetaMask.
3. Get test BOT from `https://faucet.botchain.ai/basic` if needed.
4. Join a challenge with a small BOT stake.
5. Confirm the `ChallengeJoined` transaction on BOTScan.
6. Refresh the page and verify the challenge state is read from the BOT Chain contract.
7. Open AI Coach; it summarizes the on-chain challenge history and returns a concise suggestion.

## Submission Package

- GitHub branch: `https://github.com/SeeMoon357/wake_up/tree/bot-chain-ai-coach`
- Demo URL: `https://wakeup03-4npq9zext-seemoon357s-projects.vercel.app`
- BOT Chain contract: `0xb5586CC5D58f25Bb28260aa5405493930c8E2DFe`
- BOTScan contract: `https://scan.bohr.life/address/0xb5586CC5D58f25Bb28260aa5405493930c8E2DFe`
- Deployment tx: `https://scan.bohr.life/tx/0xec9deb704d7be1d88906351208efbde4ad649f001a10703af4a17e97041d20d1`
- Demo join tx: `0xdbe5cbed5cd9af93812bca4e43c01eb28c3a5646476dc7961632e9e4af7dcd93`
- Demo join tx link: `https://scan.bohr.life/tx/0xdbe5cbed5cd9af93812bca4e43c01eb28c3a5646476dc7961632e9e4af7dcd93`
- Suggested track: Open Track / EVM Deployment

## X Post Template

```text
Wake Up on BOT Chain turns real-world habit commitment into low-cost on-chain check-ins.
Users stake BOT, complete wake-up challenges, and get DeepSeek AI coaching from real BOT Chain event history.
Built for BOT Chain Builder Challenge.
@BOTChain_ai
```

## Security Notes

- Never commit `DEEPSEEK_API_KEY`, private keys, or `.env.local`.
- The frontend only sends a structured on-chain summary to `/api/coach`.
- The AI Coach does not receive private keys, seed phrases, or wallet signatures.
- If `NEXT_PUBLIC_CONTRACT_ADDRESS` has no bytecode on the current chain, the app disables write actions to prevent accidental no-op transactions.

