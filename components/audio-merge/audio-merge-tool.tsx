"use client";

import { useState, useRef } from "react";
import { FileUploader } from "@/components/audio-merge/file-uploader";
import { AudioTimeline } from "@/components/audio-merge/audio-timeline";
import { AudioTrackControls } from "@/components/audio-merge/audio-track-controls";
import { AudioPreview } from "@/components/audio-merge/audio-preview";
import { Button } from "@/components/ui/button";
import { Loader2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export interface AudioTrack {
  id: string;
  file: File;
  name: string;
  duration: number;
  fadeIn: number;
  fadeOut: number;
  volume: number;
  speed: number;
  startTime: number;
  position: number;
  color: string;
  isMuted: boolean;
  isSelected: boolean;
}

const generateTrackColor = () => {
  const colors = [
    "bg-blue-500/20 hover:bg-blue-500/30",
    "bg-green-500/20 hover:bg-green-500/30",
    "bg-purple-500/20 hover:bg-purple-500/30",
    "bg-orange-500/20 hover:bg-orange-500/30",
    "bg-pink-500/20 hover:bg-pink-500/30",
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export function AudioMergeTool() {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mergedAudioUrl, setMergedAudioUrl] = useState<string | null>(null);
  const [timelinePosition, setTimelinePosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const { toast } = useToast();
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleFilesAdded = async (files: File[]) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    const newTracks = await Promise.all(
      files.map(async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await audioContextRef.current!.decodeAudioData(arrayBuffer);
        
        return {
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          duration: audioBuffer.duration,
          fadeIn: 0,
          fadeOut: 0,
          volume: 1,
          speed: 1,
          startTime: 0,
          position: tracks.length * 100, // Stack tracks vertically
          color: generateTrackColor(),
          isMuted: false,
          isSelected: false,
        };
      })
    );

    setTracks([...tracks, ...newTracks]);
    toast({
      title: "Files added",
      description: `Added ${files.length} audio files to timeline.`,
    });
  };

  const handleTrackUpdate = (updatedTrack: AudioTrack) => {
    setTracks(tracks.map((track) => 
      track.id === updatedTrack.id ? updatedTrack : track
    ));
  };

  const handleTrackDelete = (trackId: string) => {
    setTracks(tracks.filter((track) => track.id !== trackId));
    if (selectedTrackId === trackId) {
      setSelectedTrackId(null);
    }
  };

  const handleTrackSelect = (trackId: string) => {
    setTracks(tracks.map(track => ({
      ...track,
      isSelected: track.id === trackId
    })));
    setSelectedTrackId(trackId);
  };

  const handleTimelinePositionChange = (position: number) => {
    setTimelinePosition(position);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleMerge = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    setIsProcessing(true);

    try {
      const ctx = audioContextRef.current;
      const totalDuration = Math.max(...tracks.map(track => 
        track.startTime + (track.duration / track.speed)
      ));
      
      const offlineCtx = new OfflineAudioContext(2, 
        ctx.sampleRate * totalDuration, 
        ctx.sampleRate
      );

      await Promise.all(tracks.map(async (track) => {
        const arrayBuffer = await track.file.arrayBuffer();
        const audioBuffer = await offlineCtx.decodeAudioData(arrayBuffer);
        const source = offlineCtx.createBufferSource();
        const gainNode = offlineCtx.createGain();

        source.buffer = audioBuffer;
        source.playbackRate.value = track.speed;
        
        // Apply volume
        gainNode.gain.value = track.volume;

        // Apply fade in
        if (track.fadeIn > 0) {
          gainNode.gain.linearRampToValueAtTime(0, track.startTime);
          gainNode.gain.linearRampToValueAtTime(
            track.volume, 
            track.startTime + track.fadeIn
          );
        }

        // Apply fade out
        if (track.fadeOut > 0) {
          const fadeOutStart = track.startTime + (audioBuffer.duration / track.speed) - track.fadeOut;
          gainNode.gain.linearRampToValueAtTime(
            track.volume, 
            fadeOutStart
          );
          gainNode.gain.linearRampToValueAtTime(
            0, 
            track.startTime + (audioBuffer.duration / track.speed)
          );
        }

        source.connect(gainNode);
        gainNode.connect(offlineCtx.destination);
        source.start(track.startTime);
      }));

      const renderedBuffer = await offlineCtx.startRendering();
      const blob = new Blob([await exportWAV(renderedBuffer)], { type: 'audio/wav' });
      const audioUrl = URL.createObjectURL(blob);
      
      setMergedAudioUrl(audioUrl);
      toast({
        title: "Merge complete",
        description: "Your audio tracks have been successfully merged.",
      });
    } catch (error) {
      console.error('Error merging audio:', error);
      toast({
        title: "Error",
        description: "Failed to merge audio tracks. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const exportWAV = async (audioBuffer: AudioBuffer) => {
    const numOfChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length * numOfChannels * 2;
    const buffer = new ArrayBuffer(44 + length);
    const view = new DataView(buffer);
    const channels = [];
    let offset = 0;
    let pos = 0;

    // Write WAV header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + length, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numOfChannels, true);
    view.setUint32(24, audioBuffer.sampleRate, true);
    view.setUint32(28, audioBuffer.sampleRate * 2 * numOfChannels, true);
    view.setUint16(32, numOfChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, length, true);

    // Write audio data
    for (let i = 0; i < audioBuffer.numberOfChannels; i++) {
      channels.push(audioBuffer.getChannelData(i));
    }

    while (pos < audioBuffer.length) {
      for (let i = 0; i < numOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][pos]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        view.setInt16(44 + offset, sample, true);
        offset += 2;
      }
      pos++;
    }

    return buffer;
  };

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const handleDownload = () => {
    if (mergedAudioUrl) {
      const link = document.createElement("a");
      link.href = mergedAudioUrl;
      link.download = "merged-audio.wav";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-8">
      <FileUploader onFilesAdded={handleFilesAdded} />
      
      {tracks.length > 0 && (
        <>
          <AudioTimeline
            tracks={tracks}
            selectedTrackId={selectedTrackId}
            timelinePosition={timelinePosition}
            isPlaying={isPlaying}
            onTrackSelect={handleTrackSelect}
            onTrackUpdate={handleTrackUpdate}
            onPositionChange={handleTimelinePositionChange}
            onPlayPause={handlePlayPause}
          />
          
          {selectedTrackId && (
            <AudioTrackControls
              track={tracks.find((t) => t.id === selectedTrackId)!}
              onUpdateTrack={handleTrackUpdate}
            />
          )}
          
          <div className="flex justify-center mt-8 space-x-4">
            <Button 
              onClick={handleMerge} 
              disabled={tracks.length < 1 || isProcessing}
              className="w-40"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Merge Audio"
              )}
            </Button>
            
            {mergedAudioUrl && (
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
          
          {mergedAudioUrl && (
            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Preview</h3>
              <AudioPreview audioUrl={mergedAudioUrl} />
            </div>
          )}
        </>
      )}
    </div>
  );
}