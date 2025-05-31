
import React, { useState } from 'react';
import { AudioUpload } from '@/components/AudioUpload';
import { TranscriptionDisplay } from '@/components/TranscriptionDisplay';
import { ContentAnalysis } from '@/components/ContentAnalysis';
import { QAChat } from '@/components/QAChat';
import { ProcessingStatus } from '@/components/ProcessingStatus';

const Index = () => {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [transcription, setTranscription] = useState<string>('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const handleFileUpload = (file: File) => {
    setAudioFile(file);
    setTranscription('');
    setAnalysis(null);
    console.log('Audio file uploaded:', file.name);
  };

  const startProcessing = async () => {
    if (!audioFile) return;
    
    setIsProcessing(true);
    setProcessingStep('Uploading audio file...');
    
    try {
      // Simulate processing steps for demo
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProcessingStep('Transcribing audio...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      setProcessingStep('Analyzing content...');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setProcessingStep('Generating insights...');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock transcription and analysis results
      const mockTranscription = `Welcome to today's podcast on artificial intelligence in education. I'm your host, and today we're exploring how AI is revolutionizing the learning experience.

Our guest, Dr. Sarah Chen, is a leading researcher in educational technology. Dr. Chen, thank you for joining us.

Thank you for having me. It's exciting to discuss how AI is transforming education at every level.

Let's start with the basics. How is AI currently being used in classrooms?

AI is being integrated in several fascinating ways. We're seeing adaptive learning platforms that personalize content based on individual student progress, AI-powered tutoring systems that provide 24/7 support, and automated grading systems that give teachers more time to focus on instruction.

That sounds revolutionary. What are some specific examples you've observed?

One great example is an AI system that analyzes student writing and provides instant feedback on grammar, structure, and even argument quality. Another is AI-powered language learning apps that adapt to each learner's pace and style.

What challenges do you see in implementing AI in education?

The main challenges include ensuring data privacy, addressing the digital divide, and training teachers to effectively use these tools. We also need to be careful not to replace human connection in education, but rather enhance it with AI.`;

      const mockAnalysis = {
        topics: [
          { name: 'Artificial Intelligence in Education', confidence: 95, timestamp: '0:00' },
          { name: 'Adaptive Learning Platforms', confidence: 88, timestamp: '2:15' },
          { name: 'Educational Technology Challenges', confidence: 82, timestamp: '4:30' },
          { name: 'AI-Powered Tutoring Systems', confidence: 79, timestamp: '3:10' }
        ],
        sentiment: {
          overall: 'Positive',
          score: 0.7,
          emotions: ['Excitement', 'Optimism', 'Concern']
        },
        summary: 'A discussion about the transformative role of AI in education, featuring insights on adaptive learning, personalized tutoring, and implementation challenges. The conversation highlights both opportunities and concerns in educational AI adoption.',
        keyInsights: [
          'AI enables personalized learning experiences adapted to individual student needs',
          'Current applications include adaptive platforms, AI tutoring, and automated grading',
          'Main challenges involve data privacy, digital equity, and teacher training',
          'The goal is to enhance rather than replace human connection in education'
        ],
        duration: '6:45',
        speakers: 2
      };
      
      setTranscription(mockTranscription);
      setAnalysis(mockAnalysis);
      setProcessingStep('Complete!');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      setIsProcessing(false);
      
    } catch (error) {
      console.error('Processing error:', error);
      setIsProcessing(false);
      setProcessingStep('Error occurred');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              AI Podcast Transcription & Analysis
            </h1>
            <p className="mt-2 text-gray-600">
              Powered by Google Gemini Audio Understanding API
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload and Processing */}
          <div className="lg:col-span-1 space-y-6">
            <AudioUpload 
              onFileUpload={handleFileUpload} 
              onStartProcessing={startProcessing}
              hasFile={!!audioFile}
              isProcessing={isProcessing}
            />
            
            {isProcessing && (
              <ProcessingStatus step={processingStep} />
            )}
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2 space-y-6">
            {transcription && (
              <>
                <TranscriptionDisplay 
                  transcription={transcription}
                  fileName={audioFile?.name || ''}
                />
                
                {analysis && (
                  <ContentAnalysis analysis={analysis} />
                )}
              </>
            )}
          </div>
        </div>

        {/* Q&A Chat Section */}
        {transcription && (
          <div className="mt-8">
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
