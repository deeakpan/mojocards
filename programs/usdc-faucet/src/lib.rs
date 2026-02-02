use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, MintTo, Token, TokenAccount};

declare_id!("Faucet1111111111111111111111111111111111111");

#[program]
pub mod usdc_faucet {
    use super::*;

    /// Initialize the faucet and create USDC mint
    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        let faucet = &mut ctx.accounts.faucet;
        faucet.authority = ctx.accounts.authority.key();
        faucet.usdc_mint = ctx.accounts.usdc_mint.key();
        faucet.bump = ctx.bumps.faucet;
        
        msg!("Faucet initialized with USDC mint: {}", faucet.usdc_mint);
        Ok(())
    }

    /// Mint USDC tokens to user (max 30 USDC per 8 hours)
    pub fn mint_usdc(ctx: Context<MintUsdc>) -> Result<()> {
        let faucet = &ctx.accounts.faucet;
        let user_record = &mut ctx.accounts.user_record;
        let clock = Clock::get()?;
        
        // Check if user has minted before
        if user_record.last_mint_timestamp > 0 {
            let time_since_last_mint = clock.unix_timestamp - user_record.last_mint_timestamp;
            let eight_hours = 8 * 60 * 60; // 8 hours in seconds
            
            require!(
                time_since_last_mint >= eight_hours,
                FaucetError::CooldownNotExpired
            );
        }
        
        // Amount: 30 USDC = 30 * 10^6 (6 decimals)
        let mint_amount = 30_000_000u64;
        
        // Mint tokens to user's token account
        let seeds = &[
            b"faucet",
            &[faucet.bump],
        ];
        let signer = &[&seeds[..]];
        
        let cpi_accounts = MintTo {
            mint: ctx.accounts.usdc_mint.to_account_info(),
            to: ctx.accounts.user_token_account.to_account_info(),
            authority: faucet.to_account_info(),
        };
        
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        
        token::mint_to(cpi_ctx, mint_amount)?;
        
        // Update user record
        user_record.user = ctx.accounts.user.key();
        user_record.last_mint_timestamp = clock.unix_timestamp;
        user_record.total_minted = user_record.total_minted.checked_add(mint_amount).unwrap();
        
        msg!("Minted 30 USDC to user: {}", user_record.user);
        msg!("Next mint available in 8 hours");
        
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init,
        payer = authority,
        space = 8 + Faucet::LEN,
        seeds = [b"faucet"],
        bump
    )]
    pub faucet: Account<'info, Faucet>,
    
    /// CHECK: USDC mint will be created separately
    #[account(mut)]
    pub usdc_mint: AccountInfo<'info>,
    
    #[account(mut)]
    pub authority: Signer<'info>,
    
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct MintUsdc<'info> {
    #[account(
        seeds = [b"faucet"],
        bump = faucet.bump
    )]
    pub faucet: Account<'info, Faucet>,
    
    #[account(
        init_if_needed,
        payer = user,
        space = 8 + UserRecord::LEN,
        seeds = [b"user_record", user.key().as_ref()],
        bump
    )]
    pub user_record: Account<'info, UserRecord>,
    
    #[account(
        mut,
        constraint = usdc_mint.key() == faucet.usdc_mint @ FaucetError::InvalidMint
    )]
    pub usdc_mint: Account<'info, Mint>,
    
    #[account(
        mut,
        constraint = user_token_account.owner == user.key() @ FaucetError::InvalidTokenAccount,
        constraint = user_token_account.mint == usdc_mint.key() @ FaucetError::InvalidTokenAccount
    )]
    pub user_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub user: Signer<'info>,
    
    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

#[account]
pub struct Faucet {
    pub authority: Pubkey,
    pub usdc_mint: Pubkey,
    pub bump: u8,
}

impl Faucet {
    pub const LEN: usize = 32 + 32 + 1; // authority + usdc_mint + bump
}

#[account]
pub struct UserRecord {
    pub user: Pubkey,
    pub last_mint_timestamp: i64,
    pub total_minted: u64,
}

impl UserRecord {
    pub const LEN: usize = 32 + 8 + 8; // user + timestamp + total_minted
}

#[error_code]
pub enum FaucetError {
    #[msg("Cooldown period not expired. Please wait 8 hours between mints.")]
    CooldownNotExpired,
    #[msg("Invalid USDC mint address")]
    InvalidMint,
    #[msg("Invalid token account")]
    InvalidTokenAccount,
}
