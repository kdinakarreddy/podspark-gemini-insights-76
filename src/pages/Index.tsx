import React, { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AudioUpload } from '@/components/AudioUpload';
import { TranscriptionDisplay } from '@/components/TranscriptionDisplay';
import { ContentAnalysis } from '@/components/ContentAnalysis';
import { QAChat } from '@/components/QAChat';
import { ProcessingStatus } from '@/components/ProcessingStatus';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useToast } from '@/hooks/use-toast';

const Index = () => {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const { toast } = useToast();

  const handleFileUpload = (file: File) => {
    setAudioFile(file);
    setTranscription('');
    setAnalysis(null);
    console.log('Audio file uploaded:', file.name);
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          const base64 = (reader.result as string).split(',')[1]; // Remove data:audio/xxx;base64, prefix
          resolve(base64);
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = () => reject(new Error('FileReader error'));
      reader.readAsDataURL(file);
    });
  };

  const processAudioWithGemini = async (file: File) => {
    const API_KEY = "AIzaSyA3SiUwth9IvABQfnOYg0o3aF9hUlGv2Nc";
    const genAI = new GoogleGenerativeAI(API_KEY);
    
    try {
      console.log('Converting file to base64...');
      const base64 = await convertFileToBase64(file);
      console.log('File converted, size:', base64.length);
      
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
      
      console.log('Sending request to Gemini API...');
      const result = await model.generateContent([
        "Generate a transcript of the speech in this audio file. Only transcribe what is actually said, do not add any commentary or analysis.",
        {
          inlineData: {
            data: base64,
            mimeType: file.type
          }
        }
      ]);
      
      const transcriptionText = result.response.text();
      console.log('Transcription received:', transcriptionText.substring(0, 100) + '...');
      
      return {
        transcription: transcriptionText,
        analysis: {
          duration: "Unknown",
          speakers: 1,
          language: "English"
        }
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to transcribe audio with Gemini API');
    }
  };

  const analyzeTranscription = (text: string) => {
    // Simple analysis based on the actual transcription
    const words = text.split(' ');
    const wordCount = words.length;
    const estimatedDuration = Math.ceil(wordCount / 150); // Rough estimate: 150 words per minute
    
    // Extract potential topics (simplified)
    const commonWords = ['ai', 'artificial intelligence', 'technology', 'education', 'learning', 'future', 'innovation'];
    const topics = commonWords.filter(word => 
      text.toLowerCase().includes(word)
    ).map((word, index) => ({
      name: word.charAt(0).toUpperCase() + word.slice(1),
      confidence: Math.floor(Math.random() * 20) + 80,
      timestamp: `${Math.floor(Math.random() * estimatedDuration)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
    }));

    // Simple sentiment analysis
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'disappointing'];
    
    const positiveCount = positiveWords.reduce((count, word) => 
      count + (text.toLowerCase().match(new RegExp(word, 'g')) || []).length, 0
    );
    const negativeCount = negativeWords.reduce((count, word) => 
      count + (text.toLowerCase().match(new RegExp(word, 'g')) || []).length, 0
    );
    
    let sentiment = 'Neutral';
    let score = 0.5;
    if (positiveCount > negativeCount) {
      sentiment = 'Positive';
      score = 0.7;
    } else if (negativeCount > positiveCount) {
      sentiment = 'Negative';
      score = 0.3;
    }

    return {
      topics: topics.slice(0, 4),
      sentiment: {
        overall: sentiment,
        score: score,
        emotions: sentiment === 'Positive' ? ['Optimism', 'Excitement'] : 
                 sentiment === 'Negative' ? ['Concern', 'Disappointment'] : ['Neutral']
      },
      summary: text.substring(0, 200) + '...',
      keyInsights: [
        `Audio contains approximately ${wordCount} words`,
        `Estimated duration: ${estimatedDuration} minutes`,
        `Overall sentiment: ${sentiment}`,
        `${topics.length} key topics identified`
      ],
      duration: `${estimatedDuration}:00`,
      speakers: text.includes(':') ? 2 : 1 // Simple speaker detection
    };
  };

  const startProcessing = async () => {
    if (!audioFile) return;
    
    setIsProcessing(true);
    setProcessingStep('Uploading audio file...');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProcessingStep('Transcribing audio with Gemini API...');
      
      console.log('Processing audio file:', audioFile.name, 'Size:', audioFile.size, 'Type:', audioFile.type);
      
      const result = await processAudioWithGemini(audioFile);
      setTranscription(result.transcription);
      
      setProcessingStep('Analyzing content...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const analysisResult = analyzeTranscription(result.transcription);
      setAnalysis(analysisResult);
      
      setProcessingStep('Complete!');
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsProcessing(false);
      
      toast({
        title: "Transcription Complete",
        description: "Your audio has been successfully transcribed and analyzed.",
      });
      
    } catch (error) {
      console.error('Processing error:', error);
      setIsProcessing(false);
      setProcessingStep('Error occurred');
      toast({
        title: "Processing Error", 
        description: error instanceof Error ? error.message : "Failed to process the audio file. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen gradient-shift transition-all duration-300">
      {/* Enhanced Header with Colorful Animations */}
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-sm border-b border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 rainbow-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 aurora-glow">
            <div className="flex justify-between items-start">
              <div className="text-center flex-1">
                <h1 className="text-4xl font-bold gradient-text colorful-pulse">
                  PodIntellect - AI Podcast Analysis
                </h1>
                <p className="mt-3 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto transition-colors duration-300 float-animation">
                  Upload your podcast audio and get instant transcription, structured analysis, and AI-powered Q&A
                </p>
                <div className="mt-2 flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">
                  <div className="w-2 h-2 bg-green-500 rounded-full scale-bounce"></div>
                  <span className="shimmer">Powered by Google Gemini Audio Understanding API</span>
                </div>
              </div>
              <div className="ml-4 float-animation">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Column - Upload and Processing */}
          <div className="xl:col-span-1 space-y-6">
            <div className="neon-glow rounded-xl p-1">
              <AudioUpload 
                onFileUpload={handleFileUpload} 
                onStartProcessing={startProcessing}
                hasFile={!!audioFile}
                isProcessing={isProcessing}
              />
            </div>
            
            {isProcessing && (
              <div className="colorful-pulse">
                <ProcessingStatus step={processingStep} />
              </div>
            )}

            {/* File Info Card with Animation */}
            {audioFile && !isProcessing && (
              <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-xl p-4 border border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 hover:neon-glow bounce-color">
                <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 transition-colors duration-300">File Ready</h3>
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1 transition-colors duration-300">
                  <p><span className="font-medium">Name:</span> {audioFile.name}</p>
                  <p><span className="font-medium">Size:</span> {(audioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <p><span className="font-medium">Type:</span> {audioFile.type}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results */}
          <div className="xl:col-span-3 space-y-6">
            {transcription && (
              <>
                <div className="aurora-glow rounded-xl p-1">
                  <TranscriptionDisplay 
                    transcription={transcription}
                    fileName={audioFile?.name || ''}
                  />
                </div>
                
                {analysis && (
                  <div className="float-animation">
                    <ContentAnalysis analysis={analysis} transcription={transcription} />
                  </div>
                )}
              </>
            )}

            {!transcription && !isProcessing && (
              <div className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-xl p-12 text-center border border-gray-200/50 dark:border-gray-700/50 transition-all duration-300 hover:aurora-glow wiggle">
                <div className="text-gray-400 dark:text-gray-500 mb-4 transition-colors duration-300 scale-bounce">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300 mb-2 transition-colors duration-300">Upload an audio file to get started</h3>
                <p className="text-gray-500 dark:text-gray-400 transition-colors duration-300">Your transcription and analysis results will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Q&A Chat Section */}
        {transcription && (
          <div className="mt-8 colorful-pulse">
            <QAChat 
              transcription={transcription}
              analysis={analysis}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
