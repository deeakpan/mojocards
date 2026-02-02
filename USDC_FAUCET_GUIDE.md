# Getting USDC on Solana Devnet

## Option 1: Create Your Own Test USDC Mint (Recommended)

This is the easiest way for development. Create your own test USDC token:

```bash
# 1. Create a new token with 6 decimals (like real USDC)
spl-token create-token --decimals 6

# This will output a mint address like: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU

# 2. Create a token account for your wallet
spl-token create-account <MINT_ADDRESS>

# 3. Mint USDC to your account (e.g., 1000 USDC = 1000000000 because of 6 decimals)
spl-token mint <MINT_ADDRESS> 1000000000

# 4. Check your balance
spl-token balance <MINT_ADDRESS>
```

**Example:**
```bash
# Create token
spl-token create-token --decimals 6
# Output: Creating token 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU

# Create account
spl-token create-account 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU

# Mint 1000 USDC (1000 * 10^6 = 1000000000)
spl-token mint 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU 1000000000

# Check balance
spl-token balance 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
```

## Option 2: Use Circle's Testnet Faucet

Circle provides testnet USDC faucets:

1. **Public Faucet** - Available for general use
2. **Developer Console Faucet** - Requires Circle developer account

**Steps:**
1. Visit [Circle Developer Console](https://developers.circle.com/w3s/developer-console-faucet)
2. Create a Circle developer account (if needed)
3. Get a Wallet ID from the Developer Console
4. Fund your wallet through the console interface

## Option 3: Use Existing Devnet USDC Mint

Some devnet USDC mints exist, but they may not have a public faucet. You can check:
- Solana token registry
- Community-maintained faucets

**Note:** For your MojoCards project, Option 1 (creating your own mint) is recommended because:
- You have full control
- No rate limits
- Easy to mint more when needed
- Works perfectly with your vault contract

## Integration with Your Project

Once you have a USDC mint address, update your project:

1. **Store the mint address in environment variables:**
```env
NEXT_PUBLIC_USDC_MINT_ADDRESS=7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
```

2. **Use in your frontend:**
```typescript
import { getAssociatedTokenAddress } from '@solana/spl-token';

const USDC_MINT = new PublicKey(process.env.NEXT_PUBLIC_USDC_MINT_ADDRESS!);
const userTokenAccount = await getAssociatedTokenAddress(
  USDC_MINT,
  userWallet.publicKey
);
```

3. **Update your vault initialization** to use this mint address.

## Quick Setup Script

Create a script to automate the setup:

```bash
#!/bin/bash
# setup-usdc.sh

echo "Creating USDC token..."
MINT=$(spl-token create-token --decimals 6 | grep -oP 'Creating token \K[^\s]+')
echo "Mint address: $MINT"

echo "Creating token account..."
spl-token create-account $MINT

echo "Minting 1000 USDC..."
spl-token mint $MINT 1000000000

echo "USDC setup complete!"
echo "Mint address: $MINT"
echo "Add this to your .env: NEXT_PUBLIC_USDC_MINT_ADDRESS=$MINT"
```

Save this as `setup-usdc.sh`, make it executable (`chmod +x setup-usdc.sh`), and run it.
