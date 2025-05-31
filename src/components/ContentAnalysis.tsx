
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Clock, Users, Lightbulb } from 'lucide-react';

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
}

export const ContentAnalysis: React.FC<ContentAnalysisProps> = ({ analysis }) => {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive': return 'bg-green-100 text-green-800';
      case 'negative': return 'bg-red-100 text-red-800';
      case 'neutral': return 'bg-gray-100 text-gray-800';
      default: return 'bg-blue-100 text-blue-800';
    }
  };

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
                <div className="text-2xl font-bold">{analysis.keyInsights.length}</div>
                <div className="text-xs text-gray-500">Insights</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Topics */}
      <Card>
        <CardHeader>
          <CardTitle>Key Topics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analysis.topics.map((topic, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium">{topic.name}</div>
                  <div className="text-sm text-gray-500">@ {topic.timestamp}</div>
                </div>
                <Badge variant="secondary">
                  {topic.confidence}% confidence
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sentiment Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Sentiment Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-sm font-medium">Overall Sentiment:</div>
              <Badge className={getSentimentColor(analysis.sentiment.overall)}>
                {analysis.sentiment.overall}
              </Badge>
              <div className="text-sm text-gray-500">
                Score: {(analysis.sentiment.score * 100).toFixed(0)}%
              </div>
            </div>
            
            <div>
              <div className="text-sm font-medium mb-2">Detected Emotions:</div>
              <div className="flex flex-wrap gap-2">
                {analysis.sentiment.emotions.map((emotion, index) => (
                  <Badge key={index} variant="outline">
                    {emotion}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle>AI Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
        </CardContent>
      </Card>

      {/* Key Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.keyInsights.map((insight, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-gray-700">{insight}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};
