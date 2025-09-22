import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileText, X } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile?: File | null;
  onRemoveFile: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileSelect, 
  selectedFile, 
  onRemoveFile 
}) => {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0]);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc']
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024 // 20MB
  });

  if (selectedFile) {
    return (
      <Card className="card-gradient p-8 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{selectedFile.name}</h3>
              <p className="text-sm text-muted-foreground">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onRemoveFile}
            className="border-destructive/20 hover:bg-destructive/10"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      {...getRootProps()} 
      className={`card-gradient p-12 border-2 border-dashed cursor-pointer transition-all duration-300 hover:border-primary/50 ${
        isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/30'
      }`}
    >
      <input {...getInputProps()} />
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <Upload className="w-10 h-10 text-primary" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            {isDragActive ? 'Drop your resume here' : 'Upload Your Resume'}
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Drag and drop your resume file here, or click to browse. 
            Supports PDF, DOC, and DOCX files up to 20MB.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
          <span className="px-3 py-1 bg-primary/10 rounded-full">.PDF</span>
          <span className="px-3 py-1 bg-primary/10 rounded-full">.DOCX</span>
          <span className="px-3 py-1 bg-primary/10 rounded-full">.DOC</span>
        </div>

        <Button 
          type="button" 
          variant="outline"
          className="border-primary/50 hover:bg-primary/10"
        >
          Choose File
        </Button>
      </div>
    </Card>
  );
};