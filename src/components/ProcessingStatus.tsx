
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Upload, FileText, Brain, Sparkles } from 'lucide-react';

interface ProcessingStatusProps {
  step: string;
}

export const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ step }) => {
  const getProgress = (step: string): number => {
    switch (step) {
      case 'Uploading audio file...': return 25;
      case 'Transcribing audio with Gemini API...': return 60;
      case 'Analyzing content...': return 85;
      case 'Complete!': return 100;
      default: return 0;
    }
  };

  const getIcon = (step: string) => {
    switch (step) {
      case 'Uploading audio file...': return Upload;
      case 'Transcribing audio with Gemini API...': return FileText;
      case 'Analyzing content...': return Brain;
      case 'Complete!': return Sparkles;
      default: return Loader2;
    }
  };

  const progress = getProgress(step);
  const IconComponent = getIcon(step);
  const isComplete = step === 'Complete!';

  return (
    <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg transition-all duration-300 hover:neon-glow">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full transition-all duration-500 ${isComplete ? 'bg-green-100 scale-bounce' : 'bg-indigo-100 colorful-pulse'}`}>
              <IconComponent 
                className={`h-5 w-5 transition-all duration-500 ${
                  isComplete 
                    ? 'text-green-600 scale-bounce' 
                    : 'text-indigo-600 animate-spin colorful-pulse'
                }`} 
              />
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 gradient-text">{step}</span>
          </div>
          
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-full">
              <Progress 
                value={progress} 
                className="h-3 bg-gray-200/50 dark:bg-gray-700/50"
              />
              <div className="absolute inset-0 shimmer opacity-30"></div>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 dark:text-gray-400 float-animation">Processing your audio...</span>
              <span className={`font-medium transition-all duration-300 ${isComplete ? 'text-green-600 scale-bounce' : 'text-indigo-600 colorful-pulse'}`}>
                {progress}% complete
              </span>
            </div>
          </div>

          {/* Processing steps indicator with animations */}
          <div className="flex justify-between mt-4">
            {['Upload', 'Transcribe', 'Analyze', 'Complete'].map((stepName, index) => {
              const stepProgress = (index + 1) * 25;
              const isActive = progress >= stepProgress;
              const isCurrent = progress >= stepProgress - 25 && progress < stepProgress;
              
              return (
                <div key={stepName} className="flex flex-col items-center">
                  <div 
                    className={`w-3 h-3 rounded-full transition-all duration-500 ${
                      isActive 
                        ? 'bg-indigo-600 scale-125 neon-glow' 
                        : isCurrent 
                        ? 'bg-indigo-400 animate-pulse colorful-pulse scale-110' 
                        : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  />
                  <span className={`text-xs mt-1 transition-all duration-300 ${
                    isActive ? 'text-gray-700 dark:text-gray-300 font-semibold' : 'text-gray-400 dark:text-gray-500'
                  } ${isCurrent ? 'bounce-color' : ''}`}>
                    {stepName}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
