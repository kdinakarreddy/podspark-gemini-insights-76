
export interface SentimentResult {
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number;
  confidence: number;
}

export interface SentimentSummary {
  overall: 'positive' | 'negative' | 'neutral';
  overallScore: number;
  distribution: {
    positive: number;
    negative: number;
    neutral: number;
  };
  sentenceResults: SentimentResult[];
}

const positiveWords = [
  'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'awesome', 'brilliant',
  'outstanding', 'superb', 'incredible', 'marvelous', 'perfect', 'beautiful', 'love', 'enjoy',
  'happy', 'pleased', 'delighted', 'thrilled', 'excited', 'success', 'successful', 'achievement',
  'progress', 'improvement', 'benefit', 'advantage', 'opportunity', 'solution', 'helpful',
  'valuable', 'useful', 'effective', 'efficient', 'impressive', 'remarkable', 'exceptional'
];

const negativeWords = [
  'bad', 'terrible', 'awful', 'horrible', 'disappointing', 'frustrating', 'annoying', 'difficult',
  'problem', 'issue', 'challenge', 'concern', 'worry', 'fear', 'risk', 'danger', 'threat',
  'failure', 'mistake', 'error', 'wrong', 'poor', 'weak', 'lacking', 'insufficient', 'inadequate',
  'waste', 'loss', 'decline', 'decrease', 'negative', 'harmful', 'damaging', 'destructive',
  'crisis', 'disaster', 'catastrophe', 'emergency', 'urgent', 'critical', 'serious'
];

const neutralWords = [
  'however', 'although', 'but', 'nevertheless', 'therefore', 'thus', 'consequently', 'meanwhile',
  'furthermore', 'moreover', 'additionally', 'basically', 'essentially', 'generally', 'typically',
  'usually', 'often', 'sometimes', 'perhaps', 'possibly', 'probably', 'likely', 'unlikely'
];

export const analyzeSentiment = (text: string): SentimentResult => {
  const words = text.toLowerCase().split(/\W+/).filter(word => word.length > 2);
  
  let positiveScore = 0;
  let negativeScore = 0;
  let neutralScore = 0;
  
  words.forEach(word => {
    if (positiveWords.includes(word)) positiveScore++;
    if (negativeWords.includes(word)) negativeScore++;
    if (neutralWords.includes(word)) neutralScore++;
  });
  
  const totalScore = positiveScore + negativeScore + neutralScore;
  const normalizedPositive = totalScore > 0 ? positiveScore / totalScore : 0;
  const normalizedNegative = totalScore > 0 ? negativeScore / totalScore : 0;
  
  let sentiment: 'positive' | 'negative' | 'neutral';
  let score: number;
  let confidence: number;
  
  if (positiveScore > negativeScore && positiveScore > 0) {
    sentiment = 'positive';
    score = normalizedPositive;
    confidence = Math.min(0.9, 0.5 + (positiveScore - negativeScore) / words.length);
  } else if (negativeScore > positiveScore && negativeScore > 0) {
    sentiment = 'negative';
    score = normalizedNegative;
    confidence = Math.min(0.9, 0.5 + (negativeScore - positiveScore) / words.length);
  } else {
    sentiment = 'neutral';
    score = 0.5;
    confidence = 0.6;
  }
  
  return {
    text: text.trim(),
    sentiment,
    score,
    confidence
  };
};

export const analyzeTranscriptSentiment = (transcript: string): SentimentSummary => {
  // Split transcript into sentences
  const sentences = transcript
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 10);
  
  const sentenceResults = sentences.map(sentence => analyzeSentiment(sentence));
  
  // Calculate distribution
  const positive = sentenceResults.filter(r => r.sentiment === 'positive').length;
  const negative = sentenceResults.filter(r => r.sentiment === 'negative').length;
  const neutral = sentenceResults.filter(r => r.sentiment === 'neutral').length;
  const total = sentenceResults.length;
  
  const distribution = {
    positive: total > 0 ? Math.round((positive / total) * 100) : 0,
    negative: total > 0 ? Math.round((negative / total) * 100) : 0,
    neutral: total > 0 ? Math.round((neutral / total) * 100) : 0
  };
  
  // Determine overall sentiment
  let overall: 'positive' | 'negative' | 'neutral';
  let overallScore: number;
  
  if (positive > negative && positive > neutral) {
    overall = 'positive';
    overallScore = distribution.positive / 100;
  } else if (negative > positive && negative > neutral) {
    overall = 'negative';
    overallScore = distribution.negative / 100;
  } else {
    overall = 'neutral';
    overallScore = 0.5;
  }
  
  return {
    overall,
    overallScore,
    distribution,
    sentenceResults
  };
};
