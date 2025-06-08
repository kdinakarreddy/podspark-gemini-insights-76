
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MessageCircle, Send, Bot, User, Lightbulb, Clock, Users } from 'lucide-react';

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
      content: "🎙️ Welcome to Q&A Mode! I'm your podcast assistant. I can help you understand the content, find specific information, and provide insights based on what was actually discussed. What would you like to know?",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const generateAdvancedResponse = (question: string): string => {
    const q = question.toLowerCase();
    const transcriptText = transcription.toLowerCase();
    const words = transcription.split(' ');
    
    // If no transcription is available
    if (!transcription || transcription.trim().length === 0) {
      return "I don't have any transcript content to analyze yet. Please upload and transcribe an audio file first.";
    }

    // Enhanced summary requests
    if (q.includes('summary') || q.includes('summarize') || q.includes('overview')) {
      const sentences = transcription.split(/[.!?]+/).filter(s => s.trim().length > 15);
      const keyPoints = sentences.slice(0, 4).map((point, i) => `${i + 1}. ${point.trim()}`).join('\n\n');
      const topics = analysis?.topics?.map(t => t.name).join(', ') || 'various topics';
      
      return `📝 **Podcast Summary:**\n\nThis episode covers ${topics} with ${analysis?.speakers || 1} speaker(s) over approximately ${analysis?.duration || 'unknown duration'}.\n\n**Key Points:**\n${keyPoints}\n\n**Overall Sentiment:** ${analysis?.sentiment?.overall || 'Mixed'}`;
    }
    
    // Enhanced topic analysis
    if (q.includes('topic') || q.includes('theme') || q.includes('discuss') || q.includes('cover')) {
      if (analysis?.topics && analysis.topics.length > 0) {
        const topicDetails = analysis.topics.map((t, i) => 
          `${i + 1}. **${t.name}** (${t.confidence}% confidence)\n   └ Mentioned around ${t.timestamp || 'various times'}`
        ).join('\n\n');
        return `🎯 **Main Topics Discussed:**\n\n${topicDetails}\n\nThese topics were identified based on the actual conversation flow and emphasis in the podcast.`;
      }
      return "I couldn't identify specific topics from the transcript. The discussion may be too brief or cover very general themes.";
    }
    
    // Key insights and takeaways
    if (q.includes('key') || q.includes('important') || q.includes('takeaway') || q.includes('insight')) {
      const sentences = transcription.split(/[.!?]+/).filter(s => s.trim().length > 20);
      const insights = sentences
        .filter(s => s.toLowerCase().includes('important') || s.toLowerCase().includes('key') || s.toLowerCase().includes('should'))
        .slice(0, 3);
      
      if (insights.length > 0) {
        const formattedInsights = insights.map((insight, i) => `💡 ${insight.trim()}`).join('\n\n');
        return `🔑 **Key Insights & Takeaways:**\n\n${formattedInsights}`;
      } else {
        const generalPoints = sentences.slice(0, 3).map((point, i) => `• ${point.trim()}`).join('\n');
        return `📋 **Main Points from the Discussion:**\n\n${generalPoints}`;
      }
    }
    
    // Time and duration questions
    if (q.includes('long') || q.includes('duration') || q.includes('time')) {
      const duration = analysis?.duration || 'unknown';
      const wordCount = words.length;
      const avgWPM = Math.round(wordCount / (parseInt(duration) || 1));
      return `⏱️ **Podcast Duration & Timing:**\n\n• Duration: ${duration}\n• Word count: ~${wordCount} words\n• Speaking pace: ~${avgWPM} words per minute\n• Speakers: ${analysis?.speakers || 1}`;
    }
    
    // Sentiment and tone questions
    if (q.includes('feel') || q.includes('tone') || q.includes('mood') || q.includes('sentiment')) {
      const sentiment = analysis?.sentiment;
      if (sentiment) {
        return `😊 **Sentiment & Tone Analysis:**\n\n• Overall sentiment: ${sentiment.overall} (${Math.round(sentiment.score * 100)}% confidence)\n• Emotional tone: ${sentiment.emotions?.join(', ') || 'Neutral'}\n\nThe conversation maintains a ${sentiment.overall.toLowerCase()} tone throughout the discussion.`;
      }
      return "The overall tone appears neutral based on the content analysis.";
    }
    
    // Quote and specific content search
    if (q.includes('quote') || q.includes('said') || q.includes('mention')) {
      const searchTerms = q.split(' ').filter(word => word.length > 3 && !['quote', 'said', 'mention', 'what', 'they'].includes(word));
      
      for (const term of searchTerms) {
        if (transcriptText.includes(term)) {
          const sentences = transcription.split(/[.!?]+/);
          const relevantQuotes = sentences
            .filter(sentence => sentence.toLowerCase().includes(term))
            .slice(0, 2)
            .map(quote => `"${quote.trim()}"`);
          
          if (relevantQuotes.length > 0) {
            return `💬 **Relevant Quotes:**\n\n${relevantQuotes.join('\n\n')}\n\nThese excerpts contain references to "${term}" from the podcast.`;
          }
        }
      }
      return `I couldn't find specific quotes related to "${searchTerms.join(', ')}" in the transcript.`;
    }
    
    // General content search with context
    const searchWords = q.split(' ').filter(word => word.length > 3);
    let foundContext = false;
    
    for (const word of searchWords) {
      if (transcriptText.includes(word)) {
        const sentences = transcription.split(/[.!?]+/);
        const contextSentences = sentences.filter(sentence => 
          sentence.toLowerCase().includes(word)
        ).slice(0, 2);
        
        if (contextSentences.length > 0) {
          foundContext = true;
          return `🔍 **Found relevant content about "${word}":**\n\n${contextSentences.map(s => `• ${s.trim()}`).join('\n\n')}\n\nThis information comes directly from the podcast transcript.`;
        }
      }
    }
    
    // Enhanced default response with suggestions
    if (!foundContext) {
      return `❓ I couldn't find specific information about "${question}" in this podcast transcript.\n\n💡 **Try asking about:**\n• Main topics or themes\n• Key takeaways or insights\n• Overall summary\n• Specific concepts mentioned\n• Duration and speakers\n\nOr rephrase your question to focus on what was actually discussed in the episode.`;
    }
    
    return "I'm not sure how to help with that question. Could you try rephrasing it?";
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
    const currentQuestion = inputValue;
    setInputValue('');
    setIsLoading(true);

    // Simulate processing with realistic delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: generateAdvancedResponse(currentQuestion),
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
      setIsLoading(false);
    }, 1200);
  };

  const handleSuggestedQuestion = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Dynamic suggested questions based on available content
  const getSuggestedQuestions = () => {
    const base = ["What are the main topics?", "Give me a summary"];
    
    if (analysis?.topics?.length > 0) {
      base.push("What insights were shared?");
    }
    
    if (analysis?.sentiment) {
      base.push("What's the overall tone?");
    }
    
    base.push("How long is this podcast?");
    
    return base.slice(0, 4);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          🤖 Enhanced Q&A Assistant
        </CardTitle>
        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{analysis?.duration || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{analysis?.speakers || 1} speaker(s)</span>
          </div>
          <div className="flex items-center gap-1">
            <Lightbulb className="h-4 w-4" />
            <span>{analysis?.topics?.length || 0} topics identified</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Chat Messages */}
          <div className="h-72 overflow-y-auto space-y-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`flex gap-2 max-w-[85%] ${
                    message.type === 'user' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-purple-600 text-white'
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
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border shadow-sm'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">
                      {message.content}
                    </div>
                    <div className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border p-3 rounded-lg shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Analyzing...</span>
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
              placeholder="Ask about topics, insights, quotes, duration, or anything discussed..."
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

          {/* Enhanced Suggested Questions */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">💡 Quick questions to try:</div>
            <div className="grid grid-cols-2 gap-2">
              {getSuggestedQuestions().map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleSuggestedQuestion(suggestion)}
                  disabled={isLoading}
                  className="text-xs justify-start h-auto py-2 px-3 text-left whitespace-normal"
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
