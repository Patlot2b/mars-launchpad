"use client";

import { useEffect, useState } from "react";
import { createPublicClient, custom, formatUnits, http, parseAbi } from "viem";
import { giwaSepolia } from "../lib/chain";

declare global {
  interface Window { ethereum?: any }
}

const TAMM = "0x10B3Cc2fc981277Ada576891CF649D0ABA768B06" as const;
const erc20 = parseAbi([
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
]);

export default function Home() {
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [balance, setBalance] = useState("--");
  const [network, setNetwork] = useState("Not connected");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [tokenName, setTokenName] = useState("");
  const [tokenSymbol, setTokenSymbol] = useState("");
  const [tokenDescription, setTokenDescription] = useState("");

  async function refresh(address: `0x${string}`) {
    if (!window.ethereum) return;
    const client = createPublicClient({ chain: giwaSepolia, transport: http() });
    try {
      const [raw, decimals, symbol, chainId] = await Promise.all([
        client.readContract({ address: TAMM, abi: erc20, functionName: "balanceOf", args: [address] }),
        client.readContract({ address: TAMM, abi: erc20, functionName: "decimals" }),
        client.readContract({ address: TAMM, abi: erc20, functionName: "symbol" }),
        window.ethereum.request({ method: "eth_chainId" }),
      ]);
      setBalance(`${Number(formatUnits(raw, decimals)).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${symbol}`);
      setNetwork(Number(chainId) === 91342 ? "GIWA Sepolia" : "Wrong network");
    } catch {
      setBalance("Unable to read TAMM");
      setNotice("Could not read the TAMM token on this network. Check the wallet network and RPC.");
    }
  }

  async function connect() {
    if (!window.ethereum) {
      setNotice("Install or open a browser wallet such as MetaMask.");
      return;
    }
    setBusy(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0] as `0x${string}`;
      setAccount(address);
      await refresh(address);
    } catch (e: any) {
      setNotice(e?.shortMessage || e?.message || "Wallet connection was cancelled.");
    } finally { setBusy(false); }
  }

  async function switchNetwork() {
    if (!window.ethereum) return;
    try {
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x1655e" }] });
      if (account) await refresh(account);
    } catch (e: any) {
      if (e?.code === 4902) {
        await window.ethereum.request({ method: "wallet_addEthereumChain", params: [{
          chainId: "0x1655e", chainName: "GIWA Sepolia",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: ["https://sepolia-rpc.giwa.io"],
          blockExplorerUrls: ["https://sepolia-explorer.giwa.io"]
        }] });
      } else setNotice(e?.message || "Could not switch network.");
    }
  }

  useEffect(() => {
    if (!window.ethereum) return;
    const onAccounts = (accounts: string[]) => {
      if (accounts[0]) { setAccount(accounts[0] as `0x${string}`); refresh(accounts[0] as `0x${string}`); }
      else { setAccount(null); setBalance("--"); setNetwork("Not connected"); }
    };
    const onChain = () => { if (account) refresh(account); };
    window.ethereum.on?.("accountsChanged", onAccounts);
    window.ethereum.on?.("chainChanged", onChain);
    return () => {
      window.ethereum?.removeListener?.("accountsChanged", onAccounts);
      window.ethereum?.removeListener?.("chainChanged", onChain);
    };
  }, [account]);

  const shortened = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect wallet";

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#"><span className="brand-mark">M</span><span>MARS<span className="brand-light">LAUNCHPAD</span></span></a>
        <div className="nav-right"><span className="network-pill"><i />{network}</span><button className="wallet-btn" onClick={connect} disabled={busy}>{busy ? "Connecting..." : shortened}</button></div>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line" /> AMMORA POWERED · GIWA SEPOLIA</div>
        <h1>Ideas become<br/><em>tokens.</em></h1>
        <p className="hero-copy">A launchpad for the next wave of community tokens. Create, discover and trade on GIWA Sepolia.</p>
        <div className="hero-actions"><button className="primary-btn" onClick={() => document.getElementById("create")?.scrollIntoView({ behavior: "smooth" })}>Create a token <span>↗</span></button><a className="text-link" href="#explore">Explore launches <span>↓</span></a></div>
        <div className="hero-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core">M</div><span className="orbit-tag">BUILD ON GIWA</span></div>
      </section>

      <section className="stats">
        <div><span className="stat-label">NETWORK</span><strong>GIWA <small>SEPOLIA</small></strong></div>
        <div><span className="stat-label">LAUNCH ENGINE</span><strong>AMMORA <small>SDK 0.3.9</small></strong></div>
        <div><span className="stat-label">QUOTE ASSET</span><strong>TAMM <small>ERC-20</small></strong></div>
        <div><span className="stat-label">YOUR TAMM BALANCE</span><strong className="balance">{balance}</strong></div>
      </section>

      <section className="content-grid" id="create">
        <div className="section-heading"><div><div className="eyebrow">01 / CREATE</div><h2>Launch something<br/><em>worth talking about.</em></h2></div><span className="section-index">TOKEN FACTORY</span></div>
        <div className="create-panel">
          <div className="panel-top"><span>NEW TOKEN</span><span className="live-dot">TESTNET</span></div>
          <label>Token name<input value={tokenName} onChange={e => setTokenName(e.target.value)} placeholder="e.g. Mars Community" maxLength={32}/></label>
          <label>Token symbol<input value={tokenSymbol} onChange={e => setTokenSymbol(e.target.value.toUpperCase())} placeholder="e.g. MARS" maxLength={10}/></label>
          <label>Short description<textarea value={tokenDescription} onChange={e => setTokenDescription(e.target.value)} placeholder="What is your token about?" rows={3} maxLength={180}/></label>
          <div className="quote-row"><div><span className="stat-label">BUY / SELL CURRENCY</span><strong>TAMM</strong><small>{TAMM.slice(0, 8)}...{TAMM.slice(-6)}</small></div><span className="quote-chip">ERC-20 QUOTE</span></div>
          <button className="primary-btn full" disabled>Launch token <span>↗</span></button>
          <p className="pending-note">Launch is temporarily locked while TAMM quote-token compatibility is verified against the active Ammora Factory policy. No transaction will be sent yet.</p>
        </div>
      </section>

      <section className="explore" id="explore">
        <div className="section-heading"><div><div className="eyebrow">02 / DISCOVER</div><h2>Fresh from<br/><em>the launchpad.</em></h2></div><span className="section-index">ON-CHAIN FEED</span></div>
        <div className="empty-state"><div className="empty-symbol">✳</div><h3>First launch is yours to make.</h3><p>New tokens will appear here after the factory integration is enabled and launches are confirmed on-chain.</p></div>
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark">M</span><span>MARS<span className="brand-light">LAUNCHPAD</span></span></a><span>BUILT FOR GIWA SEPOLIA</span><a href="https://sepolia-explorer.giwa.io" target="_blank" rel="noreferrer">GIWA EXPLORER ↗</a></footer>
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}
      {account && network === "Wrong network" && <div className="network-warning"><span>Switch wallet to GIWA Sepolia to continue.</span><button onClick={switchNetwork}>Switch network</button></div>}
    </main>
  );
}