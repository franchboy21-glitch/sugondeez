import React from 'react';
import { Brain, TrendingUp, Activity, Zap, Target, AlertTriangle } from 'lucide-react';

interface AIPerformanceTabProps {
  successRate: number;
  adaptiveThreshold: number;
  isLearning: boolean;
  scanningSpeed: number;
  scanningStats: {
    coinsScanned: number;
    aiAnalyses: number;
    potentialBuys: number;
    activeScans: number;
  };
  recentScans: any[];
}

export const AIPerformanceTab: React.FC<AIPerformanceTabProps> = ({
  successRate,
  adaptiveThreshold,
  isLearning,
  scanningSpeed,
  scanningStats,
  recentScans
}) => {
  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(0);
  };

  const getRecentPerformance = () => {
    const recent = recentScans.slice(0, 20);
    const successful = recent.filter(scan => 
      scan.analysis.recommendation === 'BUY' && scan.analysis.confidence > 70
    ).length;
    return recent.length > 0 ? (successful / recent.length) * 100 : 0;
  };

  return (
    <div className="space-y-6">
      {/* AI Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-purple-800/50 to-purple-900/50 backdrop-blur-lg border border-purple-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">AI Success Rate</p>
              <p className="text-2xl font-bold text-purple-400">{Math.round(successRate * 100)}%</p>
              <div className="flex items-center space-x-2 mt-1">
                <p className="text-sm text-gray-400">Threshold: {adaptiveThreshold}</p>
                {isLearning && (
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                )}
              </div>
            </div>
            <Brain className="w-8 h-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-800/50 to-green-900/50 backdrop-blur-lg border border-green-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Scan Speed</p>
              <p className="text-2xl font-bold text-green-400">{Math.round(1000/scanningSpeed)}/sec</p>
              <p className="text-sm text-gray-400">
                {scanningSpeed < 100 ? 'Ultra Fast' : scanningSpeed < 200 ? 'Fast' : 'Normal'}
              </p>
            </div>
            <Zap className="w-8 h-8 text-green-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-800/50 to-blue-900/50 backdrop-blur-lg border border-blue-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Recent Performance</p>
              <p className="text-2xl font-bold text-blue-400">{getRecentPerformance().toFixed(0)}%</p>
              <p className="text-sm text-gray-400">Last 20 scans</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-800/50 to-orange-900/50 backdrop-blur-lg border border-orange-700/30 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Potential Buys</p>
              <p className="text-2xl font-bold text-orange-400">{scanningStats.potentialBuys}</p>
              <p className="text-sm text-gray-400">Found today</p>
            </div>
            <Target className="w-8 h-8 text-orange-400" />
          </div>
        </div>
      </div>

      {/* AI Learning Status */}
      <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-6">
        <h3 className="text-lg font-bold flex items-center space-x-2 mb-4">
          <Brain className="w-5 h-5 text-purple-400" />
          <span>AI Learning & Adaptation</span>
          {isLearning && (
            <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded animate-pulse">
              Learning...
            </span>
          )}
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-300">Scanning Metrics</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Coins Scanned:</span>
                <span className="text-sm text-white">{formatNumber(scanningStats.coinsScanned)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">AI Analyses:</span>
                <span className="text-sm text-white">{formatNumber(scanningStats.aiAnalyses)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Active Scans:</span>
                <span className="text-sm text-white">{scanningStats.activeScans}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-gray-300">AI Parameters</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Adaptive Threshold:</span>
                <span className="text-sm text-purple-400">{adaptiveThreshold}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Scan Interval:</span>
                <span className="text-sm text-green-400">{scanningSpeed}ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Learning Status:</span>
                <span className={`text-sm ${isLearning ? 'text-purple-400' : 'text-gray-400'}`}>
                  {isLearning ? 'Active' : 'Monitoring'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-gray-300">Performance Trends</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Success Trend:</span>
                <span className={`text-sm ${successRate > 0.6 ? 'text-green-400' : successRate > 0.3 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {successRate > 0.6 ? 'Improving' : successRate > 0.3 ? 'Stable' : 'Learning'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Adaptation Rate:</span>
                <span className="text-sm text-blue-400">Every 30s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Confidence Level:</span>
                <span className="text-sm text-orange-400">
                  {Math.round(successRate * 100)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent AI Decisions */}
      <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-lg border border-gray-700/30 rounded-xl p-6">
        <h3 className="text-lg font-bold flex items-center space-x-2 mb-4">
          <Activity className="w-5 h-5 text-blue-400" />
          <span>Recent AI Decisions</span>
        </h3>
        
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {recentScans.slice(0, 10).map((scan, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  scan.analysis.recommendation === 'BUY' ? 'bg-green-500/20 text-green-400' :
                  scan.analysis.recommendation === 'HOLD' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {scan.analysis.recommendation === 'BUY' ? '↗' : 
                   scan.analysis.recommendation === 'HOLD' ? '→' : '↙'}
                </div>
                <div>
                  <p className="font-semibold text-sm">{scan.symbol}</p>
                  <p className="text-xs text-gray-400">
                    Score: {scan.analysis.overallScore.toFixed(0)} | 
                    Risk: {scan.analysis.riskScore.toFixed(0)} | 
                    Confidence: {scan.analysis.confidence.toFixed(0)}%
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-semibold ${
                  scan.analysis.recommendation === 'BUY' ? 'text-green-400' :
                  scan.analysis.recommendation === 'HOLD' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {scan.analysis.recommendation}
                </p>
                <p className="text-xs text-gray-400">
                  {scan.createdAt.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Risk Assessment */}
      <div className="bg-gradient-to-br from-red-800/20 to-orange-800/20 backdrop-blur-lg border border-red-700/30 rounded-xl p-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-orange-400 mb-2">AI Risk Management</h4>
            <p className="text-sm text-gray-300 mb-3">
              The AI continuously monitors market conditions and adapts its strategy based on performance metrics. 
              It becomes more selective during volatile periods and more aggressive when success rates are high.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-400">
              <div>
                <p className="font-semibold text-gray-300 mb-1">Risk Factors Monitored:</p>
                <ul className="space-y-1">
                  <li>• Token age and liquidity</li>
                  <li>• Market cap and volume ratios</li>
                  <li>• Social sentiment analysis</li>
                  <li>• Technical indicator patterns</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-gray-300 mb-1">Adaptive Behaviors:</p>
                <ul className="space-y-1">
                  <li>• Adjusts scanning speed based on success</li>
                  <li>• Modifies selectivity thresholds</li>
                  <li>• Learns from market volatility</li>
                  <li>• Optimizes confidence requirements</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};