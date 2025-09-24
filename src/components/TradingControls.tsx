import React, { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { Bot, Settings, DollarSign, TrendingUp, AlertTriangle, Play, Pause } from 'lucide-react';
import { useWalletBalance } from '../hooks/useWalletBalance';
import { useSOLPrice } from '../hooks/useSOLPrice';

interface TradingControlsProps {
  autoTradeEnabled: boolean;
  onAutoTradeToggle: (enabled: boolean) => void;
  onProfitTargetChange: (target: number) => void;
  onMaxInvestmentChange: (amount: number) => void;
}

export const TradingControls: React.FC<TradingControlsProps> = ({
  autoTradeEnabled,
  onAutoTradeToggle,
  onProfitTargetChange,
  onMaxInvestmentChange
}) => {
  const { connected } = useWallet();
  const { balance, loading: balanceLoading } = useWalletBalance();
  const { solPrice, convertSOLToUSD, convertUSDToSOL } = useSOLPrice();
  
  // Use actual wallet balance
  const actualBalance = connected ? balance : 0;
  
  const [profitTarget, setProfitTarget] = useState(25);
  const [maxInvestmentUSD, setMaxInvestmentUSD] = useState(20); // Default $20
  const [minAiScore, setMinAiScore] = useState(75);
  const [stopLoss, setStopLoss] = useState(15);

  const handleProfitTargetChange = (value: number) => {
    setProfitTarget(value);
    onProfitTargetChange(value);
  };

  const handleMaxInvestmentChange = (usdValue: number) => {
    setMaxInvestmentUSD(usdValue);
    const solValue = convertUSDToSOL(usdValue);
    onMaxInvestmentChange(solValue);
  };

  const handleAutoTradeToggle = () => {
    if (!connected) {
      alert('Please connect your Phantom wallet first to enable auto-trading');
      return;
    }
    onAutoTradeToggle(!autoTradeEnabled);
  };

  // Calculate SOL equivalent for display
  const maxInvestmentSOL = convertUSDToSOL(maxInvestmentUSD);
  return (
    <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl">
      <div className="p-6 border-b border-gray-700/30">
        <h3 className="text-lg font-bold flex items-center space-x-2">
          <Settings className="w-5 h-5 text-purple-400" />
          <span>AI Trading Controls</span>
        </h3>
      </div>
      
      <div className="p-6 space-y-6">
        {/* Auto Trade Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg border border-gray-700/30">
          <div className="flex items-center space-x-3">
            <Bot className="w-5 h-5 text-purple-400" />
            <div>
              <h4 className="font-semibold">AI Auto Trading</h4>
              <p className="text-sm text-gray-400">
                {connected ? 'Let AI make trades automatically' : 'Connect wallet to enable'}
              </p>
            </div>
          </div>
          <button
            onClick={handleAutoTradeToggle}
            disabled={!connected}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              autoTradeEnabled && connected
                ? 'bg-purple-500'
                : 'bg-gray-600'
            } ${!connected ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                autoTradeEnabled && connected ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Profit Target */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span>Profit Target</span>
            </label>
            <span className="text-sm text-green-400 font-semibold">{profitTarget}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value={profitTarget}
            onChange={(e) => handleProfitTargetChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>5%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        {/* Stop Loss */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>Stop Loss</span>
            </label>
            <span className="text-sm text-red-400 font-semibold">{stopLoss}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="50"
            value={stopLoss}
            onChange={(e) => setStopLoss(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>5%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>

        {/* Max Investment per Trade */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <DollarSign className="w-4 h-4 text-blue-400" />
              <span>Max Investment per Trade</span>
            </label>
            <div className="text-right">
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <span className="text-sm text-green-400 font-semibold">{maxInvestmentSOL.toFixed(4)} SOL</span>
                  <p className="text-xs text-gray-400">≈ ${maxInvestmentUSD.toFixed(2)} USD</p>
                </div>
              </div>
              {connected && (
                <p className="text-xs text-green-300 mt-1">
                  Available: {balanceLoading ? 'Loading...' : `${actualBalance.toFixed(4)} SOL (${(actualBalance * solPrice).toFixed(2)})`}
                </p>
              )}
            </div>
          </div>
          <input
            type="range"
            min="5"
            max={connected ? Math.min(500, convertSOLToUSD(balance * 0.5)) : 500}
            step="5"
            value={maxInvestmentUSD}
            onChange={(e) => handleMaxInvestmentChange(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>{convertUSDToSOL(5).toFixed(3)} SOL</span>
            <span>{connected ? (balance * 0.25).toFixed(3) : '0.250'} SOL</span>
            <span>{connected ? (balance * 0.5).toFixed(3) : '0.500'} SOL</span>
          </div>
        </div>

        {/* Min AI Score */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-300">Min AI Score</label>
            <span className="text-sm text-purple-400 font-semibold">{minAiScore}</span>
          </div>
          <input
            type="range"
            min="50"
            max="95"
            value={minAiScore}
            onChange={(e) => setMinAiScore(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>50</span>
            <span>75</span>
            <span>95</span>
          </div>
        </div>

        {/* Status Indicator */}
        <div className={`flex items-center justify-between p-3 rounded-lg border ${
          connected && autoTradeEnabled
            ? 'bg-green-500/10 border-green-500/30'
            : connected
            ? 'bg-yellow-500/10 border-yellow-500/30'
            : 'bg-red-500/10 border-red-500/30'
        }`}>
          <div className="flex items-center space-x-2">
            {connected && autoTradeEnabled ? (
              <>
                <Play className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">AI Trading Active</span>
              </>
            ) : connected ? (
              <>
                <Pause className="w-4 h-4 text-yellow-400" />
                <span className="text-sm text-yellow-400">Ready to Trade</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-400">Wallet Not Connected</span>
              </>
            )}
          </div>
        </div>

        {/* Risk Warning */}
        <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 flex-shrink-0" />
            <div className="text-xs text-orange-400">
              <p className="font-semibold mb-1">🚨 REAL MONEY TRADING WARNING 🚨</p>
              <p>AI will execute REAL trades using your Phantom wallet via Jupiter DEX. This uses REAL SOL and buys REAL tokens from DexScreener. You can lose money. Only trade what you can afford to lose. Trades are executed automatically when AI confidence ≥75%.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};