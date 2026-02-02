# Private Crypto Debit Card Platform - Development Guide

## Project Overview

Build a **private USDC debit card funding platform** on Solana devnet using MagicBlock's Private Ephemeral Rollups (PER) to enable:
- **Private deposits**: Deposit amounts and target addresses hidden from public blockchain view
- **Unlinkable transactions**: Depositor cannot be linked to the final card funding address
- **Seamless UX**: Dashboard that feels like a fully integrated debit card API

## Architecture

### Flow Diagram

```
1. User connects wallet → Generate/retrieve card wallet (devnet) or use Cashwyre address (mainnet)
2. User deposits USDC + provides target address → PRIVATE transaction via MagicBlock PER
   ├─ Amount: Hidden
   ├─ Target address: Hidden
   └─ Depositor: Hidden
3. Vault contract receives private deposit → Stores in delegated state account
4. Vault undelegates → Makes PUBLIC transfer to target address
5. Dashboard displays card balance → Shows balance of target wallet
```

### Key Components

1. **Anchor Program (Solana Smart Contract)**
   - Vault PDA for receiving deposits
   - Private deposit instruction (delegated via PER)
   - Public settlement instruction (undelegates and transfers)
   - Card wallet management (devnet: generate, mainnet: use Cashwyre)

2. **MagicBlock PER Integration**
   - Permission hooks for access control
   - Delegation hooks for private state management
   - TEE authorization for client-side transactions

3. **Next.js Frontend**
   - Wallet connection (Phantom/Solflare)
   - Deposit interface with amount + target address input
   - Dashboard showing card balance
   - Transaction status tracking

## Technology Stack

### Required Software

