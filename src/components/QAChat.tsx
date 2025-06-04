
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
      content: "✅ Q&A Mode: Ask me anything about this podcast! I'll answer based only on the content discussed.",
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
      return "The information you're looking for is not mentioned in this podcast.";
    }

    // Summary/overview requests
    if (q.includes('summary') || q.includes('summarize') || q.includes('about') || q.includes('discuss')) {
      const topics = analysis?.topics?.map(t => t.name).join(', ') || 'various topics';
      return `This podcast discusses ${topics}. The main focus is on the key insights and perspectives shared during the conversation.`;
    }
    
    // Topic requests
    if (q.includes('topic') || q.includes('main theme') || q.includes('cover')) {
      if (analysis?.topics && analysis.topics.length > 0) {
        const topicList = analysis.topics.map(t => `• ${t.name}`).join('\n');
        return `The main topics covered in this podcast are:\n\n${topicList}`;
      }
      return "The information you're looking for is not mentioned in this podcast.";
    }
    
    // Key points/insights requests
    if (q.includes('key') || q.includes('important') || q.includes('main point') || q.includes('takeaway')) {
      // Extract key sentences from transcript
      const sentences = transcription.split(/[.!?]+/).filter(s => s.trim().length > 20);
      const keyPoints = sentences.slice(0, 3).map((point, i) => `• ${point.trim()}`).join('\n');
      
      if (keyPoints) {
        return `The key points discussed are:\n\n${keyPoints}`;
      }
      return "The information you're looking for is not mentioned in this podcast.";
    }
    
    // Specific content search
    const searchWords = q.split(' ').filter(word => word.length > 3);
    for (const word of searchWords) {
      if (transcriptText.includes(word)) {
        // Find relevant sentences
        const sentences = transcription.split(/[.!?]+/);
        const relevantSentences = sentences.filter(sentence => 
          sentence.toLowerCase().includes(word)
        ).slice(0, 2);
        
        if (relevantSentences.length > 0) {
          return `Based on the podcast content: ${relevantSentences.join('. ')}.`;
        }
      }
    }
    
    // Default response when no match is found
    return "The information you're looking for is not mentioned in this podcast.";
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

    // Simulate processing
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
          ✅ Q&A Mode - Ask About This Podcast
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Chat Messages */}
          <div className="h-64 overflow-y-auto space-y-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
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
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border'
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
                  <div className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border p-3 rounded-lg">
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
              placeholder="Ask about the main topics, key points, or specific content..."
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
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">Try asking:</div>
            <div className="flex flex-wrap gap-2">
              {[
                "What are the main topics?",
                "What are the key points?",
                "Give me a summary",
                "What was discussed?"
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
