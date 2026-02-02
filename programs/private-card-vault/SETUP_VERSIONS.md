# Version Setup Guide

## Required Versions (from MagicBlock docs)
- **Solana**: 2.3.13
- **Rust**: 1.85.0
- **Anchor**: 0.32.1 ✅ (you have this)
- **Node**: 24.10.0

## Current Status
- Solana: 3.0.13 (need to downgrade to 2.3.13)
- Rust: 1.89.0 (need to downgrade to 1.85.0)
- Cargo: 1.84.0 (too old, needs update)
- Anchor: 0.32.1 ✅

## Setup Commands (run in WSL/Ubuntu)

### 1. Install Rust 1.85.0
```bash
rustup install 1.85.0
rustup default 1.85.0
rustup component add rustfmt clippy
```

### 2. Install Solana 2.3.13
```bash
# Uninstall current version first
sh -c "$(curl -sSfL https://release.anza.xyz/stable/uninstall)"

# Install specific version 2.3.13
sh -c "$(curl -sSfL https://release.anza.xyz/v2.3.13/install)"

# Verify
solana --version  # Should show 2.3.13
```

### 3. Verify Anchor
```bash
anchor --version  # Should show 0.32.1
```

### 4. Install Node 24.10.0 (if needed)
```bash
# Using nvm
nvm install 24.10.0
nvm use 24.10.0
```

### 5. Build the program
```bash
cd /mnt/c/Users/USER/mojocards/programs/private-card-vault
anchor build
```
