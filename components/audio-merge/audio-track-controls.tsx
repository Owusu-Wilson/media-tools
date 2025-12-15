"use client";

import { AudioTrack } from "./audio-merge-tool";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";

interface AudioTrackControlsProps {
  track: AudioTrack;
  onUpdateTrack: (track: AudioTrack) => void;
}

export function AudioTrackControls({ track, onUpdateTrack }: AudioTrackControlsProps) {
  const handleVolumeChange = (value: number[]) => {
    onUpdateTrack({ ...track, volume: value[0] });
  };

  const handleSpeedChange = (value: number[]) => {
    onUpdateTrack({ ...track, speed: value[0] });
  };

  const handleFadeInChange = (value: number[]) => {
    onUpdateTrack({ ...track, fadeIn: value[0] });
  };

  const handleFadeOutChange = (value: number[]) => {
    onUpdateTrack({ ...track, fadeOut: value[0] });
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value >= 0) {
      onUpdateTrack({ ...track, startTime: value });
    }
  };

  const handleMuteToggle = () => {
    onUpdateTrack({ ...track, isMuted: !track.isMuted });
  };

  const formatSliderValue = (value: number) => `${Math.round(value * 100)}%`;
  const formatSpeedValue = (value: number) => `${value.toFixed(1)}x`;
  const formatTimeValue = (value: number) => `${value.toFixed(1)}s`;

  return (
    <div className="border rounded-md p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Track Controls: {track.name}</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleMuteToggle}
          className={track.isMuted ? "text-muted-foreground" : "text-primary"}
        >
          {track.isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="volume">Volume</Label>
              <span className="text-sm text-muted-foreground">
                {formatSliderValue(track.volume)}
              </span>
            </div>
            <Slider
              id="volume"
              min={0}
              max={2}
              step={0.01}
              value={[track.volume]}
              onValueChange={handleVolumeChange}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="speed">Playback Speed</Label>
              <span className="text-sm text-muted-foreground">
                {formatSpeedValue(track.speed)}
              </span>
            </div>
            <Slider
              id="speed"
              min={0.5}
              max={2}
              step={0.1}
              value={[track.speed]}
              onValueChange={handleSpeedChange}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="fadeIn">Fade In</Label>
              <span className="text-sm text-muted-foreground">
                {formatTimeValue(track.fadeIn)}
              </span>
            </div>
            <Slider
              id="fadeIn"
              min={0}
              max={5}
              step={0.1}
              value={[track.fadeIn]}
              onValueChange={handleFadeInChange}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label htmlFor="fadeOut">Fade Out</Label>
              <span className="text-sm text-muted-foreground">
                {formatTimeValue(track.fadeOut)}
              </span>
            </div>
            <Slider
              id="fadeOut"
              min={0}
              max={5}
              step={0.1}
              value={[track.fadeOut]}
              onValueChange={handleFadeOutChange}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="startTime">Start Time (seconds)</Label>
        <Input
          id="startTime"
          type="number"
          min={0}
          step={0.1}
          value={track.startTime}
          onChange={handleStartTimeChange}
        />
      </div>
    </div>
  );
}