import { useState, useEffect, useCallback } from 'react';
import { useDexScreener } from './useDexScreener';

interface OpenAIAnalysis {
  profitabilityScore: number;
  riskAssessment: number;
  marketSentiment: number;
  technicalAnalysis: number;
  recommendation: 'BUY' | 'HOLD' | 'AVOID';
  confidence: number;
  reasoning: string;
  overallScore: number;
  liquidityScore: number;
  timestamp: string;
}

interface AIAnalysis {
  profitability: number;
  riskScore: number;
  liquidityScore: number;
  socialSentiment: number;
  technicalScore: number;
  overallScore: number;
  recommendation: 'BUY' | 'HOLD' | 'AVOID';
  confidence: number;
}

interface ScanResult {
  tokenAddress: string;
  symbol: string;
  name: string;
  price: number;
  volume24h: number;
  marketCap: number;
  analysis: AIAnalysis;
  isNew: boolean;
  createdAt: Date;
}

interface EnhancedTokenData {
  tokenAddress: string;
  symbol: string;
  name: string;
  price: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
  priceChange24h: number;
  priceChange1h: number;
  priceChange5m: number;
  transactions24h: number;
  buySellRatio: number;
  isNew: boolean;
  pairAddress: string;
  dexUrl: string;
  createdAt: Date;
}

