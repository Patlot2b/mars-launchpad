# Mars Launchpad

A Next.js launchpad interface for **GIWA Sepolia** using the public Ammora SDK.

## Network
- Chain: GIWA Sepolia
- Chain ID: 91342
- RPC: https://sepolia-rpc.giwa.io
- Explorer: https://sepolia-explorer.giwa.io

## Quote token
- Token: TAMM
- Address: `0x10B3Cc2fc981277Ada576891CF649D0ABA768B06`
- Explorer: https://sepolia-explorer.giwa.io/token/0x10B3Cc2fc981277Ada576891CF649D0ABA768B06

ETH is used only for network gas. The intended buy/sell quote asset is TAMM.

## Important integration gate

The UI currently connects a wallet, switches to GIWA Sepolia, and reads the connected wallet's TAMM balance. Token creation and trading are intentionally disabled until the active Ammora LaunchFactory/Config policy is verified to admit this exact TAMM contract as a quote asset.

Ammora documentation explicitly distinguishes supported quote assets from arbitrary ERC-20s. Creating a Config does not automatically grant admission to every quote token. Do not enable buy/sell by simply replacing ETH with a token address.

Also do not use the affected graduation setup documented by Ammora for chain 91342 / Registry `0x6d043014972b87406C4757a5f2d655A24e0b0aF9` / Config 6 / hash `0x6048908774397e0691bb0e19f72dabb790eb0d892d6081d3622b39e7f738e667`.

## Run locally
```bash
npm install
npm run dev
```

Use a browser wallet on GIWA Sepolia. Never enter a seed phrase or private key into this app.

## Next integration steps
1. Verify TAMM metadata (symbol/decimals) and transfer behavior on-chain.
2. Inspect the current GIWA Ammora deployment catalog, LaunchFactory, quote-token policy and SDK runtime pins.
3. Confirm the exact Config/curve supports TAMM as its quote token.
4. Integrate Ammora's connected-wallet planners/clients, ERC-20 allowance flow, fresh quote + simulation, and receipt reconciliation.
5. Enable creation and trading only after those checks pass.
