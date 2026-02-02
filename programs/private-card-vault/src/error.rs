use anchor_lang::prelude::*;

#[error_code]
pub enum VaultError {
    #[msg("Deposit has already been settled")]
    AlreadySettled,
    #[msg("Invalid deposit amount")]
    InvalidAmount,
    #[msg("Unauthorized")]
    Unauthorized,
}
