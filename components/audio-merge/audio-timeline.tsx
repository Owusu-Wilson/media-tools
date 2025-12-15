"use client";

import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, Volume2, VolumeX, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { AudioTrack } from "./audio-merge-tool";

interface AudioTimelineProps {
  tracks: AudioTrack[];
  selectedTrackId: string | null;
  timelinePosition: number;
  isPlaying: boolean;
  onTrackSelect: (trackId: string) => void;
  onTrackUpdate: (track: AudioTrack) => void;
  onPositionChange: (position: number) => void;
  onPlayPause: () => void;
}

export function AudioTimeline({
  tracks,
  selectedTrackId,
  timelinePosition,
  isPlaying,
  onTrackSelect,
  onTrackUpdate,
  onPositionChange,
  onPlayPause,
}: AudioTimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragTrackId, setDragTrackId] = useState<string | null>(null);
  const [timeScale, setTimeScale] = useState(20); // pixels per second (reduced for better initial view)
  const [scrollPosition, setScrollPosition] = useState(0);

  // 3 hours in seconds
  const TIMELINE_DURATION = 3 * 60 * 60;
  
  const maxDuration = Math.max(
    TIMELINE_DURATION,
    ...tracks.map(track => track.startTime + (track.duration / track.speed))
  );

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !dragTrackId || !timelineRef.current) return;

      const rect = timelineRef.current.getBoundingClientRect();
      const x = Math.max(0, (e.clientX - rect.left + scrollPosition) / timeScale);
      const y = Math.max(0, e.clientY - rect.top);

      onTrackUpdate({
        ...tracks.find(t => t.id === dragTrackId)!,
        startTime: x,
        position: y
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragTrackId(null);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragTrackId, timeScale, tracks, onTrackUpdate, scrollPosition]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTrackMouseDown = (trackId: string, e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only handle left click
    setIsDragging(true);
    setDragTrackId(trackId);
    onTrackSelect(trackId);
  };

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left + scrollPosition) / timeScale;
    onPositionChange(clickPosition);
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollPosition(e.currentTarget.scrollLeft);
  };

  const renderTimeMarkers = () => {
    const markers = [];
    const markerInterval = timeScale < 30 ? 60 : 30; // Adjust marker interval based on zoom
    const totalSeconds = Math.ceil(maxDuration);

    for (let i = 0; i <= totalSeconds; i += markerInterval) {
      markers.push(
        <div
          key={i}
          className="absolute top-0 h-4 border-l border-border flex items-center"
          style={{ left: `${i * timeScale}px` }}
        >
          <span className="text-xs text-muted-foreground ml-1">
            {formatTime(i)}
          </span>
        </div>
      );
    }

    return markers;
  };

  return (
    <div className="border rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onPlayPause}
            className="h-8 w-8"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <span className="text-sm font-medium">
            {formatTime(timelinePosition)}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">Zoom</span>
          <Slider
            value={[timeScale]}
            min={5}
            max={100}
            step={5}
            onValueChange={(value) => setTimeScale(value[0])}
            className="w-32"
          />
        </div>
      </div>

      <div
        className="relative overflow-x-auto"
        style={{ height: `${Math.max(tracks.length * 80 + 50, 200)}px` }}
        onScroll={handleScroll}
      >
        <div className="sticky top-0 h-8 bg-background border-b z-10">
          {renderTimeMarkers()}
        </div>

        <div
          ref={timelineRef}
          className="relative"
          style={{ width: `${maxDuration * timeScale}px`, minHeight: "100%" }}
          onClick={handleTimelineClick}
        >
          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-px bg-primary z-20"
            style={{ left: `${(timelinePosition * timeScale) - scrollPosition}px` }}
          />

          {/* Tracks */}
          {tracks.map((track) => (
            <div
              key={track.id}
              className={cn(
                "absolute h-16 rounded-md cursor-move transition-colors",
                track.color,
                track.isSelected && "ring-2 ring-primary",
                track.isMuted && "opacity-50"
              )}
              style={{
                left: `${track.startTime * timeScale}px`,
                top: `${track.position}px`,
                width: `${(track.duration / track.speed) * timeScale}px`,
              }}
              onMouseDown={(e) => handleTrackMouseDown(track.id, e)}
            >
              <div className="p-2">
                <div className="text-sm font-medium truncate">{track.name}</div>
                <div className="text-xs text-muted-foreground">
                  {formatTime(track.duration)}
                </div>
              </div>

              {/* Fade in/out visualizations */}
              {track.fadeIn > 0 && (
                <div
                  className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-transparent to-current opacity-20"
                  style={{ width: `${track.fadeIn * timeScale}px` }}
                />
              )}
              {track.fadeOut > 0 && (
                <div
                  className="absolute right-0 top-0 bottom-0 bg-gradient-to-l from-transparent to-current opacity-20"
                  style={{ width: `${track.fadeOut * timeScale}px` }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}