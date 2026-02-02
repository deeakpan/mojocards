# Private Card Vault - Anchor Program

Solana program for private USDC debit card funding using MagicBlock Private Ephemeral Rollups (PER).

## Overview

This program enables private deposits where:
1. Users deposit USDC + target address via MagicBlock PER (private transaction)
2. Deposits are stored in delegated state accounts (not visible on explorer)
3. Vault settles deposits by making public transfers to target addresses
4. Depositor remains unlinkable to the final card funding address

## Instructions

### `initialize_vault`
Initializes the main vault PDA that will hold all deposits.

**Accounts:**
- `vault` - Vault PDA (seeds: `["vault"]`)
- `authority` - Vault authority (signer)
- `system_program` - Solana System Program

### `create_card_wallet`
Creates a card wallet mapping for a user. On devnet, this simulates Cashwyre card addresses.

**Accounts:**
- `card_wallet` - Card wallet PDA (seeds: `["card_wallet", user.key()]`)
- `card_address` - The card funding address (devnet: generated wallet, mainnet: Cashwyre address)
- `user` - User wallet (signer)
- `system_program` - Solana System Program

### `private_deposit`
**Executed inside MagicBlock PER** - Records a private deposit. Amount and target address are hidden.

**Accounts:**
- `vault` - Vault PDA (delegated via PER)
- `deposit` - Deposit PDA (seeds: `["deposit", vault.key(), deposit_index]`)
- `user` - User wallet (signer)
- `permission_program` - MagicBlock Permission Program
- `system_program` - Solana System Program

**Parameters:**
- `amount: u64` - Deposit amount in USDC (hidden in PER)
- `target_address: Pubkey` - Target card address (hidden in PER)

### `settle_deposit`
Public settlement that transfers USDC from vault to target address. This appears on Solana explorer.

**Accounts:**
- `vault` - Vault PDA
- `deposit` - Deposit account to settle
- `deposit_index` - Deposit index for PDA derivation
- `vault_token_account` - Vault's USDC token account
- `target_token_account` - Target address's USDC token account
- `token_program` - SPL Token Program

### `delegate_vault`
Delegates the vault to MagicBlock PER for private transactions.

**Accounts:**
- `vault` - Vault PDA to delegate
- `payer` - Payer (signer)
- `validator` - MagicBlock ER validator (optional)
- `delegation_program` - MagicBlock Delegation Program

## MagicBlock Integration

### Permission Hooks
The `private_deposit` instruction uses `#[permission]` attribute to enable MagicBlock permission hooks. This allows the vault state to be accessed privately within PER.

### Delegation Hooks
The `delegate_vault` instruction uses `#[delegate]` attribute to enable MagicBlock delegation hooks. This allows the vault to be delegated to PER validators.

### Validators (Devnet)
- **Asia**: `MAS1Dt9qreoRMQ14YQuhg8UTZMMzDdKhmkZMECCzk57`
- **EU**: `MEUGGrYPxKk17hCr7wpT6s8dtNokZj5U2L57vjYMS8e`
- **US**: `MUS3hc9TCw4cGC12vHNoYcCGzJG1txjgQLZWVoeNHNd`
- **TEE**: `FnE6VJT5QNZdedZPnCoLsARgBwoE6DeJNjBs2H1gySXA`

## Building

```bash
anchor build
```

## Deploying

```bash
anchor deploy --provider.cluster devnet
```

## Testing

```bash
anchor test --skip-local-validator
```

## Program ID

Current program ID: `9LZZ9Aa61Lc7uRBL2EqD7h6ja4iZW75zWV5YZncRLG9W`

Update in:
- `programs/private-card-vault/programs/private-card-vault/src/lib.rs`
- `Anchor.toml`
