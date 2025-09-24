import React from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Wallet } from 'lucide-react';
import { useWalletBalance } from '../hooks/useWalletBalance';

export const WalletButton: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const { balance, loading } = useWalletBalance();

  return (
    <div className="flex items-center space-x-3">
      {connected && publicKey && (
        <div className="flex items-center space-x-2 px-3 py-2 bg-green-500/20 border border-green-500/30 rounded-lg min-w-[120px]">
          <Wallet className="w-4 h-4 text-green-400" />
          <div className="text-right">
            <div className="text-sm text-green-400">
              {publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}
            </div>
            <div className="text-xs text-green-300">
              {loading ? 'Loading...' : `${balance.toFixed(3)} SOL`}
            </div>
          </div>
        </div>
      )}
      <WalletMultiButton className="!bg-gradient-to-r !from-purple-500 !to-pink-500 !border-0 !rounded-lg !px-4 !py-2 !text-white !font-semibold hover:!from-purple-600 hover:!to-pink-600 transition-all" />
    </div>
  );
};