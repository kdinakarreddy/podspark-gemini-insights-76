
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
    
    if (q.includes('summary') || q.includes('summarize')) {
      return analysis?.summary || "This podcast discusses AI in education with key insights about adaptive learning, personalized tutoring systems, and implementation challenges.";
    }
    
    if (q.includes('topic') || q.includes('about')) {
      const topics = analysis?.topics?.map(t => t.name).join(', ') || 'AI in Education, Adaptive Learning, Educational Technology';
      return `The main topics covered include: ${topics}. These represent the core themes discussed throughout the conversation.`;
    }
    
    if (q.includes('sentiment') || q.includes('tone')) {
      return `The overall sentiment of this podcast is ${analysis?.sentiment?.overall || 'positive'}, with emotions including ${analysis?.sentiment?.emotions?.join(', ') || 'excitement and optimism'}. The discussion maintains an informative and engaging tone throughout.`;
    }
    
    if (q.includes('insight') || q.includes('key point')) {
      const insights = analysis?.keyInsights || [];
      return insights.length > 0 
        ? `Key insights from the podcast:\n${insights.map((insight, i) => `${i + 1}. ${insight}`).join('\n')}`
        : "The key insights focus on how AI is transforming education through personalized learning and adaptive technologies.";
    }
    
    if (q.includes('speaker') || q.includes('guest')) {
      return "The podcast features the host and Dr. Sarah Chen, a leading researcher in educational technology, discussing AI applications in education.";
    }
    
    if (q.includes('challenge') || q.includes('problem')) {
      return "The main challenges discussed include data privacy concerns, addressing the digital divide, training teachers to use AI tools effectively, and ensuring that AI enhances rather than replaces human connection in education.";
    }
    
    return "Based on the podcast content, I can help you with questions about the topics discussed, key insights, speaker opinions, or specific segments. Try asking about the main themes, challenges mentioned, or for a summary of specific parts.";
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
                "What challenges were mentioned?",
                "Who were the speakers?"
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
