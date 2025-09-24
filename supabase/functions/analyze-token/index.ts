const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

interface TokenData {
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
  tokenAddress: string;
  pairAddress: string;
  dexUrl: string;
}

interface OpenAIAnalysis {
  profitabilityScore: number;
  riskAssessment: number;
  marketSentiment: number;
  technicalAnalysis: number;
  recommendation: 'BUY' | 'HOLD' | 'AVOID';
  confidence: number;
  reasoning: string;
}

Deno.serve(async (req: Request) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response(null, {
        status: 200,
        headers: corsHeaders,
      });
    }

    if (req.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        {
          status: 405,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { tokenData }: { tokenData: TokenData } = await req.json();

    if (!tokenData) {
      return new Response(
        JSON.stringify({ error: "Token data is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      // Return fallback analysis when API key is not configured
      const fallbackAnalysis = {
        profitabilityScore: Math.random() * 100,
        riskAssessment: Math.random() * 100,
        marketSentiment: Math.random() * 100,
        technicalAnalysis: Math.random() * 100,
        recommendation: 'HOLD' as const,
        confidence: 50,
        reasoning: "OpenAI API key not configured, using fallback analysis",
        overallScore: 50,
        liquidityScore: Math.min(100, (tokenData.volume24h / tokenData.marketCap) * 1000),
        timestamp: new Date().toISOString()
      };

      return new Response(
        JSON.stringify({
          success: true,
          analysis: fallbackAnalysis,
          tokenData,
          fallback: true
        }),
        {
         status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Create a comprehensive prompt for token analysis
    const analysisPrompt = `
You are an expert cryptocurrency analyst specializing in meme coins and new token launches on Solana. You have access to REAL-TIME DexScreener data from the live Solana blockchain. This is NOT simulated data - these are REAL tokens with REAL trading activity. Analyze the following LIVE token data and provide a comprehensive assessment:

REAL TOKEN INFORMATION (Live from DexScreener):
- Symbol: ${tokenData.symbol}
- Name: ${tokenData.name}
- LIVE Price: $${tokenData.price}
- REAL 24h Volume: $${tokenData.volume24h.toLocaleString()}
- ACTUAL Market Cap: $${tokenData.marketCap.toLocaleString()}
- REAL Liquidity: $${tokenData.liquidity.toLocaleString()}
- LIVE 24h Price Change: ${tokenData.priceChange24h.toFixed(2)}%
- LIVE 1h Price Change: ${tokenData.priceChange1h.toFixed(2)}%
- LIVE 5m Price Change: ${tokenData.priceChange5m.toFixed(2)}%
- REAL 24h Transactions: ${tokenData.transactions24h}
- ACTUAL Buy/Sell Ratio: ${(tokenData.buySellRatio * 100).toFixed(1)}% buys
- Is New Token: ${tokenData.isNew ? 'Yes' : 'No'}
- REAL Token Address: ${tokenData.tokenAddress}
- LIVE DexScreener URL: ${tokenData.dexUrl}

This is REAL MARKET DATA from the Solana blockchain. Please analyze this LIVE token and provide scores (0-100) for:
1. Profitability Potential (based on REAL volume, liquidity, price action, and transaction activity)
2. Risk Assessment (higher score = higher risk, consider ACTUAL liquidity, volatility, age)
3. Market Sentiment (based on REAL token metrics, buy/sell ratio, and LIVE price action)
4. Technical Analysis (REAL volume/market cap ratios, ACTUAL liquidity depth, LIVE transaction patterns)

Also provide:
- Overall Recommendation: BUY, HOLD, or AVOID
- Confidence Level (0-100) - be confident in your analysis of this REAL data
- Brief reasoning for your recommendation based on REAL market metrics

Respond in JSON format:
{
  "profitabilityScore": number,
  "riskAssessment": number,
  "marketSentiment": number,
  "technicalAnalysis": number,
  "recommendation": "BUY" | "HOLD" | "AVOID",
  "confidence": number,
  "reasoning": "brief explanation"
}

Focus on practical trading insights for REAL meme coins and new token launches. Consider these LIVE factors:
- REAL Volume to market cap ratio (current: ${(tokenData.volume24h / tokenData.marketCap * 100).toFixed(2)}%)
- ACTUAL Liquidity depth and stability
- LIVE Recent price momentum and volatility
- REAL Transaction activity and buy/sell pressure
- ACTUAL Token age and growth potential
- Name/symbol appeal for meme coin potential in REAL market
- LIVE Market timing and entry opportunities
- This is REAL money and REAL trading opportunities - be thorough and accurate
`;

    // Call OpenAI API
    const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert cryptocurrency analyst. Always respond with valid JSON only."
          },
          {
            role: "user",
            content: analysisPrompt
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
      }),
    });

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.status}`);
    }

    const openaiData = await openaiResponse.json();
    const aiResponse = openaiData.choices[0]?.message?.content;

    if (!aiResponse) {
      throw new Error("No response from OpenAI");
    }

    // Parse the JSON response from OpenAI
    let analysis: OpenAIAnalysis;
    try {
      analysis = JSON.parse(aiResponse);
    } catch (parseError) {
      // Fallback if JSON parsing fails
      console.error("Failed to parse OpenAI response:", aiResponse);
      analysis = {
        profitabilityScore: Math.random() * 100,
        riskAssessment: Math.random() * 100,
        marketSentiment: Math.random() * 100,
        technicalAnalysis: Math.random() * 100,
        recommendation: 'HOLD',
        confidence: 50,
        reasoning: "Analysis failed, using fallback scoring"
      };
    }

    // Enhance the analysis with additional computed metrics
    const enhancedAnalysis = {
      ...analysis,
      overallScore: (
        analysis.profitabilityScore * 0.3 +
        (100 - analysis.riskAssessment) * 0.25 +
        analysis.marketSentiment * 0.2 +
        analysis.technicalAnalysis * 0.25
      ),
      liquidityScore: Math.min(100, (tokenData.liquidity / 10000) * 20 + (tokenData.volume24h / tokenData.marketCap) * 1000),
      volumeToMarketCapRatio: tokenData.volume24h / tokenData.marketCap,
      liquidityToMarketCapRatio: tokenData.liquidity / tokenData.marketCap,
      isHighVolume: tokenData.volume24h > 50000,
      isHighLiquidity: tokenData.liquidity > 20000,
      priceVolatility: Math.abs(tokenData.priceChange1h) + Math.abs(tokenData.priceChange5m),
      buyPressure: tokenData.buySellRatio,
      timestamp: new Date().toISOString()
    };

    return new Response(
      JSON.stringify({
        success: true,
        analysis: enhancedAnalysis,
        tokenData
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );

  } catch (error) {
    console.error("Error in analyze-token function:", error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Internal server error",
        fallbackAnalysis: {
          profitabilityScore: Math.random() * 100,
          riskAssessment: Math.random() * 100,
          marketSentiment: Math.random() * 100,
          technicalAnalysis: Math.random() * 100,
          recommendation: 'HOLD',
          confidence: 30,
          reasoning: "Error occurred, using fallback analysis",
          overallScore: 50,
          liquidityScore: Math.min(100, (tokenData.liquidity / 10000) * 20),
          timestamp: new Date().toISOString()
        }
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});