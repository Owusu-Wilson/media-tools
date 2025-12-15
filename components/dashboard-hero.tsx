import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function DashboardHero() {
  return (
    <div className="py-12 md:py-24 space-y-8 text-center">
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
        Media Toolhouse
      </h1>
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
        Powerful utilities for transforming your media. Merge audio files with precision controls or
        convert documents to natural-sounding audio with custom voice options.
      </p>
      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
        <Button asChild size="lg">
          <Link href="/audio-merge">Audio Merge Utility</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/doc-to-audio">Document to Audio</Link>
        </Button>
      </div>
    </div>
  );
}