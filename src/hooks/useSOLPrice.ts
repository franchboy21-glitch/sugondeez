import { useState, useEffect } from 'react';

export const useSOLPrice = () => {
  const [solPrice, setSOLPrice] = useState<number>(180); // Default SOL price in USD
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // Simulate SOL price updates (in production, you'd fetch from an API like CoinGecko)
    const updatePrice = () => {
      // Simulate price fluctuations around $180
      const basePrice = 180;
      const fluctuation = (Math.random() - 0.5) * 20; // ±$10 fluctuation
      setSOLPrice(basePrice + fluctuation);
    };

    updatePrice();
    
    // Update price every 30 seconds
    const interval = setInterval(updatePrice, 30000);
    return () => clearInterval(interval);
  }, []);

  const convertSOLToUSD = (solAmount: number): number => {
    return solAmount * solPrice;
  };

  const convertUSDToSOL = (usdAmount: number): number => {
    return usdAmount / solPrice;
  };

  return {
    solPrice,
    loading,
    convertSOLToUSD,
    convertUSDToSOL
  };
};