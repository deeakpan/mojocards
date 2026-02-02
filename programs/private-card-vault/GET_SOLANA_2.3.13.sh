#!/bin/bash
# Direct download script for Solana 2.3.13

cd /tmp

# Try downloading the release tarball directly
echo "Downloading Solana 2.3.13 from GitHub..."
wget https://github.com/anza-xyz/agave/releases/download/v2.3.13/solana-release-x86_64-unknown-linux-gnu.tar.bz2

# If wget fails, try curl
if [ ! -f "solana-release-x86_64-unknown-linux-gnu.tar.bz2" ]; then
    echo "wget failed, trying curl..."
    curl -L -o solana-release-x86_64-unknown-linux-gnu.tar.bz2 https://github.com/anza-xyz/agave/releases/download/v2.3.13/solana-release-x86_64-unknown-linux-gnu.tar.bz2
fi

# Extract
echo "Extracting..."
tar jxf solana-release-x86_64-unknown-linux-gnu.tar.bz2

# Install to standard location
echo "Installing..."
mkdir -p ~/.local/share/solana/install/releases/2.3.13
cp -r solana-release/* ~/.local/share/solana/install/releases/2.3.13/

# Create active release symlink
rm -f ~/.local/share/solana/install/active_release
ln -sf ~/.local/share/solana/install/releases/2.3.13 ~/.local/share/solana/install/active_release

# Add to PATH
export PATH=~/.local/share/solana/install/active_release/bin:$PATH
echo 'export PATH=~/.local/share/solana/install/active_release/bin:$PATH' >> ~/.bashrc

# Verify
echo "Verifying installation..."
solana --version

echo "Done! Solana 2.3.13 installed."
