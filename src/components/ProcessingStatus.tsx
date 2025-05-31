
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
    <Card className="bg-white/60 backdrop-blur-sm border-gray-200/50 shadow-lg">
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${isComplete ? 'bg-green-100' : 'bg-indigo-100'}`}>
              <IconComponent 
                className={`h-5 w-5 ${
                  isComplete 
                    ? 'text-green-600' 
                    : 'text-indigo-600 animate-spin'
                }`} 
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{step}</span>
          </div>
          
          <div className="space-y-3">
            <Progress 
              value={progress} 
              className="h-3 bg-gray-200/50"
            />
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500">Processing your audio...</span>
              <span className={`font-medium ${isComplete ? 'text-green-600' : 'text-indigo-600'}`}>
                {progress}% complete
              </span>
            </div>
          </div>

          {/* Processing steps indicator */}
          <div className="flex justify-between mt-4">
            {['Upload', 'Transcribe', 'Analyze', 'Complete'].map((stepName, index) => {
              const stepProgress = (index + 1) * 25;
              const isActive = progress >= stepProgress;
              const isCurrent = progress >= stepProgress - 25 && progress < stepProgress;
              
              return (
                <div key={stepName} className="flex flex-col items-center">
                  <div 
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      isActive 
                        ? 'bg-indigo-600 scale-110' 
                        : isCurrent 
                        ? 'bg-indigo-400 animate-pulse' 
                        : 'bg-gray-300'
                    }`}
                  />
                  <span className={`text-xs mt-1 ${isActive ? 'text-gray-700' : 'text-gray-400'}`}>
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
