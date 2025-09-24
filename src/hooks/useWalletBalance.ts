import { useState, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';

export const useWalletBalance = () => {
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!connected || !publicKey) {
      setBalance(0);
      setError(null);
      return;
    }

    const getBalance = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🔍 Fetching balance for wallet:', publicKey.toString());
        const balance = await connection.getBalance(publicKey);
        const solBalance = balance / LAMPORTS_PER_SOL;
        console.log('💰 Wallet balance fetched:', solBalance, 'SOL');
        setBalance(solBalance);
      } catch (error) {
        console.error('❌ Error fetching wallet balance:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch balance');
        setBalance(0);
      } finally {
        setLoading(false);
      }
    };

    getBalance();

    // Update balance every 10 seconds for real-time updates
    const interval = setInterval(getBalance, 10000);
    return () => clearInterval(interval);
  }, [connection, publicKey, connected]);

  return { balance, loading, error };
};