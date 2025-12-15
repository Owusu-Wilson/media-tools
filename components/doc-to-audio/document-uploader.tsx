"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { FileText, X, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentUploaderProps {
  onDocumentUpload: (file: File) => void;
  currentFile: File | null;
}

export function DocumentUploader({ onDocumentUpload, currentFile }: DocumentUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && isValidDocumentFile(file)) {
      onDocumentUpload(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (isValidDocumentFile(file)) {
        onDocumentUpload(file);
      }
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const isValidDocumentFile = (file: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain'
    ];
    return validTypes.includes(file.type);
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const getFileIcon = () => {
    if (!currentFile) return null;
    
    const extension = currentFile.name.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'pdf':
        return <FileText className="h-8 w-8 text-red-500" />;
      case 'doc':
      case 'docx':
        return <FileText className="h-8 w-8 text-blue-500" />;
      case 'txt':
        return <FileText className="h-8 w-8 text-gray-500" />;
      default:
        return <FileText className="h-8 w-8 text-primary" />;
    }
  };

  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-6 transition-colors duration-200 ease-in-out",
        isDragging ? "border-primary bg-primary/5" : "border-border",
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {currentFile ? (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="mb-4">
            {getFileIcon()}
          </div>
          <h3 className="text-lg font-medium mb-1">{currentFile.name}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {(currentFile.size / 1024 / 1024).toFixed(2)} MB
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleButtonClick}
          >
            Replace Document
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mb-4">
            {isDragging ? (
              <X className="h-6 w-6 text-primary" />
            ) : (
              <Upload className="h-6 w-6 text-primary" />
            )}
          </div>
          
          <h3 className="text-lg font-medium mb-2">
            {isDragging ? "Drop document here" : "Upload Document"}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-4">
            Drag and drop your document here, or click to select file
          </p>
          
          <Button
            type="button"
            variant="outline"
            onClick={handleButtonClick}
          >
            Select Document
          </Button>
          
          <p className="text-xs text-muted-foreground mt-4">
            Supported formats: PDF, DOC, DOCX, TXT
          </p>
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        accept=".pdf,.doc,.docx,.txt"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}