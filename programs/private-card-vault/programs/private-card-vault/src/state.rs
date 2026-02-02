use anchor_lang::prelude::*;

#[account]
pub struct Vault {
    pub authority: Pubkey,
    pub total_deposits: u64,
    pub total_settlements: u64,
    pub bump: u8,
}

impl Vault {
    pub const LEN: usize = 32 + 8 + 8 + 1; // authority + total_deposits + total_settlements + bump
}

#[account]
pub struct Deposit {
    pub user: Pubkey,
    pub amount: u64,
    pub target_address: Pubkey,
    pub timestamp: i64,
    pub settled: bool,
    pub settlement_timestamp: i64,
    pub bump: u8,
}

impl Deposit {
    pub const LEN: usize = 32 + 8 + 32 + 8 + 1 + 8 + 1; // user + amount + target_address + timestamp + settled + settlement_timestamp + bump
}

// Card wallet management is off-chain (Supabase + Google OAuth + Cashwyre API)
// No on-chain card wallet account needed