"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Mic, X, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface VoiceUploaderProps {
  onVoiceUpload: (file: File) => void;
  currentFile: File | null;
}

export function VoiceUploader({ onVoiceUpload, currentFile }: VoiceUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);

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
    if (file && isValidAudioFile(file)) {
      onVoiceUpload(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (isValidAudioFile(file)) {
        onVoiceUpload(file);
      }
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const isValidAudioFile = (file: File) => {
    return file.type.startsWith('audio/');
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], "voice-sample.wav", { type: 'audio/wav' });
        onVoiceUpload(audioFile);
        setIsRecording(false);
        
        // Stop all audio tracks
        stream.getAudioTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-6 transition-colors duration-200 ease-in-out",
        isDragging ? "border-primary bg-primary/5" : "border-border",
        isRecording ? "border-red-500 bg-red-500/5" : ""
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {currentFile ? (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="mb-4">
            <Mic className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-medium mb-1">{currentFile.name}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {(currentFile.size / 1024).toFixed(2)} KB
          </p>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleButtonClick}
            >
              Replace Sample
            </Button>
            <Button
              variant={isRecording ? "destructive" : "outline"}
              size="sm"
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? "Stop Recording" : "Record New"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mb-4">
            {isDragging ? (
              <X className="h-6 w-6 text-primary" />
            ) : isRecording ? (
              <Mic className="h-6 w-6 text-red-500 animate-pulse" />
            ) : (
              <Mic className="h-6 w-6 text-primary" />
            )}
          </div>
          
          <h3 className="text-lg font-medium mb-2">
            {isDragging ? "Drop voice sample here" : isRecording ? "Recording voice sample..." : "Upload Voice Sample"}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-4">
            {isRecording 
              ? "Speak clearly and naturally. Click stop when finished." 
              : "Upload a sample of your voice to personalize the audio output"}
          </p>
          
          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleButtonClick}
              disabled={isRecording}
            >
              Select File
            </Button>
            
            <Button
              type="button"
              variant={isRecording ? "destructive" : "default"}
              onClick={isRecording ? stopRecording : startRecording}
            >
              {isRecording ? "Stop Recording" : "Record Voice"}
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground mt-4">
            For best results, upload a clear voice recording (10-30 seconds)
          </p>
        </div>
      )}
      
      <input
        type="file"
        ref={fileInputRef}
        accept="audio/*"
        onChange={handleFileInputChange}
        className="hidden"
      />
    </div>
  );
}