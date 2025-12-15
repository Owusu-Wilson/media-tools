"use client";

import { AudioTrack } from "./audio-merge-tool";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

interface MergeControlsProps {
  track: AudioTrack;
  onUpdateTrack: (track: AudioTrack) => void;
}

export function MergeControls({ track, onUpdateTrack }: MergeControlsProps) {
  const [activeTab, setActiveTab] = useState("basic");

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
      onUpdateTrack({ 
        ...track, 
        startTime: value,
        endTime: track.endTime !== null && value >= track.endTime 
          ? value + 1 
          : track.endTime 
      });
    }
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && (track.endTime === null || value > track.startTime)) {
      onUpdateTrack({ ...track, endTime: value });
    }
  };

  const formatSliderValue = (value: number) => `${Math.round(value * 100)}%`;
  const formatSpeedValue = (value: number) => `${value.toFixed(1)}x`;
  const formatTimeValue = (value: number) => `${value.toFixed(1)}s`;

  return (
    <div className="border rounded-md p-6 space-y-6">
      <h3 className="text-lg font-medium mb-4">Edit Track: {track.name}</h3>
      
      <Tabs defaultValue="basic" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="basic">Basic Controls</TabsTrigger>
          <TabsTrigger value="advanced">Advanced Controls</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="space-y-6 pt-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="volume">Volume</Label>
                <span className="text-sm text-muted-foreground">{formatSliderValue(track.volume)}</span>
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
                <span className="text-sm text-muted-foreground">{formatSpeedValue(track.speed)}</span>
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
        </TabsContent>
        
        <TabsContent value="advanced" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="fadeIn">Fade In</Label>
                <span className="text-sm text-muted-foreground">{formatTimeValue(track.fadeIn)}</span>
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
                <span className="text-sm text-muted-foreground">{formatTimeValue(track.fadeOut)}</span>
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time (seconds)</Label>
              <Input
                id="endTime"
                type="number"
                min={track.startTime + 0.1}
                step={0.1}
                value={track.endTime !== null ? track.endTime : track.duration}
                onChange={handleEndTimeChange}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}