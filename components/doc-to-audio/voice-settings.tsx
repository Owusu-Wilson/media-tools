"use client";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

interface VoiceOption {
  id: string;
  name: string;
}

interface VoiceSettingsProps {
  voiceOptions: VoiceOption[];
  selectedVoiceId: string | null;
  onVoiceSelect: (voiceId: string) => void;
}

export function VoiceSettings({
  voiceOptions,
  selectedVoiceId,
  onVoiceSelect,
}: VoiceSettingsProps) {
  const [speed, setSpeed] = useState<number[]>([1]);
  const [pitch, setPitch] = useState<number[]>([1]);

  const handleSpeedChange = (value: number[]) => {
    setSpeed(value);
  };

  const handlePitchChange = (value: number[]) => {
    setPitch(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-4">Select Voice</h3>
        <RadioGroup
          value={selectedVoiceId || undefined}
          onValueChange={onVoiceSelect}
          className="space-y-2"
        >
          {voiceOptions.map((voice) => (
            <div key={voice.id} className="flex items-center space-x-2 p-2 rounded-md hover:bg-secondary/50">
              <RadioGroupItem value={voice.id} id={voice.id} />
              <Label htmlFor={voice.id} className="cursor-pointer flex-1">
                {voice.name}
              </Label>
              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={() => {
                  // Play sample of this voice
                  // In a real implementation, this would play a sample
                  const utterance = new SpeechSynthesisUtterance("This is a sample of my voice.");
                  speechSynthesis.speak(utterance);
                }}
              >
                Preview
              </button>
            </div>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium mb-2">Voice Settings</h3>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label htmlFor="speed">Speaking Speed</Label>
            <span className="text-sm text-muted-foreground">{speed[0].toFixed(1)}x</span>
          </div>
          <Slider
            id="speed"
            min={0.5}
            max={2}
            step={0.1}
            value={speed}
            onValueChange={handleSpeedChange}
            disabled={!selectedVoiceId}
          />
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between">
            <Label htmlFor="pitch">Voice Pitch</Label>
            <span className="text-sm text-muted-foreground">{pitch[0].toFixed(1)}x</span>
          </div>
          <Slider
            id="pitch"
            min={0.5}
            max={2}
            step={0.1}
            value={pitch}
            onValueChange={handlePitchChange}
            disabled={!selectedVoiceId}
          />
        </div>
      </div>
    </div>
  );
}