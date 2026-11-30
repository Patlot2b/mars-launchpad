# Mars Launchpad

A Next.js launchpad interface for **GIWA Sepolia** using the public Ammora SDK.

## Network
- Chain: GIWA Sepolia
- Chain ID: 91342
- RPC: https://sepolia-rpc.giwa.io
- Explorer: https://sepolia-explorer.giwa.io

## Payment experience
- User-facing currency: native ETH on GIWA Sepolia.
- Settlement asset: WETH only when the verified Ammora Factory/Config requires it.
- Planned flow: user connects a wallet, reviews the exact required amount, confirms an explicit wrap transaction if needed, then confirms the separate launch/payment transaction. This flow is not implemented yet.
- Native ETH is also required for network gas.
- The app must never request a seed phrase or private key.

## Important integration gate

The interface reads the connected wallet's native ETH balance and identifies the intended ETH-to-WETH payment experience. This UI update does **not** activate token creation, wrapping, buying, or selling.

Before enabling transactions, verify the exact active GIWA Sepolia deployment and generation:
1. Confirm the LaunchFactory address and that the Factory is enabled.
2. Read the selected Config on-chain and verify its quote token, fees, recipients, vesting, and LP settings.
3. Confirm whether that generation supports native ETH execution or requires the exact WETH quote asset.
4. Obtain the official WETH address from the verified Ammora deployment catalog; never infer it from a familiar address.
5. Integrate the SDK's connected-wallet planner, preview/simulation, explicit user confirmations, receipt checks, and failure handling.
6. Keep enough native ETH for gas; do not wrap the user's entire ETH balance.
7. Never silently change a Config, Factory, quote asset, or deployment generation.

Do not use the affected graduation setup documented by Ammora for chain 91342 / Registry `0x6d043014972b87406C4757a5f2d655A24e0b0aF9` / Config 6 / hash `0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667`.

## Current UI features
- Wallet connect and account-change handling.
- GIWA Sepolia network detection and switch/add-network prompt.
- Native ETH balance and manual refresh.
- Copy wallet address and open its explorer page.
- Token creation form UI (transaction remains disabled pending deployment verification).
- Planned token explorer, launch progress, graduation tracker, transaction receipts, and creator history.

## Run locally
```bash
npm install
npm run dev
```