| Software | Version | Installation |
|----------|---------|--------------|
| **Solana CLI** | 2.3.13+ | [Install Solana](https://docs.anza.xyz/cli/install) |
| **Rust** | 1.85.0+ | [Install Rust](https://www.rust-lang.org/tools/install) |
| **Anchor** | 0.32.1+ | [Install Anchor](https://www.anchor-lang.com/docs/installation) |
| **Node.js** | 24.10.0+ | [Install Node](https://nodejs.org/en/download/current) |

### Dependencies

**Frontend (Next.js)**
- `@solana/web3.js` - Solana blockchain interaction
- `@solana/wallet-adapter-react` - Wallet connection
- `@solana/wallet-adapter-react-ui` - Wallet UI components
- `@magicblock-labs/ephemeral-rollups-sdk` - MagicBlock PER SDK (>=0.8.0)
- `@solana/spl-token` - SPL token (USDC) operations

**Anchor Program**
- `anchor-lang` - Anchor framework
- `anchor-spl` - SPL token integration
- MagicBlock Permission Program: `ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1`
- MagicBlock Delegation Program: `DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh`

## MagicBlock PER Validators (Devnet)

Use these validators for development:

| Region | Endpoint | Validator Address |
|--------|----------|-------------------|
| **Asia** | devnet-as.magicblock.app | `MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57` |
| **EU** | devnet-eu.magicblock.app | `MEUGGrYPxKk17hCr7wpT6s8dtNokZj5U2L57vjYMS8e` |
| **US** | devnet-us.magicblock.app | `MUS3hc9TCw4cGC12vHNoYcCGzJG1txjgQLZWVoeNHNd` |
| **TEE** | tee.magicblock.app | `FnE6VJT5QNZdedZPnCoLsARgBwoE6DeJNjBs2H1gySXA` |
| **Local** | localhost | `mAGicPQYBMvcYveUZA5F5UNNwyHvfYh5xkLS2Fr1mev` |

## Implementation Steps

### Phase 1: Anchor Program Setup

#### 1.1 Initialize Anchor Project

```bash
# Create anchor program directory
mkdir programs
cd programs
anchor init private-card-vault --template
cd private-card-vault
```

#### 1.2 Program Structure

**Key Instructions:**
- `initialize_vault` - Initialize vault PDA
- `create_card_wallet` - Generate card wallet for user (devnet only)
- `private_deposit` - Private deposit via PER (delegated)
- `settle_deposit` - Public settlement (undelegates and transfers)

**Key Accounts:**
- `Vault` - Main vault PDA storing deposits
- `CardWallet` - User's card funding wallet (devnet: generated, mainnet: Cashwyre)
- `Deposit` - Individual deposit record (private state)

#### 1.3 Add MagicBlock Hooks

**Permission Hooks:**
```rust
use anchor_lang::prelude::*;

#[permission] // Enable permission hooks
#[derive(Accounts)]
pub struct PrivateDepositContext<'info> {
    #[account(mut, perm)]
    pub vault: AccountInfo<'info>,
    // ... other accounts
}
```

**Delegation Hooks:**
```rust
#[delegate] // Enable delegation
#[derive(Accounts)]
pub struct DelegateVault<'info> {
    #[account(mut, del)]
    pub vault: AccountInfo<'info>,
    pub payer: Signer<'info>,
    /// CHECK: Checked by the delegate program
    pub validator: Option<AccountInfo<'info>>,
}
```

### Phase 2: Frontend Integration

#### 2.1 Install Dependencies

```bash
npm install @solana/web3.js @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @magicblock-labs/ephemeral-rollups-sdk @solana/spl-token
```

#### 2.2 MagicBlock PER Authorization

```typescript
import {
  verifyTeeRpcIntegrity,
  getAuthToken,
} from "@magicblock-labs/ephemeral-rollups-sdk";

// Verify TEE RPC integrity
const EPHEMERAL_RPC_URL = "https://tee.magicblock.app";
const isVerified = await verifyTeeRpcIntegrity(EPHEMERAL_RPC_URL);

// Get authorization token
const token = await getAuthToken(
  EPHEMERAL_RPC_URL,
  wallet.publicKey,
  (message: Uint8Array) =>
    Promise.resolve(nacl.sign.detached(message, wallet.secretKey))
);
```

#### 2.3 Connect to PER RPC

```typescript
const PER_RPC_URL = `https://tee.magicblock.app?token=${token}`;
const connection = new Connection(PER_RPC_URL, "confirmed");
```

### Phase 3: USDC Token Setup

#### 3.1 Devnet USDC

**Option A: Use existing devnet USDC**
- Mint address: Check Solana devnet token registry

**Option B: Deploy test USDC mint**
```bash
# Create test USDC mint for development
spl-token create-token --decimals 6
spl-token create-account <MINT_ADDRESS>
spl-token mint <MINT_ADDRESS> <AMOUNT> <ACCOUNT_ADDRESS>
```

### Phase 4: Card Wallet Generation (Devnet)

For devnet, generate individual wallets per user:

```typescript
import { Keypair } from "@solana/web3.js";

// Generate card wallet for user
const cardWallet = Keypair.generate();

// Store mapping: userWallet -> cardWallet
// In production, this would be Cashwyre card funding address
```

### Phase 5: Dashboard UI

**Components:**
1. **Wallet Connection** - Connect Phantom/Solflare
2. **Card Wallet Display** - Show generated card wallet address (devnet)
3. **Deposit Form** - Amount input + target address input
4. **Card Balance** - Display USDC balance of card wallet
5. **Transaction History** - Show settlement transactions (public ones)

**UI Requirements:**
- Modern, clean design
- Feels like integrated debit card API
- Real-time balance updates
- Transaction status indicators

## Security Considerations

1. **Access Control**: Use MagicBlock Permission Program for fine-grained access
2. **State Delegation**: Properly delegate/undelegate vault state accounts
3. **Token Transfers**: Verify USDC transfers in settlement
4. **Wallet Management**: Securely store card wallet mappings (devnet)
5. **TEE Verification**: Always verify TEE RPC integrity before transactions

## Testing Strategy

1. **Unit Tests**: Test Anchor program instructions
2. **Integration Tests**: Test PER flow end-to-end
3. **Frontend Tests**: Test wallet connection and deposit flow
4. **Privacy Tests**: Verify transactions are not visible on explorer

## Deployment Checklist

### Devnet
- [ ] Deploy Anchor program to devnet
- [ ] Configure PER validator endpoint
- [ ] Set up devnet USDC mint
- [ ] Test private deposit flow
- [ ] Test public settlement
- [ ] Deploy frontend

### Mainnet (Future)
- [ ] Deploy program to mainnet
- [ ] Integrate Cashwyre API for card addresses
- [ ] Use mainnet USDC mint
- [ ] Security audit
- [ ] Production deployment

## Resources

- [MagicBlock PER Quickstart](https://docs.magicblock.gg/pages/private-ephemeral-rollups-pers/how-to-guide/quickstart)
- [MagicBlock Access Control](https://docs.magicblock.gg/pages/private-ephemeral-rollups-pers/how-to-guide/access-control)
- [MagicBlock SDK](https://github.com/magicblock-labs/ephemeral-rollups-sdk)
- [Anchor Rock-Paper-Scissor Example](https://github.com/magicblock-labs/magicblock-engine-examples/tree/main/anchor-rock-paper-scissor)
- [Solana Web3.js Docs](https://solana-labs.github.io/solana-web3.js/)

## Next Steps

1. Set up Anchor program structure
2. Implement vault and deposit logic
3. Add MagicBlock PER hooks
4. Build frontend deposit interface
5. Implement card wallet generation (devnet)
6. Create dashboard UI
7. Test end-to-end flow
