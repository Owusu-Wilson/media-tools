"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DocumentUploader } from "@/components/doc-to-audio/document-uploader";
import { VoiceUploader } from "@/components/doc-to-audio/voice-uploader";
import { VoiceSettings } from "@/components/doc-to-audio/voice-settings";
import { AudioPreview } from "@/components/audio-merge/audio-preview";
import { Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VoiceOption {
  id: string;
  name: string;
  sample?: File;
}

export function DocToAudioTool() {
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string | null>(null);
  const [customVoice, setCustomVoice] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const { toast } = useToast();

  // Predefined voice options
  const voiceOptions: VoiceOption[] = [
    { id: "male1", name: "Daniel (Male)" },
    { id: "female1", name: "Sophia (Female)" },
    { id: "male2", name: "Michael (Male)" },
    { id: "female2", name: "Olivia (Female)" },
    { id: "custom", name: "Custom Voice" },
  ];

  const handleDocumentUpload = (file: File) => {
    setDocumentFile(file);
    toast({
      title: "Document uploaded",
      description: `Uploaded ${file.name}.`,
    });
  };

  const handleVoiceUpload = (file: File) => {
    setCustomVoice(file);
    setSelectedVoiceId("custom");
    toast({
      title: "Voice sample uploaded",
      description: "Your custom voice sample has been uploaded.",
    });
  };

  const handleVoiceSelect = (voiceId: string) => {
    setSelectedVoiceId(voiceId);
  };

  const handleGenerateAudio = () => {
    if (!documentFile) {
      toast({
        title: "No document",
        description: "Please upload a document first.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedVoiceId) {
      toast({
        title: "No voice selected",
        description: "Please select a voice or upload a custom voice sample.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    // Simulate processing time
    setTimeout(() => {
      setIsProcessing(false);
      
      // For demo purposes, create a dummy audio URL
      // In a real implementation, this would process the document and voice
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const destination = audioContext.createMediaStreamDestination();
      oscillator.connect(destination);
      oscillator.start();
      oscillator.stop(3);
      
      const mediaRecorder = new MediaRecorder(destination.stream);
      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        const audioUrl = URL.createObjectURL(blob);
        setGeneratedAudioUrl(audioUrl);
      };
      
      mediaRecorder.start();
      setTimeout(() => mediaRecorder.stop(), 3000);
      
      toast({
        title: "Audio generation complete",
        description: "Your document has been converted to audio.",
      });
    }, 3000);
  };

  const handleDownload = () => {
    if (generatedAudioUrl) {
      const link = document.createElement("a");
      link.href = generatedAudioUrl;
      link.download = `${documentFile?.name.split('.')[0] || 'document'}-audio.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <DocumentUploader onDocumentUpload={handleDocumentUpload} currentFile={documentFile} />
        
        <Tabs defaultValue="predefined">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="predefined">Predefined Voices</TabsTrigger>
            <TabsTrigger value="custom">Custom Voice</TabsTrigger>
          </TabsList>
          
          <TabsContent value="predefined">
            <VoiceSettings
              voiceOptions={voiceOptions.filter(v => v.id !== "custom")}
              selectedVoiceId={selectedVoiceId}
              onVoiceSelect={handleVoiceSelect}
            />
          </TabsContent>
          
          <TabsContent value="custom">
            <VoiceUploader onVoiceUpload={handleVoiceUpload} currentFile={customVoice} />
          </TabsContent>
        </Tabs>
      </div>
      
      <div className="flex justify-center space-x-4">
        <Button 
          onClick={handleGenerateAudio} 
          disabled={!documentFile || !selectedVoiceId || isProcessing}
          className="w-48"
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Generate Audio"
          )}
        </Button>
        
        {generatedAudioUrl && (
          <Button 
            variant="outline" 
            onClick={handleDownload}
            className="w-40"
          >
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
        )}
      </div>
      
      {generatedAudioUrl && (
        <div className="mt-8">
          <h3 className="text-lg font-medium mb-4">Preview</h3>
          <AudioPreview audioUrl={generatedAudioUrl} />
        </div>
      )}
    </div>
  );
}