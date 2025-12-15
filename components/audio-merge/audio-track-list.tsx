"use client";

import { Button } from "@/components/ui/button";
import { Trash2, Play, Pause, Volume2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { AudioTrack } from "./audio-merge-tool";
import { cn } from "@/lib/utils";

interface AudioTrackListProps {
  tracks: AudioTrack[];
  selectedTrackId: string | null;
  onSelectTrack: (trackId: string) => void;
  onUpdateTrack: (track: AudioTrack) => void;
  onDeleteTrack: (trackId: string) => void;
}

export function AudioTrackList({
  tracks,
  selectedTrackId,
  onSelectTrack,
  onUpdateTrack,
  onDeleteTrack,
}: AudioTrackListProps) {
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRefs = useRef<{ [key: string]: HTMLAudioElement }>({});

  // Initialize or update audio elements for each track
  useEffect(() => {
    tracks.forEach((track) => {
      if (!trackRefs.current[track.id]) {
        const audio = new Audio(URL.createObjectURL(track.file));
        audio.onended = () => {
          if (playingTrackId === track.id) {
            setPlayingTrackId(null);
          }
        };
        trackRefs.current[track.id] = audio;
      }
    });

    // Clean up audio elements for removed tracks
    Object.keys(trackRefs.current).forEach((trackId) => {
      if (!tracks.find((t) => t.id === trackId)) {
        trackRefs.current[trackId].pause();
        delete trackRefs.current[trackId];
      }
    });
  }, [tracks, playingTrackId]);

  const togglePlayPause = (trackId: string) => {
    const audio = trackRefs.current[trackId];
    
    if (playingTrackId === trackId) {
      audio.pause();
      setPlayingTrackId(null);
    } else {
      // Pause any currently playing track
      if (playingTrackId && trackRefs.current[playingTrackId]) {
        trackRefs.current[playingTrackId].pause();
      }
      
      audio.currentTime = 0;
      audio.play();
      setPlayingTrackId(trackId);
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-medium mb-4">Track List</h3>
      
      {tracks.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No audio tracks added yet. Upload some audio files to get started.
        </p>
      ) : (
        <div className="space-y-2">
          {tracks.map((track) => (
            <div
              key={track.id}
              className={cn(
                "border rounded-md p-4 transition-colors cursor-pointer",
                selectedTrackId === track.id 
                  ? "border-primary bg-primary/5" 
                  : "hover:bg-secondary/50"
              )}
              onClick={() => onSelectTrack(track.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePlayPause(track.id);
                    }}
                  >
                    {playingTrackId === track.id ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{track.name}</p>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span>{formatDuration(track.duration)}</span>
                      {track.volume !== 1 && (
                        <div className="flex items-center ml-2">
                          <Volume2 className="h-3 w-3 mr-1" />
                          <span>{Math.round(track.volume * 100)}%</span>
                        </div>
                      )}
                      {track.speed !== 1 && (
                        <span className="ml-2">{track.speed}x speed</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (playingTrackId === track.id) {
                      trackRefs.current[track.id].pause();
                      setPlayingTrackId(null);
                    }
                    onDeleteTrack(track.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              
              {/* Simple waveform visualization */}
              <div className="h-8 mt-2 bg-secondary/50 rounded overflow-hidden flex items-center">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="h-full w-1 mx-0.5 bg-primary/70"
                    style={{
                      height: `${20 + Math.random() * 60}%`,
                      opacity: selectedTrackId === track.id ? 1 : 0.5,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}