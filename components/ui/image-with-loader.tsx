'use client';

import NextImage, { ImageProps } from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Loader2Icon } from 'lucide-react';

// next/image wrapper that shows a centered spinner while the image loads,
// then swaps to the sharp image once loaded. Accepts all next/image props;
// `className` styles the image itself.
export function ImageWithLoader({
  className,
  onLoad,
  ...props
}: ImageProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className="relative block h-full w-full overflow-hidden bg-muted">
      {/* Loading spinner — only visible before the image has loaded */}
      {!loaded && (
        <span
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          aria-label="Loading image"
        >
          <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
        </span>
      )}
      <NextImage
        sizes={props.fill ? '(max-width: 768px) 100vw, 33vw' : undefined}
        {...props}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        className={cn(
          'transition-opacity duration-300 ease-out',
          loaded ? 'opacity-100' : 'opacity-0',
          className
        )}
      />
    </span>
  );
}
