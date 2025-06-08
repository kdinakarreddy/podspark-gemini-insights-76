
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Clock, Users, Lightbulb, FileText, MessageSquare } from 'lucide-react';
import { SentimentAnalysis } from './SentimentAnalysis';

interface ContentAnalysisProps {
  analysis: {
    topics: Array<{
      name: string;
      confidence: number;
      timestamp: string;
    }>;
    sentiment: {
      overall: string;
      score: number;
      emotions: string[];
    };
    summary: string;
    keyInsights: string[];
    duration: string;
    speakers: number;
  };
  transcription: string;
}

export const ContentAnalysis: React.FC<ContentAnalysisProps> = ({ analysis, transcription }) => {
  // Convert transcript to bullet points
  const formatTranscriptToBullets = (text: string) => {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    return sentences.map(sentence => sentence.trim()).slice(0, 8); // Limit to 8 main points
  };

  // Generate natural summary
  const generateNaturalSummary = (text: string, analysisData: any) => {
    const topics = analysisData.topics.map(t => t.name.toLowerCase()).join(', ');
    const sentiment = analysisData.sentiment.overall.toLowerCase();
    
    if (topics) {
      return `This podcast explores ${topics} with a ${sentiment} tone. The discussion covers various insights and perspectives on these topics, providing listeners with valuable information and different viewpoints.`;
    }
    
    return `This podcast presents an engaging discussion with valuable insights and information for listeners. The conversation maintains a ${sentiment} tone throughout the episode.`;
  };

  const bulletPoints = formatTranscriptToBullets(transcription);
  const naturalSummary = generateNaturalSummary(transcription, analysis);

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-blue-600" />
              <div>
                <div className="text-2xl font-bold">{analysis.duration}</div>
                <div className="text-xs text-gray-500">Duration</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Users className="h-4 w-4 text-green-600" />
              <div>
                <div className="text-2xl font-bold">{analysis.speakers}</div>
                <div className="text-xs text-gray-500">Speakers</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-purple-600" />
              <div>
                <div className="text-2xl font-bold">{analysis.topics.length}</div>
                <div className="text-xs text-gray-500">Topics</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold">{bulletPoints.length}</div>
                <div className="text-xs text-gray-500">Key Points</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Analysis Section */}
      <SentimentAnalysis transcription={transcription} />

      {/* Transcript in Bullet Points */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            🎧 Transcript (Bullet Points)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {bulletPoints.map((point, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-blue-600 font-bold mt-1">•</span>
                <span className="text-gray-700 dark:text-gray-300">{point}.</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Natural Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            🧠 Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{naturalSummary}</p>
        </CardContent>
      </Card>

      {/* Main Topics */}
      <Card>
        <CardHeader>
          <CardTitle>📌 Main Topics Covered</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {analysis.topics.map((topic, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-green-600 font-bold mt-1">•</span>
                <span className="text-gray-700 dark:text-gray-300 font-medium">{topic.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
