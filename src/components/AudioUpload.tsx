
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileAudio, Play, CheckCircle } from 'lucide-react';

interface AudioUploadProps {
  onFileUpload: (file: File) => void;
  onStartProcessing: () => void;
  hasFile: boolean;
  isProcessing: boolean;
}

export const AudioUpload: React.FC<AudioUploadProps> = ({
  onFileUpload,
  onStartProcessing,
  hasFile,
  isProcessing
}) => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setUploadedFile(file);
      onFileUpload(file);
      console.log('File dropped:', file.name, 'Size:', file.size, 'Type:', file.type);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac']
    },
    multiple: false,
    maxSize: 100 * 1024 * 1024 // 100MB
  });

  return (
    <Card className="w-full bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 shadow-lg transition-all duration-300 hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gray-800 dark:text-gray-200 transition-colors duration-300">
          <Upload className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          Upload Podcast Audio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
            ${isDragActive 
              ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 scale-105' 
              : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10'
            }
            ${uploadedFile ? 'border-green-500 dark:border-green-400 bg-green-50/50 dark:bg-green-900/20' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {uploadedFile ? (
            <div className="space-y-3 animate-fade-in">
              <div className="relative">
                <FileAudio className="h-16 w-16 text-green-600 dark:text-green-400 mx-auto" />
                <CheckCircle className="h-6 w-6 text-green-500 dark:text-green-400 absolute -top-1 -right-1 bg-white dark:bg-gray-800 rounded-full" />
              </div>
              <div className="text-sm font-medium text-green-700 dark:text-green-300">
                {uploadedFile.name}
              </div>
              <div className="text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/40 px-3 py-1 rounded-full inline-block">
                {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to process
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className={`transition-transform duration-300 ${isDragActive ? 'scale-110' : ''}`}>
                <Upload className="h-16 w-16 text-gray-400 dark:text-gray-500 mx-auto" />
              </div>
              <div className="text-base text-gray-700 dark:text-gray-300 font-medium transition-colors duration-300">
                {isDragActive ? (
                  "Drop your audio file here..."
                ) : (
                  "Drag & drop your podcast audio file"
                )}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">
                or click to browse your files
              </div>
              <div className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full inline-block transition-colors duration-300">
                Supports MP3, WAV, M4A, AAC, OGG, FLAC (max 100MB)
              </div>
            </div>
          )}
        </div>

        {hasFile && (
          <Button 
            onClick={onStartProcessing}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 dark:from-indigo-500 dark:to-cyan-500 dark:hover:from-indigo-600 dark:hover:to-cyan-600 text-white font-medium py-3 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:hover:scale-100"
            size="lg"
          >
            <Play className="h-5 w-5 mr-2" />
            {isProcessing ? 'Processing Audio...' : 'Start AI Analysis'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
