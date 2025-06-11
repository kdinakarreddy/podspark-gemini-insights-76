
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Copy, Download, FileDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import jsPDF from 'jspdf';

interface TranscriptionDisplayProps {
  transcription: string;
  fileName: string;
}

export const TranscriptionDisplay: React.FC<TranscriptionDisplayProps> = ({
  transcription,
  fileName
}) => {
  const { toast } = useToast();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(transcription);
      toast({
        title: "Copied to clipboard",
        description: "Transcription text has been copied successfully.",
      });
    } catch (error) {
      console.error('Failed to copy:', error);
      toast({
        title: "Copy failed",
        description: "Unable to copy transcription to clipboard.",
        variant: "destructive",
      });
    }
  };

  const downloadTranscript = () => {
    const blob = new Blob([transcription], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace(/\.[^/.]+$/, '')}_transcript.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download started",
      description: "Transcript file is being downloaded.",
    });
  };

  const downloadPDF = () => {
    try {
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const lineHeight = 7;
      const maxWidth = pageWidth - 2 * margin;
      
      // Add title
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      const title = `Transcript - ${fileName.replace(/\.[^/.]+$/, '')}`;
      pdf.text(title, margin, margin + 10);
      
      // Add date
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      const date = new Date().toLocaleDateString();
      pdf.text(`Generated on: ${date}`, margin, margin + 20);
      
      // Add transcript content
      pdf.setFontSize(11);
      const lines = pdf.splitTextToSize(transcription, maxWidth);
      let currentY = margin + 35;
      
      lines.forEach((line: string) => {
        if (currentY > pageHeight - margin) {
          pdf.addPage();
          currentY = margin;
        }
        pdf.text(line, margin, currentY);
        currentY += lineHeight;
      });
      
      // Save the PDF
      const pdfFileName = `${fileName.replace(/\.[^/.]+$/, '')}_transcript.pdf`;
      pdf.save(pdfFileName);
      
      toast({
        title: "PDF downloaded",
        description: "Transcript has been saved as PDF successfully.",
      });
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      toast({
        title: "PDF generation failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm transition-all duration-500 hover:shadow-xl hover:scale-[1.01] aurora-glow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600 dark:text-indigo-400 colorful-pulse" />
            <span className="gradient-text">Transcription</span>
          </CardTitle>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={copyToClipboard}
              className="transition-all duration-300 hover:scale-105 hover:neon-glow"
            >
              <Copy className="h-4 w-4 mr-1 bounce-color" />
              Copy
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={downloadTranscript}
              className="transition-all duration-300 hover:scale-105 hover:neon-glow"
            >
              <Download className="h-4 w-4 mr-1 float-animation" />
              TXT
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={downloadPDF}
              className="transition-all duration-300 hover:scale-105 hover:neon-glow"
            >
              <FileDown className="h-4 w-4 mr-1 float-animation" />
              PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-gray-50/80 dark:bg-gray-900/80 rounded-lg p-4 max-h-96 overflow-y-auto backdrop-blur-sm relative">
          <div className="absolute inset-0 shimmer opacity-20 pointer-events-none"></div>
          <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap relative z-10">
            {transcription}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
