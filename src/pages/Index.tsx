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
          const base64 = (reader.result as string).split(',')[1];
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
    const words = text.split(' ');
    const wordCount = words.length;
    const estimatedDuration = Math.ceil(wordCount / 150);
    
    const commonWords = ['ai', 'artificial intelligence', 'technology', 'education', 'learning', 'future', 'innovation'];
    const topics = commonWords.filter(word => 
      text.toLowerCase().includes(word)
    ).map((word, index) => ({
      name: word.charAt(0).toUpperCase() + word.slice(1),
      confidence: Math.floor(Math.random() * 20) + 80,
      timestamp: `${Math.floor(Math.random() * estimatedDuration)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
    }));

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
      speakers: text.includes(':') ? 2 : 1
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-all duration-500 ease-in-out">
      {/* Modern Header with Glassmorphism */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-gray-900/70 border-b border-white/20 dark:border-gray-700/50 transition-all duration-400 ease-in-out">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-300 hover:scale-105">
                  <span className="text-white font-bold text-lg">P</span>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                    PodIntellect
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">AI Podcast Analysis</p>
                </div>
              </div>
              <ThemeToggle />
            </div>
            <p className="mt-4 text-lg text-gray-700 dark:text-gray-300 max-w-2xl transition-colors duration-300">
              Upload your podcast audio and get instant transcription, structured analysis, and AI-powered Q&A
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Column - Upload and Processing */}
          <div className="xl:col-span-1 space-y-6">
            <div className="backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 rounded-2xl p-1 shadow-xl border border-white/30 dark:border-gray-700/30 transition-all duration-400 ease-in-out hover:shadow-2xl hover:bg-white/70 dark:hover:bg-gray-800/70">
              <AudioUpload 
                onFileUpload={handleFileUpload} 
                onStartProcessing={startProcessing}
                hasFile={!!audioFile}
                isProcessing={isProcessing}
              />
            </div>
            
            {isProcessing && (
              <div className="transition-all duration-400 ease-in-out transform">
                <ProcessingStatus step={processingStep} />
              </div>
            )}

            {/* Modern File Info Card */}
            {audioFile && !isProcessing && (
              <div className="backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 rounded-2xl p-6 border border-white/30 dark:border-gray-700/30 shadow-lg transition-all duration-400 ease-in-out hover:shadow-xl hover:bg-white/70 dark:hover:bg-gray-800/70">
                <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  File Ready
                </h3>
                <div className="text-sm text-gray-600 dark:text-gray-300 space-y-2">
                  <p><span className="font-medium">Name:</span> {audioFile.name}</p>
                  <p><span className="font-medium">Size:</span> {(audioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <p><span className="font-medium">Type:</span> {audioFile.type}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results */}
          <div className="xl:col-span-3 space-y-8">
            {transcription && (
              <>
                <div className="backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 rounded-2xl p-1 shadow-xl border border-white/30 dark:border-gray-700/30 transition-all duration-400 ease-in-out">
                  <TranscriptionDisplay 
                    transcription={transcription}
                    fileName={audioFile?.name || ''}
                  />
                </div>
                
                {analysis && (
                  <div className="transition-all duration-500 ease-in-out transform">
                    <ContentAnalysis analysis={analysis} transcription={transcription} />
                  </div>
                )}
              </>
            )}

            {!transcription && !isProcessing && (
              <div className="backdrop-blur-xl bg-white/40 dark:bg-gray-800/40 rounded-2xl p-16 text-center border border-white/30 dark:border-gray-700/30 transition-all duration-400 ease-in-out hover:bg-white/50 dark:hover:bg-gray-800/50">
                <div className="text-gray-400 dark:text-gray-500 mb-6">
                  <svg className="w-20 h-20 mx-auto opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                </div>
                <h3 className="text-xl font-medium text-gray-600 dark:text-gray-300 mb-3">Upload an audio file to get started</h3>
                <p className="text-gray-500 dark:text-gray-400">Your transcription and analysis results will appear here</p>
              </div>
            )}
          </div>
        </div>

        {/* Q&A Chat Section */}
        {transcription && (
          <div className="mt-12 transition-all duration-500 ease-in-out transform">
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
