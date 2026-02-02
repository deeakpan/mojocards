"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { 
  CreditCard, 
  Shield, 
  Zap, 
  Link2, 
  Lock, 
  Sparkles,
  Menu,
  X,
  FileText,
  HelpCircle
} from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkUser = async () => {
      if (status === "authenticated" && session?.user?.email) {
        setChecking(true);
        try {
          const response = await fetch(`/api/get-user?email=${encodeURIComponent(session.user.email)}`);
          const { user } = await response.json();
          
          if (user) {
            router.push("/dashboard");
          } else {
            router.push("/onboarding");
          }
        } catch (error) {
          router.push("/onboarding");
        } finally {
          setChecking(false);
        }
      }
    };

    checkUser();
  }, [session, status, router]);

  const handleGoogleAuth = async () => {
    await signIn("google", { callbackUrl: "/dashboard" });
  };

  if (status === "loading" || checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#1A1A1A] border-t-[#8B5CF6]"></div>
          <p className="text-sm font-medium text-gray-400">Initializing...</p>
        </div>
      </div>
    );
  }

  if (status === "authenticated") {
    return null;
  }

  return (
    <div className="min-h-screen overflow-hidden bg-black">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute left-[20%] top-[10%] h-[400px] w-[400px] rounded-full bg-[#8B5CF6] opacity-[0.03] blur-[80px] md:h-[600px] md:w-[600px]"></div>
        <div className="absolute right-[15%] top-[40%] h-[300px] w-[300px] rounded-full bg-[#6D28D9] opacity-[0.04] blur-[80px] md:h-[500px] md:w-[500px]"></div>
        <div className="absolute bottom-[20%] left-[40%] h-[250px] w-[250px] rounded-full bg-[#A78BFA] opacity-[0.02] blur-[80px] md:h-[400px] md:w-[400px]"></div>
      </div>

      {/* Header */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/5 bg-black/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8 md:py-6">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="relative h-8 w-8 md:h-9 md:w-9">
              <div className="absolute inset-0 rounded-lg bg-[#8B5CF6]/20 blur-md"></div>
              <div className="relative flex h-full w-full items-center justify-center rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10">
                <div className="h-3 w-3 md:h-4 md:w-4 rounded-sm bg-[#8B5CF6]"></div>
              </div>
            </div>
            <span className="font-inter text-lg md:text-xl font-bold tracking-tight text-white">MojoCards</span>
          </div>
          <nav className="hidden items-center gap-6 md:flex">
            <button className="text-xs md:text-sm font-medium text-gray-400 transition-colors hover:text-white">
              How it works
            </button>
            <button className="text-xs md:text-sm font-medium text-gray-400 transition-colors hover:text-white">
              Documentation
            </button>
          </nav>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-white/5 bg-black/90 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-4 px-4 py-4">
              <button className="text-left text-sm font-medium text-gray-400 transition-colors hover:text-white">
                How it works
              </button>
              <button className="text-left text-sm font-medium text-gray-400 transition-colors hover:text-white">
                Documentation
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative px-4 pt-32 pb-12 md:px-8 md:pt-40 md:pb-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-4">
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-sm text-gray-500 uppercase tracking-wider"
                >
                  Live on Solana Devnet
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="font-inter text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight text-white"
                >
                  Private crypto
                  <br />
                  <span className="bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] bg-clip-text text-transparent">
                    spending card
                  </span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="text-lg text-gray-400 max-w-2xl leading-relaxed"
                >
                  Zero-knowledge deposits. Untraceable transactions. Your USDC, completely private.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="pt-4"
              >
                <button
                  onClick={handleGoogleAuth}
                  className="inline-flex items-center gap-3 bg-white px-8 py-4 text-base font-semibold text-black transition-all hover:bg-gray-100"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </motion.div>
            </div>

            {/* Card Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="hidden lg:block"
            >
              <div className="relative aspect-[1.586/1] w-full bg-white/[0.02] border border-white/5 p-6">
                <div className="flex items-start justify-between mb-8">
                  <div className="h-8 w-12 bg-white/10"></div>
                  <div className="flex gap-1 opacity-30">
                    <div className="h-4 w-4 border border-white/20"></div>
                    <div className="h-4 w-4 border border-white/20"></div>
                    <div className="h-4 w-4 border border-white/20"></div>
                  </div>
                </div>
                <div className="mb-8">
                  <div className="flex gap-2 font-mono text-xl font-semibold tracking-wider text-white">
                    <span>••••</span>
                    <span>••••</span>
                    <span>••••</span>
                    <span className="text-[#8B5CF6]">7893</span>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Cardholder</p>
                    <p className="text-sm font-semibold text-white">MOJO USER</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Valid Thru</p>
                    <p className="text-sm font-semibold text-white">12/28</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <h2 className="font-inter text-3xl md:text-4xl font-bold text-white mb-2">
              How It Works
            </h2>
            <p className="text-gray-400 text-lg">
              Military-grade privacy with a consumer-friendly experience
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Invisible Deposits
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Using MagicBlock's Private Ephemeral Rollups, your deposit amounts never touch 
                the public blockchain. Not even validators can see how much you're funding. 
                The entire deposit process happens inside a Trusted Execution Environment (TEE) 
                powered by Intel TDX.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Link2 className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Unlinkable Transactions
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Your deposit wallet and card wallet are cryptographically separated. 
                Impossible to trace. The private deposit creates a record inside the PER 
                that only contains encrypted data. When settlement occurs, there's no 
                on-chain link back to your original deposit wallet.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Instant Funding
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Solana's speed meets absolute privacy. Fund your card in seconds, not hours. 
                The entire process from deposit to settlement can complete in under a minute, 
                thanks to Solana's high throughput and MagicBlock's efficient TEE processing.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Cashwyre Integration Section */}
      <section className="relative px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <h2 className="font-inter text-3xl md:text-4xl font-bold text-white mb-2">
              Cashwyre Integration
            </h2>
            <p className="text-gray-400 text-lg">
              Seamless integration with Cashwyre's API for production-ready debit card issuance
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Automatic Card Creation
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                When users register with Google OAuth, our backend automatically calls Cashwyre's card issuance API 
                to create a new debit card account. The API returns a unique card ID and funding wallet address 
                that is securely stored in Supabase.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Funding Wallet Management
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Each Cashwyre card has a dedicated Solana wallet address used for funding. This address is stored 
                off-chain in Supabase, linked to the user's email. When users initiate a deposit, this address 
                is automatically used as the target for private deposits.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Zap className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Devnet vs Mainnet
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                On devnet, we simulate Cashwyre's API by generating local Solana wallets for each user. 
                On mainnet, the actual Cashwyre API endpoint will be called to create real debit cards 
                with funding addresses that can receive USDC deposits.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-[#8B5CF6]/20 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-[#8B5CF6]" />
                </div>
                <h3 className="font-inter text-xl font-bold text-white">
                  Secure API Communication
                </h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                All communication with Cashwyre's API happens server-side with proper authentication. 
                API keys and sensitive credentials are stored securely in environment variables. 
                Users never interact directly with Cashwyre's endpoints.
              </p>
            </motion.div>
          </div>

          {/* Integration Flow */}
          <div className="mt-12 bg-white/[0.02] border border-white/5 p-8">
            <h3 className="font-inter text-2xl font-bold text-white mb-8">
              Integration Flow
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#8B5CF6]/20 flex items-center justify-center text-[#8B5CF6] font-bold">
                  1
                </div>
                <div>
                  <p className="text-lg font-semibold text-white mb-2">User Registration</p>
                  <p className="text-gray-400 leading-relaxed">User signs in with Google OAuth and completes onboarding. The system checks if a user already exists in Supabase based on their email address.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#8B5CF6]/20 flex items-center justify-center text-[#8B5CF6] font-bold">
                  2
                </div>
                <div>
                  <p className="text-lg font-semibold text-white mb-2">Card Creation</p>
                  <p className="text-gray-400 leading-relaxed">Backend calls Cashwyre API to create card and retrieve funding wallet address. On devnet, this is simulated by generating a local Solana wallet.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#8B5CF6]/20 flex items-center justify-center text-[#8B5CF6] font-bold">
                  3
                </div>
                <div>
                  <p className="text-lg font-semibold text-white mb-2">Data Storage</p>
                  <p className="text-gray-400 leading-relaxed">Card ID and funding address stored in Supabase, linked to user email. A Solana keypair is also generated and stored in the user's browser localStorage.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#8B5CF6]/20 flex items-center justify-center text-[#8B5CF6] font-bold">
                  4
                </div>
                <div>
                  <p className="text-lg font-semibold text-white mb-2">Private Deposit</p>
                  <p className="text-gray-400 leading-relaxed">User deposits USDC privately via MagicBlock PER to their funding address. The deposit amount and target address are encrypted inside the TEE.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-[#8B5CF6]/20 flex items-center justify-center text-[#8B5CF6] font-bold">
                  5
                </div>
                <div>
                  <p className="text-lg font-semibold text-white mb-2">Public Settlement</p>
                  <p className="text-gray-400 leading-relaxed">Vault contract publicly transfers USDC to Cashwyre funding wallet. The settlement transaction appears on Solana explorer, but cannot be linked to the original depositor.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative px-4 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12">
            <h2 className="font-inter text-3xl md:text-4xl font-bold text-white mb-2">
              MagicBlock PER Technology
            </h2>
            <p className="text-gray-400 text-lg">
              Understanding the technology that makes private deposits possible
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <h3 className="font-inter text-xl font-bold text-white mb-2">
                Trusted Execution Environment
              </h3>
              <p className="text-gray-400 leading-relaxed">
                MagicBlock's Private Ephemeral Rollups leverage Intel TDX to create isolated execution environments. 
                These TEEs ensure that even validators processing your transaction cannot see the contents.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <h3 className="font-inter text-xl font-bold text-white mb-2">
                Delegation System
              </h3>
              <p className="text-gray-400 leading-relaxed">
                The vault contract uses MagicBlock's delegation system to temporarily move its state 
                into the private rollup. When you make a deposit, the vault account is delegated to 
                a PER validator, allowing private state updates.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white/[0.02] border border-white/5 p-6 space-y-4"
            >
              <h3 className="font-inter text-xl font-bold text-white mb-2">
                Cryptographic Guarantees
              </h3>
              <p className="text-gray-400 leading-relaxed">
                The privacy guarantees are enforced by cryptography and hardware security. The TEE provides 
                attestation, proving that the code running inside is correct without revealing the data.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm text-gray-500 text-center">
            © 2026 MojoCards • Privacy-first crypto spending
          </p>
        </div>
      </footer>
    </div>
  );
}
