import { useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  PublicKey, 
  Transaction, 
  SystemProgram,
  LAMPORTS_PER_SOL,
  TransactionInstruction
} from '@solana/web3.js';
import { 
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  createTransferInstruction
} from '@solana/spl-token';

interface SwapParams {
  tokenAddress: string;
  pairAddress: string;
  amountSOL: number;
  slippage?: number;
}

interface SwapResult {
  success: boolean;
  signature?: string;
  error?: string;
  amountReceived?: number;
}

export const usePhantomTrading = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();

  // Verify wallet connection and permissions
  const verifyWalletAccess = useCallback(async (): Promise<boolean> => {
    if (!connected || !publicKey) {
      console.log('❌ Phantom wallet not connected');
      return false;
    }

    try {
      // Test wallet access by checking balance
      const balance = await connection.getBalance(publicKey);
      const solBalance = balance / LAMPORTS_PER_SOL;
      console.log(`✅ Phantom wallet verified: ${publicKey.toString().slice(0, 8)}... Balance: ${solBalance.toFixed(4)} SOL`);
      
      if (solBalance === 0) {
        console.warn('⚠️ Wallet balance is 0 SOL - no funds available for trading');
      }
      
      return true;
    } catch (error) {
      console.error('❌ Failed to verify wallet access:', error);
      return false;
    }
  }, [connection, publicKey, connected]);

  // Execute a token swap using Jupiter or Raydium
  const executeSwap = useCallback(async (params: SwapParams): Promise<SwapResult> => {
    // Verify wallet access first
    const hasAccess = await verifyWalletAccess();
    if (!hasAccess) {
      return { success: false, error: '❌ Phantom wallet not connected or accessible' };
    }

    try {
      const { tokenAddress, amountSOL, slippage = 1 } = params;
      
      console.log(`🚀 EXECUTING REAL TRADE: Buying ${tokenAddress} with ${amountSOL} SOL`);
      
      // Convert SOL amount to lamports
      const lamports = Math.floor(amountSOL * LAMPORTS_PER_SOL);
      
      // Check if user has enough SOL
      const balance = await connection.getBalance(publicKey);
      if (balance < lamports + 5000) { // 5000 lamports for transaction fees
        const availableSOL = (balance - 5000) / LAMPORTS_PER_SOL;
        return { 
          success: false, 
          error: `❌ Insufficient SOL balance. Need: ${amountSOL} SOL, Available: ${availableSOL.toFixed(4)} SOL` 
        };
      }

      console.log(`💰 Wallet balance verified: ${balance / LAMPORTS_PER_SOL} SOL`);
      
      // Use Jupiter API for REAL swap execution
      const jupiterSwapResult = await executeJupiterSwap({
        inputMint: 'So11111111111111111111111111111111111111112', // SOL mint
        outputMint: tokenAddress,
        amount: lamports,
        slippageBps: slippage * 100, // Convert to basis points
        userPublicKey: publicKey.toString()
      });

      if (!jupiterSwapResult.success) {
        return { success: false, error: `❌ Jupiter swap failed: ${jupiterSwapResult.error}` };
      }

      console.log(`📝 Creating transaction for REAL trade...`);
      
      // Create and send the REAL transaction
      const transaction = Transaction.from(Buffer.from(jupiterSwapResult.swapTransaction, 'base64'));
      
      // Sign and send REAL transaction using Phantom wallet
      console.log(`✍️ Signing transaction with Phantom wallet...`);
      const signature = await sendTransaction(transaction, connection);
      console.log(`📡 Transaction sent: ${signature}`);
      
      // Wait for confirmation
      const confirmation = await connection.confirmTransaction(signature, 'confirmed');
      
      if (confirmation.value.err) {
        return { success: false, error: `❌ Transaction failed: ${confirmation.value.err}` };
      }

      console.log(`✅ REAL TRADE SUCCESSFUL! Signature: ${signature}`);
      
      return {
        success: true,
        signature,
        amountReceived: jupiterSwapResult.outAmount
      };

    } catch (error) {
      console.error('❌ REAL trade execution error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? `❌ Trade failed: ${error.message}` : '❌ Unknown trading error occurred' 
      };
    }
  }, [connection, publicKey, sendTransaction, verifyWalletAccess]);

  // Execute Jupiter swap via API
  const executeJupiterSwap = async (params: {
    inputMint: string;
    outputMint: string;
    amount: number;
    slippageBps: number;
    userPublicKey: string;
  }): Promise<{ success: boolean; swapTransaction?: string; outAmount?: number; error?: string }> => {
    try {
      console.log(`🔄 Getting Jupiter quote for REAL swap...`);
      
      // Get quote from Jupiter
      const quoteResponse = await fetch(
        `https://quote-api.jup.ag/v6/quote?inputMint=${params.inputMint}&outputMint=${params.outputMint}&amount=${params.amount}&slippageBps=${params.slippageBps}`
      );

      if (!quoteResponse.ok) {
        throw new Error(`❌ Failed to get Jupiter quote: ${quoteResponse.status}`);
      }

      const quoteData = await quoteResponse.json();
      console.log(`💱 Jupiter quote received: ${quoteData.outAmount} tokens`);

      // Get swap transaction
      const swapResponse = await fetch('https://quote-api.jup.ag/v6/swap', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quoteResponse: quoteData,
          userPublicKey: params.userPublicKey,
          wrapAndUnwrapSol: true,
        }),
      });

      if (!swapResponse.ok) {
        throw new Error(`❌ Failed to get Jupiter swap transaction: ${swapResponse.status}`);
      }

      const swapData = await swapResponse.json();
      console.log(`📋 Jupiter swap transaction prepared`);

      return {
        success: true,
        swapTransaction: swapData.swapTransaction,
        outAmount: parseInt(quoteData.outAmount)
      };

    } catch (error) {
      console.error('❌ Jupiter swap error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '❌ Jupiter swap failed'
      };
    }
  };

  // Get token balance
  const getTokenBalance = useCallback(async (tokenAddress: string): Promise<number> => {
    const hasAccess = await verifyWalletAccess();
    if (!hasAccess) return 0;

    try {
      const tokenMint = new PublicKey(tokenAddress);
      const associatedTokenAddress = await getAssociatedTokenAddress(
        tokenMint,
        publicKey
      );

      const tokenAccount = await connection.getTokenAccountBalance(associatedTokenAddress);
      return tokenAccount.value.uiAmount || 0;
    } catch (error) {
      console.error('❌ Error getting token balance:', error);
      return 0;
    }
  }, [connection, publicKey, verifyWalletAccess]);

  // Sell token back to SOL
  const sellToken = useCallback(async (params: {
    tokenAddress: string;
    amount: number;
    slippage?: number;
  }): Promise<SwapResult> => {
    const hasAccess = await verifyWalletAccess();
    if (!hasAccess) {
      return { success: false, error: '❌ Phantom wallet not connected or accessible' };
    }

    try {
      const { tokenAddress, amount, slippage = 1 } = params;
      
      console.log(`💸 EXECUTING REAL SELL: Selling ${amount} tokens of ${tokenAddress}`);
      
      // Get token decimals
      const tokenMint = new PublicKey(tokenAddress);
      const tokenInfo = await connection.getParsedAccountInfo(tokenMint);
      const decimals = (tokenInfo.value?.data as any)?.parsed?.info?.decimals || 9;
      
      // Convert amount to token units
      const tokenAmount = Math.floor(amount * Math.pow(10, decimals));

      // Use Jupiter API for the swap (token to SOL)
      const jupiterSwapResult = await executeJupiterSwap({
        inputMint: tokenAddress,
        outputMint: 'So11111111111111111111111111111111111111112', // SOL mint
        amount: tokenAmount,
        slippageBps: slippage * 100,
        userPublicKey: publicKey.toString()
      });

      if (!jupiterSwapResult.success) {
        return { success: false, error: `❌ Jupiter sell failed: ${jupiterSwapResult.error}` };
      }

      // Create and send the REAL sell transaction
      const transaction = Transaction.from(Buffer.from(jupiterSwapResult.swapTransaction, 'base64'));
      
      // Sign and send REAL sell transaction using Phantom wallet
      const signature = await sendTransaction(transaction, connection);
      
      // Wait for confirmation
      const confirmation = await connection.confirmTransaction(signature, 'confirmed');
      
      if (confirmation.value.err) {
        return { success: false, error: `❌ Sell transaction failed: ${confirmation.value.err}` };
      }

      console.log(`✅ REAL SELL SUCCESSFUL! Signature: ${signature}`);
      
      return {
        success: true,
        signature,
        amountReceived: jupiterSwapResult.outAmount ? jupiterSwapResult.outAmount / LAMPORTS_PER_SOL : 0
      };

    } catch (error) {
      console.error('❌ REAL sell execution error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? `❌ Sell failed: ${error.message}` : '❌ Unknown sell error occurred' 
      };
    }
  }, [connection, publicKey, sendTransaction, verifyWalletAccess]);

  return {
    executeSwap,
    sellToken,
    getTokenBalance,
    connected,
    verifyWalletAccess
  };
};