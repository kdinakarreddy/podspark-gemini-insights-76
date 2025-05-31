
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

interface ProcessingStatusProps {
  step: string;
}

export const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ step }) => {
  const getProgress = (step: string): number => {
    switch (step) {
      case 'Uploading audio file...': return 20;
      case 'Transcribing audio...': return 40;
      case 'Analyzing content...': return 70;
      case 'Generating insights...': return 90;
      case 'Complete!': return 100;
      default: return 0;
    }
  };

  const progress = getProgress(step);

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            <span className="text-sm font-medium text-gray-700">{step}</span>
          </div>
          
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="text-xs text-gray-500 text-right">
              {progress}% complete
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
