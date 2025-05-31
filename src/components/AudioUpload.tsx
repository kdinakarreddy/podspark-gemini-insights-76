
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileAudio, Play } from 'lucide-react';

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
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Upload Podcast Audio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200
            ${isDragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }
            ${uploadedFile ? 'border-green-500 bg-green-50' : ''}
          `}
        >
          <input {...getInputProps()} />
          
          {uploadedFile ? (
            <div className="space-y-2">
              <FileAudio className="h-12 w-12 text-green-600 mx-auto" />
              <div className="text-sm font-medium text-green-700">
                {uploadedFile.name}
              </div>
              <div className="text-xs text-green-600">
                {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="h-12 w-12 text-gray-400 mx-auto" />
              <div className="text-sm text-gray-600">
                {isDragActive ? (
                  "Drop your audio file here..."
                ) : (
                  "Drag & drop your podcast audio file, or click to browse"
                )}
              </div>
              <div className="text-xs text-gray-400">
                Supports MP3, WAV, M4A, AAC, OGG, FLAC (max 100MB)
              </div>
            </div>
          )}
        </div>

        {hasFile && (
          <Button 
            onClick={onStartProcessing}
            disabled={isProcessing}
            className="w-full"
            size="lg"
          >
            <Play className="h-4 w-4 mr-2" />
            {isProcessing ? 'Processing...' : 'Start Analysis'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
