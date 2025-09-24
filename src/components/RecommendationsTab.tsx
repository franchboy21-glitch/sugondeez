import React, { useState } from 'react';
import { TrendingUp, ExternalLink, Copy, Star, AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react';

interface Recommendation {
  id: string;
  symbol: string;
  name: string;
  price: number;
  aiScore: number;
  recommendation: 'BUY' | 'HOLD' | 'AVOID';
  confidence: number;
  riskScore: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
  priceChange24h: number;
  priceChange1h: number;
  tokenAddress: string;
  pairAddress: string;
  dexUrl: string;
  reasoning: string;
  timestamp: Date;
  isNew: boolean;
}

interface RecommendationsTabProps {
  recommendations: Recommendation[];
}

export const RecommendationsTab: React.FC<RecommendationsTabProps> = ({
  recommendations
}) => {
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'BUY' | 'HOLD'>('ALL');

  const copyToClipboard = async (text: string, type: 'token' | 'pair') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(`${type}-${text}`);
      setTimeout(() => setCopiedAddress(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8
    }).format(value);
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(2);
  };

  const getRecommendationColor = (rec: string) => {
    switch (rec) {
      case 'BUY': return 'text-green-400 bg-green-500/20 border-green-500/30';
      case 'HOLD': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'AVOID': return 'text-red-400 bg-red-500/20 border-red-500/30';
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30';
    }
  };

  const getRiskColor = (risk: number) => {
    if (risk < 30) return 'text-green-400';
    if (risk < 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const filteredRecommendations = recommendations.filter(rec => {
    if (filter === 'ALL') return true;
    return rec.recommendation === filter;
  }).filter(rec => rec.confidence >= 75); // Only show 75%+ confidence

  const buyRecommendations = recommendations.filter(r => r.recommendation === 'BUY').length;
  const holdRecommendations = recommendations.filter(r => r.recommendation === 'HOLD').length;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-800/50 to-green-900/50 backdrop-blur-lg border border-green-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Strong Buy Signals</p>
              <p className="text-2xl font-bold text-green-400">{buyRecommendations}</p>
              <p className="text-sm text-gray-400">High confidence picks</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-800/50 to-yellow-900/50 backdrop-blur-lg border border-yellow-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Watch List</p>
              <p className="text-2xl font-bold text-yellow-400">{holdRecommendations}</p>
              <p className="text-sm text-gray-400">Potential opportunities</p>
            </div>
            <Star className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-800/50 to-purple-900/50 backdrop-blur-lg border border-purple-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Total Analyzed</p>
              <p className="text-2xl font-bold text-purple-400">{recommendations.length}</p>
              <p className="text-sm text-gray-400">AI recommendations</p>
            </div>
            <Zap className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex justify-center">
        <div className="bg-gray-800/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-1">
          <div className="flex space-x-1">
            {['ALL', 'BUY', 'HOLD'].map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType as any)}
                className={`px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                  filter === filterType
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/30'
                }`}
              >
                {filterType === 'ALL' ? 'All Recommendations' : 
                 filterType === 'BUY' ? `Buy Signals (${buyRecommendations})` : 
                 `Watch List (${holdRecommendations})`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations List */}
      <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold flex items-center space-x-2">
            <Star className="w-5 h-5 text-purple-400" />
            <span>AI Recommendations</span>
          </h3>
          <span className="text-sm text-gray-400">
            {filteredRecommendations.length} recommendations
          </span>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {filteredRecommendations.length === 0 ? (
            <div className="text-center py-8">
              <Star className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No recommendations yet</p>
              <p className="text-sm text-gray-500">AI is analyzing tokens to find opportunities</p>
            </div>
          ) : (
            filteredRecommendations.map((rec) => (
              <div key={rec.id} className="bg-gray-800/30 rounded-lg border border-gray-700/30 p-4 hover:border-gray-600/50 transition-all">
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">{rec.symbol.slice(0, 2)}</span>
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold">{rec.symbol}</h4>
                        {rec.isNew && (
                          <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded">
                            NEW
                          </span>
                        )}
                        <span className={`text-xs px-2 py-1 rounded border ${getRecommendationColor(rec.recommendation)}`}>
                          {rec.recommendation}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">{rec.name}</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center space-x-3">
                      <div>
                        <p className="font-semibold">{formatCurrency(rec.price)}</p>
                        <p className={`text-sm ${rec.priceChange24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {rec.priceChange24h >= 0 ? '+' : ''}{rec.priceChange24h.toFixed(2)}%
                        </p>
                      </div>
                      <div className="text-center">
                        <div className={`w-12 h-8 rounded flex items-center justify-center text-xs font-bold ${
                          rec.aiScore >= 80 ? 'bg-green-500/20 text-green-400' :
                          rec.aiScore >= 60 ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {rec.aiScore.toFixed(0)}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">AI Score</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3 text-sm">
                  <div>
                    <p className="text-gray-400">Volume 24h</p>
                    <p className="text-white font-semibold">{formatNumber(rec.volume24h)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Market Cap</p>
                    <p className="text-white font-semibold">{formatNumber(rec.marketCap)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Liquidity</p>
                    <p className="text-white font-semibold">{formatNumber(rec.liquidity)}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Risk Level</p>
                    <p className={`font-semibold ${getRiskColor(rec.riskScore)}`}>
                      {rec.riskScore < 30 ? 'Low' : rec.riskScore < 60 ? 'Medium' : 'High'}
                    </p>
                  </div>
                </div>

                {/* AI Reasoning */}
                <div className="mb-4 p-3 bg-gray-700/30 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">AI Analysis:</p>
                  <p className="text-sm text-gray-300">{rec.reasoning}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-400">
                      Confidence: {rec.confidence.toFixed(0)}%
                    </span>
                    <span className="text-xs text-gray-400">
                      {rec.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {/* Token Address */}
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-400">Token:</span>
                      <code className="text-xs bg-gray-700/50 px-2 py-1 rounded">
                        {rec.tokenAddress.slice(0, 8)}...{rec.tokenAddress.slice(-6)}
                      </code>
                      <button
                        onClick={() => copyToClipboard(rec.tokenAddress, 'token')}
                        className="p-1 hover:bg-gray-600/50 rounded transition-colors"
                      >
                        {copiedAddress === `token-${rec.tokenAddress}` ? (
                          <CheckCircle className="w-3 h-3 text-green-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400" />
                        )}
                      </button>
                    </div>

                    {/* Pair Address */}
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-gray-400">Pair:</span>
                      <code className="text-xs bg-gray-700/50 px-2 py-1 rounded">
                        {rec.pairAddress.slice(0, 8)}...{rec.pairAddress.slice(-6)}
                      </code>
                      <button
                        onClick={() => copyToClipboard(rec.pairAddress, 'pair')}
                        className="p-1 hover:bg-gray-600/50 rounded transition-colors"
                      >
                        {copiedAddress === `pair-${rec.pairAddress}` ? (
                          <CheckCircle className="w-3 h-3 text-green-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-gray-400" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* DexScreener Link */}
                  <a
                    href={rec.dexUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1 px-3 py-1 bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30 transition-colors text-xs"
                  >
                    <span>View on DexScreener</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Info Panel */}
      <div className="bg-gradient-to-br from-blue-800/20 to-purple-800/20 backdrop-blur-lg border border-blue-700/30 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-blue-400 mb-2">High Confidence Recommendations (75%+ Only)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
              <div>
                <p className="font-semibold text-gray-200 mb-2">Token & Pair Addresses:</p>
                <ul className="space-y-1 text-xs text-gray-400">
                  <li>• <strong>Token Address:</strong> Use for wallet imports</li>
                  <li>• <strong>Pair Address:</strong> Use for DEX trading</li>
                  <li>• Click copy buttons to copy addresses</li>
                  <li>• Click "View on DexScreener" for detailed charts</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-gray-200 mb-2">AI Recommendations:</p>
                <ul className="space-y-1 text-xs text-gray-400">
                  <li>• <strong>BUY:</strong> 75%+ confidence, strong buy signals</li>
                  <li>• <strong>HOLD:</strong> 75%+ confidence, monitor for entry</li>
                  <li>• Only shows recommendations AI is 75%+ confident about</li>
                  <li>• Always DYOR (Do Your Own Research)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};