import { DocToAudioTool } from "@/components/doc-to-audio/doc-to-audio-tool";

export default function DocToAudioPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Document to Audio Converter</h1>
        <p className="text-muted-foreground mb-8">
          Transform your documents (PDF, DOC, DOCX) into natural-sounding audio with optional voice cloning.
        </p>
        <DocToAudioTool />
      </div>
    </div>
  );
}