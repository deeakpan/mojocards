# USDC Faucet Contract Setup

## Overview
The USDC faucet contract allows users to mint 30 USDC tokens once every 8 hours.

## Features
- ✅ Max 30 USDC per mint
- ✅ 8-hour cooldown between mints
- ✅ Tracks user minting history
- ✅ Prevents abuse with rate limiting

## Setup Instructions

### 1. Create USDC Mint

First, create a USDC token mint (6 decimals):

```bash
spl-token create-token --decimals 6
# Save the mint address (e.g., 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU)
```

### 2. Set Mint Authority to Faucet PDA

The faucet needs to be the mint authority to mint tokens:

```bash
# Get the faucet PDA address
anchor keys list

# Set the faucet PDA as mint authority
spl-token authorize <MINT_ADDRESS> mint <FAUCET_PDA_ADDRESS>
```

### 3. Build and Deploy

```bash
cd programs/private-card-vault
anchor build
anchor deploy --provider.cluster devnet
```

### 4. Initialize Faucet

After deployment, initialize the faucet with your USDC mint:

```typescript
import { Program } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

const faucetProgram = // your program instance
const usdcMint = new PublicKey("YOUR_USDC_MINT_ADDRESS");

await faucetProgram.methods
  .initialize()
  .accounts({
    faucet: faucetPDA,
    usdcMint: usdcMint,
    authority: wallet.publicKey,
    systemProgram: SystemProgram.programId,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .rpc();
```

### 5. Users Can Mint USDC

Users can call `mint_usdc` to get 30 USDC:

```typescript
// User must have a token account for USDC
const userTokenAccount = await getAssociatedTokenAddress(
  usdcMint,
  userWallet.publicKey
);

await faucetProgram.methods
  .mintUsdc()
  .accounts({
    faucet: faucetPDA,
    userRecord: userRecordPDA,
    usdcMint: usdcMint,
    userTokenAccount: userTokenAccount,
    user: userWallet.publicKey,
    systemProgram: SystemProgram.programId,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .rpc();
```

## Program ID

Update the program ID in `programs/private-card-vault/programs/usdc-faucet/src/lib.rs`:

```rust
declare_id!("YOUR_PROGRAM_ID");
```

Then run:
```bash
anchor keys sync
```

## Rate Limiting

- **Max per mint**: 30 USDC (30,000,000 with 6 decimals)
- **Cooldown**: 8 hours (28,800 seconds)
- **Tracking**: Each user has a `UserRecord` that tracks:
  - Last mint timestamp
  - Total minted amount

## Error Codes

- `CooldownNotExpired`: User tried to mint before 8 hours passed
- `InvalidMint`: Wrong USDC mint address provided
- `InvalidTokenAccount`: User's token account doesn't match
