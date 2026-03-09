'use client';

import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathRendererProps {
  math: string;
  display?: boolean;
  className?: string;
}

export function MathRenderer({ math, display = false, className = '' }: MathRendererProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(math, containerRef.current, {
          displayMode: display,
          throwOnError: false,
          errorColor: '#ef4444',
        });
      } catch {
        if (containerRef.current) {
          containerRef.current.textContent = math;
        }
      }
    }
  }, [math, display]);

  return <span ref={containerRef} className={className} />;
}

/**
 * Render markdown text with inline KaTeX math
 * Replaces $...$ with rendered math inline
 */
export function MarkdownMath({ content, className = '' }: { content: string; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Process display math $$...$$
    let processed = content.replace(/\$\$([\s\S]+?)\$\$/g, (_match, tex) => {
      try {
        return katex.renderToString(tex, { displayMode: true, throwOnError: false });
      } catch {
        return tex;
      }
    });

    // Process inline math $...$
    processed = processed.replace(/\$([^$]+?)\$/g, (_match, tex) => {
      try {
        return katex.renderToString(tex, { displayMode: false, throwOnError: false });
      } catch {
        return tex;
      }
    });

    containerRef.current.innerHTML = processed;
  }, [content]);

  return <div ref={containerRef} className={`math-content ${className}`} />;
}
