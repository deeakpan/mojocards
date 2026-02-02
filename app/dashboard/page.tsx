"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Connection, PublicKey } from "@solana/web3.js";
import { getAssociatedTokenAddress, getAccount } from "@solana/spl-token";
import { Wallet, CreditCard, ArrowUpRight, LogOut } from "lucide-react";

const SOLANA_RPC = "https://api.devnet.solana.com";
// Devnet USDC mint - if this doesn't work, we'll need to create a test mint
const USDC_MINT_DEVNET = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";

export default function Dashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [walletConnected, setWalletConnected] = useState(false);
  const [showTopup, setShowTopup] = useState(false);
  const [amount, setAmount] = useState("");
  const [userData, setUserData] = useState<any>(null);
  const [cardBalance, setCardBalance] = useState<string>("0.00");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (!session?.user?.email) {
        router.push("/");
        return;
      }

      try {
        const response = await fetch(`/api/get-user?email=${encodeURIComponent(session.user.email)}`);
        const { user } = await response.json();
        
        if (!user) {
          router.push("/onboarding");
          return;
        }

        setUserData(user);
        
        // Fetch USDC balance
        if (user.card_wallet_address) {
          await fetchUSDCBalance(user.card_wallet_address);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [session, router]);

  const fetchUSDCBalance = async (walletAddress: string) => {
    try {
      const connection = new Connection(SOLANA_RPC, "confirmed");
      const walletPubkey = new PublicKey(walletAddress);
      const usdcMint = new PublicKey(USDC_MINT_DEVNET);
      
      const ata = await getAssociatedTokenAddress(usdcMint, walletPubkey);
      
      try {
        const tokenAccount = await getAccount(connection, ata);
        const balance = Number(tokenAccount.amount) / 1e6; // USDC has 6 decimals
        setCardBalance(balance.toFixed(2));
      } catch (error) {
        // Token account doesn't exist, balance is 0
        setCardBalance("0.00");
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
      setCardBalance("0.00");
    }
  };

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-gray-900">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-900">Manage your private debit card</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>

        {userData?.card_wallet_address && (
          <div className="mb-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <p className="mb-2 text-sm font-medium text-gray-900">Funding Wallet Address</p>
            <p className="break-all font-mono text-sm text-gray-900">
              {userData.card_wallet_address}
            </p>
          </div>
        )}

        {!walletConnected ? (
          <div className="rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
            <div className="text-center">
              <Wallet className="mx-auto mb-4 h-12 w-12 text-gray-400" />
              <h2 className="mb-2 text-xl font-semibold text-gray-900">
                Connect Your Wallet
              </h2>
              <p className="mb-6 text-gray-900">
                Connect your Solana wallet to start funding your card
              </p>
              <button
                onClick={() => setWalletConnected(true)}
                className="rounded-lg bg-gray-900 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-gray-800"
              >
                Connect Wallet
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-6 w-6 text-gray-600" />
                  <h2 className="text-lg font-semibold text-gray-900">
                    Card Balance
                  </h2>
                </div>
              </div>
              <div className="mb-6">
                <p className="text-3xl font-bold text-gray-900">${cardBalance}</p>
                <p className="text-sm text-gray-900">USDC</p>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Top Up Card
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Amount (USDC)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base focus:border-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900"
                  />
                </div>
                <button
                  onClick={() => setShowTopup(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-gray-800"
                >
                  <ArrowUpRight className="h-5 w-5" />
                  Top Up
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
