"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
  onFilesAdded: (files: File[]) => void;
}

export function FileUploader({ onFilesAdded }: FileUploaderProps) {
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
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('audio/')
    );
    
    if (files.length > 0) {
      onFilesAdded(files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter(file => 
        file.type.startsWith('audio/')
      );
      
      if (files.length > 0) {
        onFilesAdded(files);
      }
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-8 transition-colors duration-200 ease-in-out",
        isDragging ? "border-primary bg-primary/5" : "border-border",
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center justify-center text-center">
        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mb-4">
          {isDragging ? (
            <X className="h-6 w-6 text-primary" />
          ) : (
            <Upload className="h-6 w-6 text-primary" />
          )}
        </div>
        
        <h3 className="text-lg font-medium mb-2">
          {isDragging ? "Drop audio files here" : "Upload Audio Files"}
        </h3>
        
        <p className="text-sm text-muted-foreground mb-4">
          Drag and drop audio files here, or click to select files
        </p>
        
        <input
          type="file"
          ref={fileInputRef}
          multiple
          accept="audio/*"
          onChange={handleFileInputChange}
          className="hidden"
        />
        
        <Button
          type="button"
          variant="outline"
          onClick={handleButtonClick}
        >
          Select Audio Files
        </Button>
        
        <p className="text-xs text-muted-foreground mt-4">
          Supported formats: MP3, WAV, AAC, OGG, FLAC
        </p>
      </div>
    </div>
  );
}