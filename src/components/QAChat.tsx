import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, Bot, User } from 'lucide-react';

interface QAChatProps {
  transcription: string;
  analysis: any;
}

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export const QAChat: React.FC<QAChatProps> = ({ transcription, analysis }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi! I've analyzed your podcast. Ask me anything about the content, topics discussed, or get specific insights from the conversation.",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generateResponse = (question: string): string => {
    const q = question.toLowerCase();
    const transcriptText = transcription.toLowerCase();
    
    // If no transcription is available
    if (!transcription || transcription.trim().length === 0) {
      return "I don't have any transcript content to analyze yet. Please upload and process an audio file first.";
    }

    // Summary requests
    if (q.includes('summary') || q.includes('summarize') || q.includes('about')) {
      if (analysis?.summary) {
        return `Here's a summary of the podcast:\n\n${analysis.summary}`;
      }
      // Generate summary from transcript
      const sentences = transcription.split(/[.!?]+/).filter(s => s.trim().length > 20);
      const keySentences = sentences.slice(0, 3).join('. ') + '.';
      return `Based on the transcript, here's what the podcast covers:\n\n${keySentences}`;
    }
    
    // Topic requests
    if (q.includes('topic') || q.includes('main theme') || q.includes('discuss')) {
      if (analysis?.topics && analysis.topics.length > 0) {
        const topicList = analysis.topics.map(t => `• ${t.name} (mentioned at ${t.timestamp})`).join('\n');
        return `The main topics discussed in this podcast are:\n\n${topicList}`;
      }
      return "Based on the transcript, I can see various topics are discussed, but I need to analyze the content more deeply to identify specific themes.";
    }
    
    // Sentiment/tone requests
    if (q.includes('sentiment') || q.includes('tone') || q.includes('mood')) {
      if (analysis?.sentiment) {
        return `The overall sentiment of this podcast is ${analysis.sentiment.overall} with a confidence score of ${Math.round(analysis.sentiment.score * 100)}%. The detected emotions include: ${analysis.sentiment.emotions.join(', ')}.`;
      }
      return "I can analyze the sentiment, but I need more detailed analysis data to provide accurate emotional insights.";
    }
    
    // Key insights requests
    if (q.includes('insight') || q.includes('key point') || q.includes('important') || q.includes('takeaway')) {
      if (analysis?.keyInsights && analysis.keyInsights.length > 0) {
        return `Here are the key insights from the podcast:\n\n${analysis.keyInsights.map((insight, i) => `${i + 1}. ${insight}`).join('\n')}`;
      }
      return "The key insights would require deeper analysis of the transcript content. I can provide a summary instead if that would be helpful.";
    }
    
    // Speaker-related questions
    if (q.includes('speaker') || q.includes('host') || q.includes('guest') || q.includes('who')) {
      const speakerCount = analysis?.speakers || 1;
      return `Based on the analysis, this podcast appears to have ${speakerCount} speaker${speakerCount > 1 ? 's' : ''}. For more specific speaker information, I would need the transcript to include speaker labels.`;
    }
    
    // Duration questions
    if (q.includes('long') || q.includes('duration') || q.includes('time')) {
      const duration = analysis?.duration || 'unknown';
      return `The podcast duration is approximately ${duration}.`;
    }
    
    // Search for specific keywords in transcript
    if (q.includes('mention') || q.includes('talk about') || q.includes('say about')) {
      // Extract the search term
      const searchTerms = q.split(/mention|talk about|say about/)[1]?.trim();
      if (searchTerms && transcriptText.includes(searchTerms)) {
        // Find sentences containing the search term
        const sentences = transcription.split(/[.!?]+/);
        const relevantSentences = sentences.filter(sentence => 
          sentence.toLowerCase().includes(searchTerms)
        ).slice(0, 2);
        
        if (relevantSentences.length > 0) {
          return `Here's what was mentioned about "${searchTerms}":\n\n${relevantSentences.join('. ')}.`;
        }
      }
      return `I couldn't find specific mentions of that topic in the current transcript.`;
    }
    
    // General content search
    const searchWords = q.split(' ').filter(word => word.length > 3);
    for (const word of searchWords) {
      if (transcriptText.includes(word)) {
        const sentences = transcription.split(/[.!?]+/);
        const relevantSentence = sentences.find(sentence => 
          sentence.toLowerCase().includes(word)
        );
        if (relevantSentence) {
          return `I found this relevant information: "${relevantSentence.trim()}."`;
        }
      }
    }
    
    // Default response when no specific match is found
    return "The information you're looking for is not available in the current podcast transcript. Try asking about the main topics, summary, or use more specific keywords from the content.";
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Simulate AI processing
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: generateResponse(inputValue),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Ask Questions About This Podcast
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Chat Messages */}
          <div className="h-64 overflow-y-auto space-y-3 p-4 bg-gray-50 rounded-lg">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`flex gap-2 max-w-[80%] ${
                    message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-600 text-white'
                    }`}
                  >
                    {message.type === 'user' ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                  <div
                    className={`p-3 rounded-lg ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-800 border'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">
                      {message.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-gray-600 text-white flex items-center justify-center">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-white text-gray-800 border p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about topics, speakers, insights, or get a summary..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>

          {/* Suggested Questions */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Suggested questions:</div>
            <div className="flex flex-wrap gap-2">
              {[
                "Summarize the main discussion",
                "What topics were covered?",
                "What was the overall tone?",
                "What are the key insights?"
              ].map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => setInputValue(suggestion)}
                  disabled={isLoading}
                  className="text-xs"
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
