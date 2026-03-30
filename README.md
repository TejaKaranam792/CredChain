# CredChain: The Reputation Layer for Web3

> **CIBIL Score for Web3 Wallets.** Instantly analyze any Ethereum wallet's trust score. Powered by on-chain behavioral data — no login required.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?logo=next.js)](https://nextjs.org/)
[![Ethers.js](https://img.shields.io/badge/Ethers.js-v6-blue?logo=ethereum)](https://docs.ethers.org/v6/)
[![Hardhat](https://img.shields.io/badge/Hardhat-v2.22-yellow?logo=hardhat)](https://hardhat.org/)

---

## 🌟 Overview

**CredChain** (formerly TrustLayer) is a production-grade reputation and credit scoring platform for the Web3 ecosystem. It provides an instant, verifiable "Trust Score" for any Ethereum wallet address by analyzing historical on-chain behavior, smart contract interactions, and platform-specific activity.

Our mission is to bridge the "trust gap" in decentralized finance (DeFi) and professional networking by providing a transparent alternative to traditional credit scoring.

---

## ❤️ The Problem

In traditional finance, credit scores like FICO or CIBIL are the gatekeepers of trust. In Web3, we face "Thin-file" risk:
1. **Lack of Identity**: Wallets are pseudonymous, making it hard to assess reliability.
2. **Fragmented Data**: On-chain history is public but difficult to synthesize into a single trust metric.
3. **No Reputation Portability**: Good behavior on one protocol often doesn't translate to trust on another.

## 🚀 The CredChain Solution

CredChain aggregates and weights multiple data points to generate a deterministic **Trust Score (0–1000)**:

- **On-Chain History**: Transaction frequency, volume, and "age of wallet."
- **Contract Depth**: Unique interactions with verified smart contracts and DeFi protocols.
- **TrustRegistry.sol**: A dedicated smart contract that stores verifiable job completions and loan repayment behavior.
- **Risk Mitigation**: Automated detection of "rug" patterns, wash-trading, and bot-like behavior.

---

## ✨ Key Features

- **⚡ Instant Analysis**: Get a full report in under 3 seconds using optimized RPC and Etherscan indexing.
- **📊 Detailed Breakdown**: View exact point contributions for transactions, longevity, and DeFi participation.
- **🛡️ Risk Intelligence**: Sophisticated flags for suspicious activity to protect protocols and users.
- **🤖 AI-Powered Insights**: Context-aware recommendations on how to improve your wallet's reputation.
- **🧬 Identity Graph**: Visual mapping of connected social identities (ENS, GitHub, etc.) to strengthen trust.

---

## 🏗️ Architecture & Tech Stack

CredChain is built with a modern, high-performance stack designed for scalability and visual excellence.

- **Frontend**: [Next.js 14](https://nextjs.org/) (App Router), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
- **Styling**: Premium Aesthetics via Framer Motion (micro-animations) and Glassmorphism.
- **Blockchain Interface**: [Ethers.js v6](https://docs.ethers.org/v6/)
- **Smart Contracts**: [Solidity](https://soliditylang.org/)
- **Development Framework**: [Hardhat](https://hardhat.org/)
- **Data Indexing**: [Etherscan API](https://etherscan.io/apis) integration for deep historical analysis.

---

## 📦 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.x or higher)
- [npm](https://www.npmjs.com/)
- An Etherscan API Key (optional, for real-time data)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/CredChain.git
   cd CredChain
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env.local` file in the root directory:
   ```env
   ETHERSCAN_API_KEY=your_etherscan_api_key
   # Optional: RPC URL for specific network
   NEXT_PUBLIC_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📜 Smart Contract: TrustRegistry.sol

The core of CredChain's internal reputation system is the `TrustRegistry` contract. It serves as a verifiable ledger for platform-specific behavior:

- **recordJobCompletion**: Securely tracks freelancer performance and star ratings.
- **recordLoan**: Logs repayment history to build a verifiable DeFi credit profile.
- **getAverageRating / getRepaymentRate**: On-chain getters for protocol-level integrations.

The contract is designed with **Authorized Recorders** to ensure data integrity while allowing for a decentralized network of trust providers.

---

## 🗺️ Roadmap

- [ ] **Multi-Chain Support**: Expansion to Polygon, Arbitrum, and Base.
- [ ] **Gitcoin Passport Integration**: Syncing scores with decentralized identity providers.
- [ ] **Webhooks for DApps**: Real-time reputation alerts for integrated DeFi protocols.
- [ ] **DAO Governance**: Allowing the community to vote on scoring weights and risk parameters.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

**Built with pride by the CredChain Team.**
"Building the trust layer for the open internet."
