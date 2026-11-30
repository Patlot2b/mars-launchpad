"use client";

import { useEffect, useState } from "react";
import { createPublicClient, formatEther, http } from "viem";
import { giwaSepolia } from "../lib/chain";

declare global {
  interface Window { ethereum?: any }
}

const client = createPublicClient({ chain: giwaSepolia, transport: http() });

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
    try {
      const [raw, chainId] = await Promise.all([
        client.getBalance({ address }),
        window.ethereum?.request({ method: "eth_chainId" }),
      ]);
      setBalance(`${Number(formatEther(raw)).toLocaleString(undefined, { maximumFractionDigits: 5 })} ETH`);
      setNetwork(Number(chainId) === 91342 ? "GIWA Sepolia" : "Wrong network");
    } catch {
      setBalance("Unable to read ETH");
      setNotice("Could not read the ETH balance. Check the wallet network and GIWA Sepolia RPC.");
    }
  }

  async function connect() {
    if (!window.ethereum) {
      setNotice("Open this page in a browser with a wallet such as MetaMask.");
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
      await window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x164ce" }] });
      if (account) await refresh(account);
    } catch (e: any) {
      if (e?.code === 4902) {
        try {
          await window.ethereum.request({ method: "wallet_addEthereumChain", params: [{
            chainId: "0x164ce", chainName: "GIWA Sepolia",
            nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://sepolia-rpc.giwa.io"],
            blockExplorerUrls: ["https://sepolia-explorer.giwa.io"]
          }] });
          if (account) await refresh(account);
        } catch (addError: any) { setNotice(addError?.message || "Could not add GIWA Sepolia."); }
      } else setNotice(e?.message || "Could not switch network.");
    }
  }

  async function copyAddress() {
    if (!account) return;
    try {
      await navigator.clipboard.writeText(account);
      setNotice("Wallet address copied.");
    } catch { setNotice("Could not copy the wallet address in this browser."); }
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
  const correctNetwork = network === "GIWA Sepolia";

  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#"><span className="brand-mark">M</span><span>MARS<span className="brand-light">LAUNCHPAD</span></span></a>
        <div className="nav-right"><span className="network-pill"><i />{network}</span><button className="wallet-btn" onClick={account ? copyAddress : connect} disabled={busy}>{busy ? "Connecting..." : shortened}</button></div>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="eyebrow-line" /> AMMORA POWERED · GIWA SEPOLIA</div>
        <h1>Ideas become<br/><em>tokens.</em></h1>
        <p className="hero-copy">A launchpad for the next wave of community tokens. Create, discover and explore on GIWA Sepolia. ETH is the user-facing payment currency.</p>
        <div className="hero-actions"><button className="primary-btn" onClick={() => document.getElementById("create")?.scrollIntoView({ behavior: "smooth" })}>Create a token <span>↗</span></button><a className="text-link" href="#explore">Explore launches <span>↓</span></a></div>
        <div className="hero-orbit"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core">M</div><span className="orbit-tag">BUILD ON GIWA</span></div>
      </section>

      <section className="stats">
        <div><span className="stat-label">NETWORK</span><strong>GIWA <small>SEPOLIA · 91342</small></strong></div>
        <div><span className="stat-label">LAUNCH ENGINE</span><strong>AMMORA <small>SDK 0.3.9</small></strong></div>
        <div><span className="stat-label">PAYMENT CURRENCY</span><strong>ETH <small>NATIVE WALLET</small></strong></div>
        <div><span className="stat-label">YOUR ETH BALANCE</span><strong className="balance">{balance}</strong></div>
      </section>

      <section className="content-grid" id="create">
        <div className="section-heading"><div><div className="eyebrow">01 / CREATE</div><h2>Launch something<br/><em>worth talking about.</em></h2></div><span className="section-index">TOKEN FACTORY</span></div>
        <div className="create-panel">
          <div className="panel-top"><span>NEW TOKEN</span><span className="live-dot">TESTNET</span></div>
          <label>Token name<input value={tokenName} onChange={e => setTokenName(e.target.value)} placeholder="e.g. Mars Community" maxLength={32}/></label>
          <label>Token symbol<input value={tokenSymbol} onChange={e => setTokenSymbol(e.target.value.toUpperCase())} placeholder="e.g. MARS" maxLength={10}/></label>
          <label>Short description<textarea value={tokenDescription} onChange={e => setTokenDescription(e.target.value)} placeholder="What is your token about?" rows={3} maxLength={180}/></label>
          <div className="quote-row"><div><span className="stat-label">USER PAYMENT CURRENCY</span><strong>ETH</strong><small>Native GIWA Sepolia ETH</small></div><span className="quote-chip">AUTO-WETH</span></div>
          <button className="primary-btn full" disabled>Launch token <span>↗</span></button>
          <p className="pending-note">ETH is the wallet-facing currency. The planned flow is to preview and wrap only the required amount to WETH when the verified Config requires it, after a separate wallet confirmation. Auto-wrap is not implemented yet. Launch remains disabled until the active Factory, Config, quote asset and router are verified. No transaction is sent by this preview.</p>
          <div className="wallet-tools">
            <button className="secondary-btn" onClick={account ? () => refresh(account) : connect}>{account ? "Refresh ETH balance" : "Connect wallet"}</button>
            {account && <a className="secondary-link" href={`https://sepolia-explorer.giwa.io/address/${account}`} target="_blank" rel="noreferrer">View wallet ↗</a>}
          </div>
        </div>
      </section>

      <section className="explore" id="explore">
        <div className="section-heading"><div><div className="eyebrow">02 / DISCOVER</div><h2>Fresh from<br/><em>the launchpad.</em></h2></div><span className="section-index">ON-CHAIN FEED</span></div>
        <div className="empty-state"><div className="empty-symbol">✳</div><h3>Token explorer is being prepared.</h3><p>Verified launches, token addresses, launch progress and graduation status will appear here once the official Factory event source is confirmed.</p></div>
      </section>

      <section className="feature-strip">
        <div><span className="stat-label">COMING FEATURES</span><h3>More visibility.<br/><em>Safer launches.</em></h3></div>
        <ul><li>On-chain token explorer</li><li>Launch progress and graduation tracker</li><li>Transaction status and receipt links</li><li>Creator launch history</li></ul>
      </section>

      <footer><a className="brand" href="#"><span className="brand-mark">M</span><span>MARS<span className="brand-light">LAUNCHPAD</span></span></a><span>BUILT FOR GIWA SEPOLIA</span><a href="https://sepolia-explorer.giwa.io" target="_blank" rel="noreferrer">GIWA EXPLORER ↗</a></footer>
      {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")}>×</button></div>}
      {account && !correctNetwork && <div className="network-warning"><span>Switch wallet to GIWA Sepolia to continue.</span><button onClick={switchNetwork}>Switch network</button></div>}
    </main>
  );
}
