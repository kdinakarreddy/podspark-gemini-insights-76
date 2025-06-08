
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
    <Card className="w-full backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-white/30 dark:border-gray-700/30 shadow-xl transition-all duration-400 ease-in-out hover:shadow-2xl hover:bg-white/90 dark:hover:bg-gray-800/90 rounded-2xl">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-gray-800 dark:text-gray-200">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-lg flex items-center justify-center">
            <Upload className="h-4 w-4 text-white" />
          </div>
          <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent font-semibold">
            Upload Podcast Audio
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-400 ease-in-out relative overflow-hidden group
            ${isDragActive 
              ? 'border-blue-400 bg-blue-50/50 dark:bg-blue-900/20 scale-[1.02] shadow-lg' 
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-blue-900/10'
            }
            ${uploadedFile ? 'border-green-400 dark:border-green-400 bg-green-50/50 dark:bg-green-900/20' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {/* Background gradient effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-400 ease-in-out rounded-2xl"></div>
          
          {uploadedFile ? (
            <div className="space-y-4 relative z-10">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <FileAudio className="h-8 w-8 text-white" />
                </div>
                <CheckCircle className="h-6 w-6 text-green-500 absolute -top-1 -right-1 bg-white dark:bg-gray-800 rounded-full shadow-md" />
              </div>
              <div className="text-base font-semibold text-green-700 dark:text-green-300">
                {uploadedFile.name}
              </div>
              <div className="inline-flex items-center px-4 py-2 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full text-sm font-medium">
                {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to process
              </div>
            </div>
          ) : (
            <div className="space-y-4 relative z-10">
              <div className={`transition-all duration-400 ease-in-out ${isDragActive ? 'scale-110 rotate-12' : 'group-hover:scale-105'}`}>
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <Upload className="h-8 w-8 text-white" />
                </div>
              </div>
              <div className="text-lg text-gray-700 dark:text-gray-300 font-semibold">
                {isDragActive ? (
                  <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                    Drop your audio file here...
                  </span>
                ) : (
                  "Drag & drop your podcast audio file"
                )}
              </div>
              <div className="text-gray-500 dark:text-gray-400">
                or click to browse your files
              </div>
              <div className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm">
                Supports MP3, WAV, M4A, AAC, OGG, FLAC (max 100MB)
              </div>
            </div>
          )}
        </div>

        {hasFile && (
          <Button 
            onClick={onStartProcessing}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-semibold py-4 rounded-xl transition-all duration-400 ease-in-out transform hover:scale-[1.02] disabled:hover:scale-100 shadow-lg hover:shadow-xl"
            size="lg"
          >
            <Play className="h-5 w-5 mr-3" />
            <span className={isProcessing ? 'animate-pulse' : ''}>
              {isProcessing ? 'Processing Audio...' : 'Start AI Analysis'}
            </span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