export const useAdaptiveAI = () => {
  const [scanningSpeed, setScanningSpeed] = useState(150); // Much faster base scanning interval
  const [successRate, setSuccessRate] = useState(0);
  const [adaptiveThreshold, setAdaptiveThreshold] = useState(75);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const [isLearning, setIsLearning] = useState(false);
  const [dexScreenerTokens, setDexScreenerTokens] = useState<EnhancedTokenData[]>([]);
  const [lastDexScreenerFetch, setLastDexScreenerFetch] = useState<Date | null>(null);
  const [dexScreenerEnabled, setDexScreenerEnabled] = useState(true);

  const { 
    fetchTrendingTokens, 
    fetchNewTokens, 
    convertToInternalFormat,
    isLoading: dexScreenerLoading,
    error: dexScreenerError 
  } = useDexScreener();

  // Call OpenAI API for enhanced analysis
  const getOpenAIAnalysis = useCallback(async (tokenData: any): Promise<OpenAIAnalysis | null> => {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        console.warn('Supabase URL not configured, using fallback analysis');
        return null;
      }

      const response = await fetch(`${supabaseUrl}/functions/v1/analyze-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ tokenData }),
      });

      if (!response.ok) {
        console.warn(`OpenAI API call failed: ${response.status}, using fallback`);
        return null;
      }

      const result = await response.json();
      
      if (result.success) {
        if (result.fallback) {
          console.log('Using fallback analysis - OpenAI API key not configured');
        }
        return result.analysis;
      }
      
      return null;
    } catch (error) {
      console.warn('OpenAI analysis failed, using fallback:', error.message);
      return null;
    }
  }, []);

  // Simulate AI learning and adaptation
  const adaptAIParameters = useCallback(() => {
    setIsLearning(true);
    
    // Simulate AI learning from recent performance
    setTimeout(() => {
      // Adjust scanning speed based on success rate
      if (successRate > 0.7) {
        setScanningSpeed(prev => Math.max(50, prev - 25)); // Scan much faster if successful
      } else if (successRate < 0.3) {
        setScanningSpeed(prev => Math.min(500, prev + 50)); // Scan slower if unsuccessful but still fast
      }

      // Adjust AI threshold based on market conditions
      const marketVolatility = Math.random();
      if (marketVolatility > 0.7) {
        setAdaptiveThreshold(prev => Math.min(90, prev + 5)); // Be more selective in volatile markets
      } else if (marketVolatility < 0.3) {
        setAdaptiveThreshold(prev => Math.max(60, prev - 3)); // Be less selective in stable markets
      }

      setIsLearning(false);
    }, 1500);
  }, [successRate]);

  // Enhanced AI analysis using real DexScreener data
  const analyzeToken = useCallback(async (tokenData: EnhancedTokenData): Promise<AIAnalysis> => {
    // Try to get OpenAI analysis first
    const openAIAnalysis = await getOpenAIAnalysis(tokenData);
    
    if (openAIAnalysis) {
      // Use OpenAI analysis as the primary source
      return {
        profitability: openAIAnalysis.profitabilityScore,
        riskScore: openAIAnalysis.riskAssessment,
        liquidityScore: openAIAnalysis.liquidityScore,
        socialSentiment: openAIAnalysis.marketSentiment,
        technicalScore: openAIAnalysis.technicalAnalysis,
        overallScore: openAIAnalysis.overallScore,
        recommendation: openAIAnalysis.recommendation,
        confidence: openAIAnalysis.confidence
      };
    }

    // Enhanced fallback analysis using real DexScreener data
    // Simulate complex AI analysis
    const technicalScore = Math.random() * 100;
    const liquidityScore = Math.min(100, (tokenData.liquidity / 10000) * 30 + (tokenData.volume24h / 100000) * 20);
    const socialSentiment = Math.random() * 100;
    
    // Enhanced risk assessment using real market data
    const ageRisk = tokenData.isNew ? 25 : 5; // Reduced risk penalty for new tokens (opportunities!)
    const volumeRisk = tokenData.volume24h < 1000 ? 40 : tokenData.volume24h < 10000 ? 25 : tokenData.volume24h < 50000 ? 15 : 5;
    const liquidityRisk = tokenData.liquidity < 1000 ? 35 : tokenData.liquidity < 5000 ? 25 : tokenData.liquidity < 20000 ? 15 : 5;
    const marketCapRisk = tokenData.marketCap < 100000 ? 30 : tokenData.marketCap < 1000000 ? 15 : 0;
    const priceVolatilityRisk = Math.abs(tokenData.priceChange1h) > 20 ? 25 : Math.abs(tokenData.priceChange1h) > 10 ? 15 : 5;
    const buySellRisk = tokenData.buySellRatio < 0.2 ? 25 : tokenData.buySellRatio < 0.4 ? 15 : tokenData.buySellRatio > 0.7 ? 5 : 10;
    const riskScore = Math.min(100, ageRisk + volumeRisk + liquidityRisk + marketCapRisk + priceVolatilityRisk + buySellRisk);

    // Enhanced profitability prediction using real market indicators
    const volumeIndicator = Math.min(35, (tokenData.volume24h / 100000) * 35); // Adjusted for lower volumes
    const liquidityIndicator = Math.min(20, (tokenData.liquidity / 50000) * 20); // Adjusted for lower liquidity
    const priceAction = tokenData.priceChange24h > 0 ? Math.min(35, tokenData.priceChange24h * 1.5) : Math.max(-10, tokenData.priceChange24h * 0.5);
    const transactionActivity = Math.min(20, (tokenData.transactions24h / 1000) * 20);
    const buySellIndicator = tokenData.buySellRatio > 0.6 ? 20 : tokenData.buySellRatio > 0.4 ? 12 : 5;
    const earlyOpportunityBonus = tokenData.isNew && tokenData.volume24h < 10000 ? 15 : 0; // Bonus for early finds
    const profitability = volumeIndicator + liquidityIndicator + priceAction + transactionActivity + buySellIndicator + earlyOpportunityBonus;

    // Overall score calculation with weighted factors
    const overallScore = (
      technicalScore * 0.25 +
      liquidityScore * 0.20 +
      socialSentiment * 0.15 +
      (100 - riskScore) * 0.25 +
      profitability * 0.15
    );

    // AI recommendation logic
    let recommendation: 'BUY' | 'HOLD' | 'AVOID' = 'AVOID';
    let confidence = Math.random() * 100;

    // More aggressive but careful recommendations for low liquidity opportunities
    if (overallScore >= adaptiveThreshold && riskScore < 70) {
      recommendation = 'BUY';
      confidence = Math.min(95, overallScore * 0.9 + Math.random() * 15);
    } else if (overallScore >= 50 && riskScore < 85) {
      recommendation = 'HOLD';
      confidence = Math.min(80, overallScore * 0.7 + Math.random() * 25);
    } else if (tokenData.isNew && overallScore >= 40 && riskScore < 90) {
      // Special consideration for new tokens with potential
      recommendation = 'HOLD';
      confidence = Math.min(70, overallScore * 0.6 + Math.random() * 20);
    }

    return {
      profitability,
      riskScore,
      liquidityScore,
      socialSentiment,
      technicalScore,
      overallScore,
      recommendation,
      confidence
    };
  }, [adaptiveThreshold, getOpenAIAnalysis]);

  // Fetch real tokens from DexScreener
  const fetchRealTokens = useCallback(async (): Promise<void> => {
    if (!dexScreenerEnabled) return;
    
    try {
      // Alternate between trending and new tokens - 100% REAL DATA ONLY
      const shouldFetchNew = Math.random() > 0.5;
      const tokens = shouldFetchNew ? await fetchNewTokens() : await fetchTrendingTokens();
      
      if (tokens.length > 0) {
        const enhancedTokens = tokens.map(convertToInternalFormat);
        setDexScreenerTokens(prev => {
          // Merge new tokens with existing ones, avoiding duplicates
          const existing = new Set(prev.map(t => t.tokenAddress));
          const newTokens = enhancedTokens.filter(t => !existing.has(t.tokenAddress));
          return [...newTokens, ...prev].slice(0, 100); // Keep last 100 REAL tokens
        });
        setLastDexScreenerFetch(new Date());
        console.log(`✅ Fetched ${enhancedTokens.length} REAL tokens from DexScreener`);
      }
    } catch (error) {
      console.error('❌ Error fetching REAL tokens from DexScreener:', error);
    }
  }, [fetchTrendingTokens, fetchNewTokens, convertToInternalFormat, dexScreenerEnabled]);

  // Generate token analysis using real or simulated data
  const generateNewToken = useCallback(async (): Promise<ScanResult> => {
    // ENFORCE 100% REAL DexScreener data - ZERO simulated tokens allowed
    if (!dexScreenerEnabled || dexScreenerTokens.length === 0) {
      // Force fetch if no real tokens available
      await fetchRealTokens();
      if (dexScreenerTokens.length === 0) {
        throw new Error('❌ NO REAL DexScreener tokens available - waiting for LIVE data');
      }
    }

    // ALWAYS use REAL DexScreener token (100% REAL DATA GUARANTEED)
    const randomToken = dexScreenerTokens[Math.floor(Math.random() * dexScreenerTokens.length)];
    const tokenData = randomToken;

    console.log(`🔍 Analyzing REAL token: ${tokenData.symbol} (${tokenData.tokenAddress})`);

    const analysis = await analyzeToken(tokenData);

    return {
      ...tokenData,
      analysis
    };
  }, [analyzeToken, dexScreenerTokens, dexScreenerEnabled, fetchRealTokens]);

  // Fetch real tokens periodically
  useEffect(() => {
    if (!dexScreenerEnabled) return;
    
    // Initial fetch of REAL tokens
    fetchRealTokens();
    
    // Fetch new REAL tokens every 8 seconds for ultra-fast LIVE data updates
    const interval = setInterval(fetchRealTokens, 8000);
    return () => clearInterval(interval);
  }, [fetchRealTokens, dexScreenerEnabled]);

  // Update success rate based on recent performance
  useEffect(() => {
    const successfulScans = recentScans.filter(scan => 
      scan.analysis.recommendation === 'BUY' && scan.analysis.confidence > 70
    ).length;
    
    if (recentScans.length > 0) {
      setSuccessRate(successfulScans / recentScans.length);
    }
  }, [recentScans]);

  // Trigger AI adaptation periodically
  useEffect(() => {
    const adaptationInterval = setInterval(() => {
      if (recentScans.length >= 10) {
        adaptAIParameters();
      }
    }, 30000); // Adapt every 30 seconds

    return () => clearInterval(adaptationInterval);
  }, [adaptAIParameters, recentScans.length]);

  return {
    scanningSpeed,
    adaptiveThreshold,
    successRate,
    isLearning,
    generateNewToken,
    analyzeToken,
    recentScans,
    setRecentScans,
    dexScreenerTokens,
    dexScreenerLoading,
    dexScreenerError,
    lastDexScreenerFetch,
    dexScreenerEnabled,
    setDexScreenerEnabled
  };
};