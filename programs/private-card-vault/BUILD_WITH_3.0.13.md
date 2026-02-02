# Building with Solana 3.0.13

Since downloading 2.3.13 is failing, let's try building with Solana 3.0.13 first.

## Try Building Now

```bash
cd /mnt/c/Users/USER/mojocards/programs/private-card-vault
anchor build
```

If it works, great! If there are compatibility issues, we'll see them in the build errors.

## If Build Fails Due to Solana Version

### Option 1: Manual Download from GitHub
```bash
# Try downloading the tarball directly
cd /tmp
wget https://github.com/anza-xyz/agave/releases/download/v2.3.13/solana-release-x86_64-unknown-linux-gnu.tar.bz2

# If wget fails, try with curl
curl -L -o solana-release-x86_64-unknown-linux-gnu.tar.bz2 https://github.com/anza-xyz/agave/releases/download/v2.3.13/solana-release-x86_64-unknown-linux-gnu.tar.bz2

# Extract and install
tar jxf solana-release-x86_64-unknown-linux-gnu.tar.bz2
export PATH=$PWD/solana-release/bin:$PATH
solana --version  # Should show 2.3.13
```

### Option 2: Use a VPN or Different Network
The connection reset might be due to network restrictions. Try:
- Using a VPN
- Using mobile hotspot
- Trying from a different network

### Option 3: Check if MagicBlock Actually Requires 2.3.13
The docs might be outdated. Try building with 3.0.13 first - if it works, you're good!
