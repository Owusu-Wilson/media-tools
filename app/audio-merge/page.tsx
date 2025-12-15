import { AudioMergeTool } from "@/components/audio-merge/audio-merge-tool";

export default function AudioMergePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Audio Merging Utility</h1>
        <p className="text-muted-foreground mb-8">
          Upload multiple audio files, adjust their properties, and merge them into a single audio track.
        </p>
        <AudioMergeTool />
      </div>
    </div>
  );
}