import { useState, useEffect, useCallback } from 'react';

interface DexScreenerToken {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceNative: string;
  priceUsd: string;
  txns: {
    m5: { buys: number; sells: number };
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  volume: {
    h24: number;
    h6: number;
    h1: number;
    m5: number;
  };
  priceChange: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  liquidity?: {
    usd?: number;
    base?: number;
    quote?: number;
  };
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
}

interface DexScreenerResponse {
  schemaVersion: string;
  pairs: DexScreenerToken[];
}

export const useDexScreener = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  // Fetch trending tokens from DexScreener
  const fetchTrendingTokens = useCallback(async (): Promise<DexScreenerToken[]> => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch REAL trending pairs from DexScreener API - 100% LIVE DATA
      const response = await fetch('https://api.dexscreener.com/latest/dex/tokens/trending', {
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`DexScreener API error: ${response.status}`);
      }

      const data: DexScreenerResponse = await response.json();
      
      // Filter for REAL Solana tokens with ACTUAL trading activity - 100% REAL DATA
      const solanaTokens = data.pairs?.filter(pair => 
        pair.chainId === 'solana' && 
        pair.baseToken.symbol !== 'SOL' &&
        pair.volume.h24 > 10 && // Even lower volume for ultra-early gems
        pair.liquidity?.usd && pair.liquidity.usd > 100 && // Minimal liquidity for real opportunities
        pair.txns.h24 && (pair.txns.h24.buys + pair.txns.h24.sells) > 5 && // Must have REAL transactions
        pair.priceUsd && parseFloat(pair.priceUsd) > 0 // Must have valid price
      )?.sort((a, b) => (b.volume.h24 || 0) - (a.volume.h24 || 0)) || [];

      setLastFetch(new Date());
      return solanaTokens.slice(0, 200); // Return MORE real tokens for maximum variety
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('DexScreener fetch error:', errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch new token launches
  const fetchNewTokens = useCallback(async (): Promise<DexScreenerToken[]> => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch REAL new token launches from DexScreener - 100% LIVE DATA
      const response = await fetch('https://api.dexscreener.com/latest/dex/tokens/new', {
        headers: {
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`DexScreener API error: ${response.status}`);
      }

      const data: DexScreenerResponse = await response.json();
      
      // Filter for REAL new Solana tokens (created in last 72 hours) - 100% REAL DATA
      const now = Date.now();
      const threeDaysAgo = now - (72 * 60 * 60 * 1000);
      
      const newTokens = data.pairs?.filter(pair => 
        pair.chainId === 'solana' && 
        pair.baseToken.symbol !== 'SOL' &&
        pair.pairCreatedAt && 
        pair.pairCreatedAt * 1000 > threeDaysAgo &&
        pair.volume.h24 > 1 && // Ultra-low volume for brand new opportunities
        pair.liquidity?.usd && pair.liquidity.usd > 50 && // Minimal liquidity for new tokens
        pair.priceUsd && parseFloat(pair.priceUsd) > 0 // Must have valid price
      )?.sort((a, b) => (b.pairCreatedAt || 0) - (a.pairCreatedAt || 0)) || [];

      setLastFetch(new Date());
      return newTokens.slice(0, 100); // Return MORE new tokens for maximum opportunities
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('DexScreener new tokens fetch error:', errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Search for specific tokens
  const searchTokens = useCallback(async (query: string): Promise<DexScreenerToken[]> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`https://api.dexscreener.com/latest/dex/search/?q=${encodeURIComponent(query)}`);
      
      if (!response.ok) {
        throw new Error(`DexScreener API error: ${response.status}`);
      }

      const data: DexScreenerResponse = await response.json();
      
      // Filter for Solana tokens
      const solanaTokens = data.pairs?.filter(pair => 
        pair.chainId === 'solana' && 
        pair.baseToken.symbol !== 'SOL'
      ) || [];

      setLastFetch(new Date());
      return solanaTokens.slice(0, 10);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('DexScreener search error:', errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get token details by address
  const getTokenDetails = useCallback(async (tokenAddress: string): Promise<DexScreenerToken | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`);
      
      if (!response.ok) {
        throw new Error(`DexScreener API error: ${response.status}`);
      }

      const data: DexScreenerResponse = await response.json();
      
      // Return the first Solana pair for this token
      const solanaToken = data.pairs?.find(pair => pair.chainId === 'solana');
      
      setLastFetch(new Date());
      return solanaToken || null;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('DexScreener token details error:', errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Convert DexScreener token to our internal format
  const convertToInternalFormat = useCallback((dexToken: DexScreenerToken) => {
    const now = new Date();
    const isNew = dexToken.pairCreatedAt ? 
      (now.getTime() - (dexToken.pairCreatedAt * 1000)) < (24 * 60 * 60 * 1000) : false;

    return {
      tokenAddress: dexToken.baseToken.address,
      symbol: dexToken.baseToken.symbol,
      name: dexToken.baseToken.name,
      price: parseFloat(dexToken.priceUsd) || 0,
      volume24h: dexToken.volume.h24 || 0,
      marketCap: dexToken.marketCap || dexToken.fdv || 0,
      liquidity: dexToken.liquidity?.usd || 0,
      priceChange24h: dexToken.priceChange.h24 || 0,
      priceChange1h: dexToken.priceChange.h1 || 0,
      priceChange5m: dexToken.priceChange.m5 || 0,
      transactions24h: (dexToken.txns.h24?.buys || 0) + (dexToken.txns.h24?.sells || 0),
      buySellRatio: dexToken.txns.h24?.buys && dexToken.txns.h24?.sells ? 
        dexToken.txns.h24.buys / (dexToken.txns.h24.buys + dexToken.txns.h24.sells) : 0.5,
      isNew,
      pairAddress: dexToken.pairAddress,
      dexUrl: dexToken.url,
      createdAt: dexToken.pairCreatedAt ? new Date(dexToken.pairCreatedAt * 1000) : now
    };
  }, []);

  return {
    fetchTrendingTokens,
    fetchNewTokens,
    searchTokens,
    getTokenDetails,
    convertToInternalFormat,
    isLoading,
    error,
    lastFetch
  };
};