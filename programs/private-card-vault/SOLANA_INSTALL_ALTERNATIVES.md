# Solana Installation Alternatives (for curl error 35)

## Error 35: Connection reset by peer
This is a network/SSL issue, not a code problem. Try these alternatives:

## Option 1: Retry with verbose output (to see what's failing)
```bash
curl -v https://release.anza.xyz/v2.3.13/install
```

## Option 2: Try with different SSL settings
```bash
# Try with TLS 1.2 explicitly
curl --tlsv1.2 -sSfL https://release.anza.xyz/v2.3.13/install | sh

# Or try without SSL verification (less secure, but might work)
curl -k -sSfL https://release.anza.xyz/v2.3.13/install | sh
```

## Option 3: Download installer script manually
```bash
# Download the script first
wget https://release.anza.xyz/v2.3.13/install -O /tmp/solana_install.sh
chmod +x /tmp/solana_install.sh
/tmp/solana_install.sh
```

## Option 4: Use Solana Version Manager (if available)
```bash
# Install via cargo (if available)
cargo install solana-install
solana-install init 2.3.13
```

## Option 5: Try building with Solana 3.0.13 (might work)
Since you already have Solana 3.0.13, you could try building with it first:
```bash
cd /mnt/c/Users/USER/mojocards/programs/private-card-vault
anchor build
```

If it works, great! If not, we'll need to get 2.3.13 installed.

## Option 6: Check network/proxy settings
```bash
# Check if you're behind a proxy
echo $http_proxy
echo $https_proxy

# If behind proxy, set it:
export http_proxy=your_proxy
export https_proxy=your_proxy
```

## Option 7: Use GitHub releases directly
```bash
# Download from GitHub releases
wget https://github.com/anza-xyz/agave/releases/download/v2.3.13/solana-release-x86_64-unknown-linux-gnu.tar.bz2
tar jxf solana-release-x86_64-unknown-linux-gnu.tar.bz2
export PATH=$PWD/solana-release/bin:$PATH
```
