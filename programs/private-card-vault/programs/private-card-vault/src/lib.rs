pub mod constants;
pub mod error;
pub mod instructions;
pub mod state;

use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};
use ephemeral_rollups_sdk::anchor::{delegate, ephemeral};

pub use constants::*;
pub use state::*;
pub use error::*;

declare_id!("FCcYJdLRfcvKwFJkePRZTubAsq9iDcuLCUbDmZPPx138");

#[ephemeral]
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

    /// Private deposit - executed inside MagicBlock PER (delegated state)
    /// This instruction is called via PER, so deposit amount and target address are hidden
    pub fn private_deposit(
        ctx: Context<PrivateDeposit>,
        amount: u64,
        target_address: Pubkey,
    ) -> Result<()> {
        require!(amount > 0, VaultError::InvalidAmount);
        
        let vault = &mut ctx.accounts.vault;
        let deposit = &mut ctx.accounts.deposit;
        
        // Record the deposit (private state - not visible on explorer)
        deposit.user = ctx.accounts.user.key();
        deposit.amount = amount;
        deposit.target_address = target_address;
        deposit.timestamp = Clock::get()?.unix_timestamp;
        deposit.settled = false;
        deposit.settlement_timestamp = 0;
        deposit.bump = ctx.bumps.deposit;
        
        // Update vault totals
        vault.total_deposits += 1;
        
        msg!("Private deposit recorded: {} USDC to {}", amount, target_address);
        msg!("Deposit ID: {}", deposit.key());
        
        Ok(())
    }

    /// Public settlement - undelegates and transfers USDC to target address
    /// This is the public transaction that appears on Solana explorer
    pub fn settle_deposit(ctx: Context<SettleDeposit>, _deposit_index: u64) -> Result<()> {
        require!(!ctx.accounts.deposit.settled, VaultError::AlreadySettled);
        
        // Verify target address matches
        require!(
            ctx.accounts.target_token_account.owner == ctx.accounts.deposit.target_address,
            VaultError::InvalidTargetAddress
        );
        
        // Get values before borrowing
        let amount = ctx.accounts.deposit.amount;
        let target_address = ctx.accounts.deposit.target_address;
        let vault_bump = ctx.accounts.vault.bump;
        
        // Transfer USDC from vault to target address
        let cpi_accounts = Transfer {
            from: ctx.accounts.vault_token_account.to_account_info(),
            to: ctx.accounts.target_token_account.to_account_info(),
            authority: ctx.accounts.vault.to_account_info(),
        };
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let seeds = &[
            VAULT_SEED,
            &[vault_bump],
        ];
        let signer = &[&seeds[..]];
        
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        
        token::transfer(cpi_ctx, amount)?;
        
        // Mark deposit as settled
        let deposit = &mut ctx.accounts.deposit;
        deposit.settled = true;
        deposit.settlement_timestamp = Clock::get()?.unix_timestamp;
        
        // Update vault totals
        let vault = &mut ctx.accounts.vault;
        vault.total_settlements += 1;
        
        msg!("Deposit settled: {} USDC transferred to {}", amount, target_address);
        
        Ok(())
    }

    /// Delegate the vault to MagicBlock PER
    pub fn delegate_vault(ctx: Context<DelegateVault>) -> Result<()> {
        use ephemeral_rollups_sdk::cpi::DelegateConfig;
        ctx.accounts.delegate_vault(
            &ctx.accounts.payer,
            &[VAULT_SEED],
            DelegateConfig {
                validator: ctx.remaining_accounts.first().map(|acc| acc.key()),
                ..Default::default()
            },
        )?;
        Ok(())
    }
}

/// Add delegate function to the context
#[delegate]
#[derive(Accounts)]
pub struct DelegateVault<'info> {
    pub payer: Signer<'info>,
    /// CHECK: The vault PDA to delegate
    #[account(mut, del)]
    pub vault: AccountInfo<'info>,
}

#[derive(Accounts)]
pub struct InitializeVault<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Vault::LEN,
        seeds = [VAULT_SEED],
        bump
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(amount: u64, target_address: Pubkey)]
pub struct PrivateDeposit<'info> {
    #[account(
        mut,
        seeds = [VAULT_SEED],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(
        init,
        payer = user,
        space = 8 + Deposit::LEN,
        seeds = [DEPOSIT_SEED, vault.key().as_ref(), &vault.total_deposits.to_le_bytes()],
        bump
    )]
    pub deposit: Account<'info, Deposit>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(deposit_index: u64)]
pub struct SettleDeposit<'info> {
    #[account(
        mut,
        seeds = [VAULT_SEED],
        bump = vault.bump
    )]
    pub vault: Account<'info, Vault>,
    
    #[account(
        mut,
        seeds = [DEPOSIT_SEED, vault.key().as_ref(), &deposit_index.to_le_bytes()],
        bump = deposit.bump,
        constraint = !deposit.settled @ VaultError::AlreadySettled
    )]
    pub deposit: Account<'info, Deposit>,
    
    #[account(mut)]
    pub vault_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub target_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}
