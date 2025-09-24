import React from 'react';
import { Zap, Activity } from 'lucide-react';

interface Coin {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume: number;
  marketCap: number;
  aiScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  socialSentiment: number;
  liquidityScore: number;
  contractAddress: string;
  lastScanned: string;
}

interface LiveScannerTabProps {
  coins: Coin[];
  isScanning: boolean;
  scanningStats: {
    coinsScanned: number;
    aiAnalyses: number;
    potentialBuys: number;
    activeScans: number;
  };
  scanningSpeed: number;
  dexScreenerStats?: {
    realTokensFound: number;
    lastFetch: Date | null;
    isLoading: boolean;
    error: string | null;
    enabled: boolean;
  };
}

export const LiveScannerTab: React.FC<LiveScannerTabProps> = ({
  coins,
  isScanning,
  scanningStats,
  scanningSpeed,
  dexScreenerStats
}) => {
  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Low': return 'text-green-400';
      case 'Medium': return 'text-yellow-400';
      case 'High': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6
    }).format(value);
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(2);
  };

  return (
    <div className="space-y-6">
      {/* Scanner Status */}
      <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold flex items-center space-x-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            <span>Live Coin Scanner</span>
          </h2>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-400">{isScanning ? 'Live' : 'Offline'}</span>
            </div>
            <div className="text-sm text-gray-400">
              Speed: {Math.round(1000/scanningSpeed)}/sec
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">DexScreener:</span>
                <span className={`text-sm ${dexScreenerStats?.enabled ? 'text-green-400' : 'text-gray-400'}`}>
                  {dexScreenerStats?.enabled ? 'Fast Mode' : 'Disabled'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-800/30 rounded-lg p-3">
            <p className="text-xs text-gray-400">Scanned Today</p>
            <p className="text-lg font-bold text-blue-400">{scanningStats.coinsScanned.toLocaleString()}</p>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3">
            <p className="text-xs text-gray-400">Real Tokens</p>
            <p className="text-lg font-bold text-purple-400">
              {dexScreenerStats?.realTokensFound || 0}
              {dexScreenerStats?.isLoading && (
                <span className="ml-1 text-xs animate-pulse">...</span>
              )}
            </p>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3">
            <p className="text-xs text-gray-400">Potential Buys</p>
            <p className="text-lg font-bold text-green-400">{scanningStats.potentialBuys}</p>
          </div>
          <div className="bg-gray-800/30 rounded-lg p-3">
            <p className="text-xs text-gray-400">Active Scans</p>
            <p className="text-lg font-bold text-orange-400">{scanningStats.activeScans}</p>
          </div>
        </div>
        
        {/* DexScreener Status */}
        {dexScreenerStats && (
          <div className={`mt-4 p-3 border rounded-lg ${
            dexScreenerStats.enabled 
              ? 'bg-blue-500/10 border-blue-500/30' 
              : 'bg-gray-500/10 border-gray-500/30'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  !dexScreenerStats.enabled ? 'bg-gray-400' :
                  dexScreenerStats.error ? 'bg-red-400' : 
                  dexScreenerStats.isLoading ? 'bg-yellow-400 animate-pulse' : 
                  'bg-green-400'
                }`}></div>
                <span className={`text-sm font-semibold ${
                  dexScreenerStats.enabled ? 'text-blue-400' : 'text-gray-400'
                }`}>
                  DexScreener Integration {!dexScreenerStats.enabled && '(Disabled)'}
                </span>
              </div>
              <div className="text-xs text-gray-400">
                {!dexScreenerStats.enabled ? 'Disabled' :
                 dexScreenerStats.lastFetch ? 
                  `Last update: ${dexScreenerStats.lastFetch.toLocaleTimeString()}` : 
                  'Fetching real token data...'
                }
              </div>
            </div>
            {dexScreenerStats.enabled && dexScreenerStats.error && (
              <p className="text-xs text-red-400 mt-1">
                Error: {dexScreenerStats.error}
              </p>
            )}
            {dexScreenerStats.enabled && (
              <p className="text-xs text-blue-300 mt-1">
                🚀 100% REAL DATA MODE: Updates every 8 seconds • Scanning 100% REAL tokens from DexScreener API • ZERO simulated data • LIVE Solana blockchain data • REAL Phantom wallet trading via Jupiter DEX
              </p>
            )}
          </div>
        )}
      </div>

      {/* Live Coin Feed */}
      <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <Activity className="w-5 h-5 text-green-400" />
            <span>Recently Scanned Tokens</span>
          </h3>
          <span className="text-sm text-gray-400">Last {coins.length} tokens</span>
        </div>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {coins.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No tokens scanned yet</p>
              <p className="text-sm text-gray-500">Start scanning to see live results</p>
            </div>
          ) : (
            coins.map((coin) => (
              <div key={coin.id} className="flex items-center justify-between p-4 bg-gray-800/30 rounded-lg border border-gray-700/30 hover:border-gray-600/50 transition-all group">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">{coin.symbol.slice(0, 2)}</span>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold">{coin.symbol}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${getRiskColor(coin.riskLevel)} bg-gray-700/30`}>
                        {coin.riskLevel}
                      </span>
                      {coin.aiScore >= 80 && (
                        <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded">
                          HOT
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">{coin.name}</p>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className="text-xs text-gray-500">
                        Vol: {formatNumber(coin.volume)}
                      </span>
                      <span className="text-xs text-gray-500">
                        MC: {formatNumber(coin.marketCap)}
                      </span>
                      <span className="text-xs text-gray-500">
                        Sentiment: {coin.socialSentiment.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="font-semibold">{formatCurrency(coin.price)}</p>
                      <p className={`text-sm ${coin.change24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                      </p>
                    </div>
                    <div className="text-center">
                      <div className={`w-12 h-8 rounded flex items-center justify-center text-xs font-bold ${
                        coin.aiScore >= 80 ? 'bg-green-500/20 text-green-400' :
                        coin.aiScore >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {coin.aiScore.toFixed(0)}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">AI Score</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{coin.lastScanned}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <div className={`w-2 h-2 rounded-full ${
                          coin.liquidityScore >= 70 ? 'bg-green-400' :
                          coin.liquidityScore >= 40 ? 'bg-yellow-400' :
                          'bg-red-400'
                        }`}></div>
                        <span className="text-xs text-gray-500">
                          Liquidity: {coin.liquidityScore.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Scanner Controls Info */}
      <div className="bg-gradient-to-br from-blue-800/20 to-purple-800/20 backdrop-blur-lg border border-blue-700/30 rounded-xl p-6">
        <h4 className="font-semibold text-blue-400 mb-3">Scanner Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
          <div>
            <p className="font-semibold text-gray-200 mb-2">What We Scan:</p>
            <ul className="space-y-1 text-xs text-gray-400">
              <li>• 🔥 100% REAL tokens from DexScreener API (ZERO simulated data)</li>
              <li>• 📈 LIVE trending tokens and fresh launches from Solana blockchain</li>
              <li>• 💹 REAL-TIME price movements and volume data</li>
              <li>• 💧 ACTUAL liquidity depth and trading activity</li>
              <li>• ⚡ LIVE buy/sell pressure and momentum analysis</li>
              <li>• 📊 REAL transaction data and market metrics</li>
              <li>• 💰 100% REAL PHANTOM WALLET TRADING via Jupiter DEX</li>
              <li>• 🤖 AI uses YOUR REAL SOL to buy REAL tokens automatically</li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-gray-200 mb-2">AI Analysis Includes:</p>
            <ul className="space-y-1 text-xs text-gray-400">
              <li>• 🧠 REAL-TIME DexScreener market data analysis</li>
              <li>• 📊 LIVE liquidity and volatility assessment</li>
              <li>• 🔍 REAL transaction pattern recognition</li>
              <li>• ⚖️ ACTUAL buy/sell pressure evaluation</li>
              <li>• 🤖 OpenAI GPT-4 powered insights on REAL data</li>
              <li>• 💭 REAL market sentiment from LIVE blockchain data</li>
              <li>• 💸 REAL MONEY trades executed automatically</li>
              <li>• 🎯 AI confidence ≥75% required for REAL trades</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};