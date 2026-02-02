use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("3fTUz9MJaKGHrnHe7RJuo3Wfex8Kss248gyqn93TBhCc");

// MagicBlock Program IDs
pub const PERMISSION_PROGRAM_ID: Pubkey = anchor_lang::solana_program::pubkey!("ACLseoPoyC3cBqoUtkbjZ4aDrkurZW86v19pXz2XQnp1");
pub const DELEGATION_PROGRAM_ID: Pubkey = anchor_lang::solana_program::pubkey!("DELeGGvXpWV2fqJUhqcF5ZSYMS4JTLjteaAMARRSaeSh");

#[program]
pub mod private_card_vault {
    use super::*;

    /// Initialize the vault PDA
    pub fn initialize_vault(ctx: Context<InitializeVault>) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        vault.authority = ctx.accounts.authority.key();
        vault.total_deposits = 0;
        vault.total_settlements = 0;
        vault.bump = ctx.bumps.vault;
        
        msg!("Vault initialized with authority: {}", vault.authority);
        Ok(())
    }

    /// Create a card wallet for a user (devnet only - simulates Cashwyre card address)
    pub fn create_card_wallet(ctx: Context<CreateCardWallet>, card_wallet_bump: u8) -> Result<()> {
        let card_wallet = &mut ctx.accounts.card_wallet;
        card_wallet.user = ctx.accounts.user.key();
        card_wallet.card_address = ctx.accounts.card_address.key();
        card_wallet.is_devnet = true; // On mainnet, this would be false and use Cashwyre address
        card_wallet.bump = card_wallet_bump;
        
        msg!("Card wallet created for user: {}", card_wallet.user);
        msg!("Card address: {}", card_wallet.card_address);
        Ok(())
    }

    /// Private deposit - executed inside MagicBlock PER (delegated state)
    /// This instruction is called via PER, so deposit amount and target address are hidden
    #[permission] // Enable permission hooks for MagicBlock
    pub fn private_deposit(
        ctx: Context<PrivateDeposit>,
        amount: u64,
        target_address: Pubkey,
    ) -> Result<()> {
        let vault = &mut ctx.accounts.vault;
        let deposit = &mut ctx.accounts.deposit;
        
        // Record the deposit (private state - not visible on explorer)
        deposit.user = ctx.accounts.user.key();
        deposit.amount = amount;
        deposit.target_address = target_address;
        deposit.timestamp = Clock::get()?.unix_timestamp;
        deposit.settled = false;
        deposit.bump = ctx.bumps.deposit;
        
        // Update vault totals
        vault.total_deposits += 1;
        
        msg!("Private deposit recorded: {} USDC to {}", amount, target_address);
        msg!("Deposit ID: {}", deposit.key());
        
        Ok(())
    }

    /// Public settlement - undelegates and transfers USDC to target address
    /// This is the public transaction that appears on Solana explorer
    pub fn settle_deposit(ctx: Context<SettleDeposit>) -> Result<()> {
        let deposit = &ctx.accounts.deposit;
        let vault = &mut ctx.accounts.vault;
        
        require!(!deposit.settled, VaultError::AlreadySettled);
        
        // Transfer USDC from vault to target address
        let cpi_accounts = Transfer {
            from: ctx.accounts.vault_token_account.to_account_info(),
            to: ctx.accounts.target_token_account.to_account_info(),
            authority: ctx.accounts.vault.to_account_info(),
        };
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(
            cpi_program,
            cpi_accounts,
            &[&[
                b"vault",
                &[ctx.bumps.vault],
            ]],
        );
        
        token::transfer(cpi_ctx, deposit.amount)?;
        
        // Mark deposit as settled
        let deposit_mut = &mut ctx.accounts.deposit;
        deposit_mut.settled = true;
        deposit_mut.settlement_timestamp = Clock::get()?.unix_timestamp;
        
        // Update vault totals
        vault.total_settlements += 1;
        
        msg!("Deposit settled: {} USDC transferred to {}", deposit.amount, deposit.target_address);
        
        Ok(())
    }
}

#[derive(Accounts)]
pub struct InitializeVault<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Vault::LEN,
        seeds = [b"vault"],
        bump
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct CreateCardWallet<'info> {
    #[account(
        init,
        payer = user,
        space = 8 + CardWallet::LEN,
        seeds = [b"card_wallet", user.key().as_ref()],
        bump
    )]
    pub card_wallet: Account<'info, CardWallet>,
    
    /// CHECK: The card funding address (devnet: generated wallet, mainnet: Cashwyre address)
    pub card_address: AccountInfo<'info>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

/// Private deposit context - executed inside MagicBlock PER
#[permission] // MagicBlock permission hook
#[derive(Accounts)]
pub struct PrivateDeposit<'info> {
    #[account(
        mut,
        seeds = [b"vault"],
        bump = vault.bump,
        perm // Permission hook - vault state is delegated
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(
        init,
        payer = user,
        space = 8 + Deposit::LEN,
        seeds = [b"deposit", vault.key().as_ref(), &vault.total_deposits.to_le_bytes()],
        bump
    )]
    pub deposit: Account<'info, Deposit>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    /// CHECK: MagicBlock Permission Program
    #[account(address = PERMISSION_PROGRAM_ID)]
    pub permission_program: UncheckedAccount<'info>,
    
    pub system_program: Program<'info, System>,
}

/// Unified delegate PDA context for MagicBlock
#[delegate] // Enable delegation hooks
#[derive(Accounts)]
pub struct DelegateVault<'info> {
    /// CHECK: The vault PDA to delegate
    #[account(mut, del)]
    pub vault: AccountInfo<'info>,
    
    pub payer: Signer<'info>,
    
    /// CHECK: Checked by the delegate program
    pub validator: Option<AccountInfo<'info>>,
}

#[derive(Accounts)]
pub struct SettleDeposit<'info> {
    #[account(
        mut,
        seeds = [b"vault"],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(
        mut,
        seeds = [b"deposit", vault.key().as_ref(), deposit_index.to_account_info().data.borrow().as_ref()],
        bump = deposit.bump,
        constraint = !deposit.settled @ VaultError::AlreadySettled
    )]
    pub deposit: Account<'info, Deposit>,
    
    /// CHECK: Deposit index for PDA derivation
    pub deposit_index: AccountInfo<'info>,
    
    #[account(mut)]
    pub vault_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub target_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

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

#[account]
pub struct CardWallet {
    pub user: Pubkey,
    pub card_address: Pubkey,
    pub is_devnet: bool,
    pub bump: u8,
}

impl CardWallet {
    pub const LEN: usize = 32 + 32 + 1 + 1; // user + card_address + is_devnet + bump
}

#[error_code]
pub enum VaultError {
    #[msg("Deposit has already been settled")]
    AlreadySettled,
    #[msg("Invalid deposit amount")]
    InvalidAmount,
    #[msg("Unauthorized")]
    Unauthorized,
}
