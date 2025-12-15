import { DashboardHero } from '@/components/dashboard-hero';
import { ToolCard } from '@/components/tool-card';
import { Headphones, FileAudio } from 'lucide-react';

export default function Home() {
  return (
    <div className="container mx-auto px-4 py-8">
      <DashboardHero />
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <ToolCard 
          icon={Headphones} 
          title="Audio Merging" 
          description="Merge multiple audio files with advanced editing options including fade in/out, cut, and speed adjustment."
          href="/audio-merge"
        />
        <ToolCard 
          icon={FileAudio} 
          title="Document to Audio" 
          description="Convert your documents (PDF, DOC, DOCX) to audio files with optional voice cloning technology."
          href="/doc-to-audio"
        />
      </div>
    </div>
  );
}