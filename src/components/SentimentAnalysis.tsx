
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Heart, Frown, Meh, BarChart3, FileText, TrendingUp } from 'lucide-react';
import { SentimentSummary, analyzeTranscriptSentiment } from '@/utils/sentimentAnalysis';

interface SentimentAnalysisProps {
  transcription: string;
}

export const SentimentAnalysis: React.FC<SentimentAnalysisProps> = ({ transcription }) => {
  const [viewMode, setViewMode] = useState<'transcript' | 'sentiment'>('sentiment');
  const [sentimentData] = useState<SentimentSummary>(() => analyzeTranscriptSentiment(transcription));

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
      case 'negative': return 'text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      default: return 'text-yellow-700 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <Heart className="w-4 h-4" />;
      case 'negative': return <Frown className="w-4 h-4" />;
      default: return <Meh className="w-4 h-4" />;
    }
  };

  const pieData = [
    { name: 'Positive', value: sentimentData.distribution.positive, color: '#22c55e' },
    { name: 'Negative', value: sentimentData.distribution.negative, color: '#ef4444' },
    { name: 'Neutral', value: sentimentData.distribution.neutral, color: '#eab308' }
  ];

  const lineData = sentimentData.sentenceResults.map((result, index) => ({
    index: index + 1,
    score: result.sentiment === 'positive' ? result.score : 
           result.sentiment === 'negative' ? -result.score : 0,
    sentiment: result.sentiment
  }));

  const chartConfig = {
    positive: { label: 'Positive', color: '#22c55e' },
    negative: { label: 'Negative', color: '#ef4444' },
    neutral: { label: 'Neutral', color: '#eab308' }
  };

  return (
    <div className="space-y-6">
      {/* Overall Sentiment Summary */}
      <Card className="aurora-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            <span className="gradient-text">Overall Sentiment Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${getSentimentColor(sentimentData.overall)}`}>
                {getSentimentIcon(sentimentData.overall)}
                Overall: {sentimentData.overall.charAt(0).toUpperCase() + sentimentData.overall.slice(1)}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                Confidence: {Math.round(sentimentData.overallScore * 100)}%
              </p>
            </div>
            
            <div className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="text-2xl font-bold text-green-600">{sentimentData.distribution.positive}%</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Positive Sentiment</p>
            </div>
            
            <div className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
              <div className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                {sentimentData.sentenceResults.length} Sentences
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Analyzed</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pie Chart */}
            <div className="bg-white dark:bg-gray-900/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4 text-center">Sentiment Distribution</h3>
              <ChartContainer config={chartConfig} className="h-[200px]">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip 
                    content={<ChartTooltipContent formatter={(value) => [`${value}%`, 'Percentage']} />} 
                  />
                </PieChart>
              </ChartContainer>
            </div>

            {/* Bar Chart */}
            <div className="bg-white dark:bg-gray-900/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold mb-4 text-center">Sentiment Breakdown</h3>
              <ChartContainer config={chartConfig} className="h-[200px]">
                <BarChart data={pieData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Bar dataKey="value" fill="#8884d8">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                  <ChartTooltip 
                    content={<ChartTooltipContent formatter={(value) => [`${value}%`, 'Percentage']} />} 
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Toggle View Controls */}
      <div className="flex justify-center gap-2">
        <Button
          variant={viewMode === 'transcript' ? 'default' : 'outline'}
          onClick={() => setViewMode('transcript')}
          className="transition-all duration-300 hover:scale-105"
        >
          <FileText className="w-4 h-4 mr-2" />
          Transcript View
        </Button>
        <Button
          variant={viewMode === 'sentiment' ? 'default' : 'outline'}
          onClick={() => setViewMode('sentiment')}
          className="transition-all duration-300 hover:scale-105"
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Sentiment View
        </Button>
      </div>

      {/* Content Display */}
      <Card className="neon-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {viewMode === 'transcript' ? (
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            ) : (
              <BarChart3 className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            )}
            <span className="gradient-text">
              {viewMode === 'transcript' ? 'Original Transcript' : 'Sentiment Analysis Results'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 overflow-y-auto space-y-3">
            {viewMode === 'transcript' ? (
              <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {transcription}
              </div>
            ) : (
              <div className="space-y-3">
                {sentimentData.sentenceResults.map((result, index) => (
                  <Tooltip key={index}>
                    <TooltipTrigger asChild>
                      <div 
                        className={`p-3 rounded-lg border-l-4 transition-all duration-300 hover:shadow-md cursor-pointer ${
                          result.sentiment === 'positive' 
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30' 
                            : result.sentiment === 'negative'
                            ? 'border-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30'
                            : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                            {result.text}
                          </p>
                          <Badge 
                            variant="outline" 
                            className={`flex items-center gap-1 ${getSentimentColor(result.sentiment)}`}
                          >
                            {getSentimentIcon(result.sentiment)}
                            {result.sentiment}
                          </Badge>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <p><strong>Sentiment:</strong> {result.sentiment}</p>
                        <p><strong>Confidence:</strong> {Math.round(result.confidence * 100)}%</p>
                        <p><strong>Score:</strong> {result.score.toFixed(2)}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sentiment Timeline */}
      {viewMode === 'sentiment' && (
        <Card className="float-animation">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <span className="gradient-text">Sentiment Flow Throughout Podcast</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[250px]">
              <LineChart data={lineData}>
                <XAxis 
                  dataKey="index" 
                  label={{ value: 'Sentence Number', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  domain={[-1, 1]}
                  label={{ value: 'Sentiment Score', angle: -90, position: 'insideLeft' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                  dot={{ fill: '#8884d8', strokeWidth: 2, r: 3 }}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent 
                    formatter={(value, name) => [
                      `${Number(value).toFixed(2)}`, 
                      'Sentiment Score'
                    ]} 
                  />} 
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
