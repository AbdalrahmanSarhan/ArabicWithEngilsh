import { useEffect } from 'react';
import { useStudentAuth } from '../context/StudentAuthContext';

export type TrackableContentType = 'course' | 'ebook' | 'article' | 'adventure';

interface TrackArgs {
  type: TrackableContentType;
  id?: string;
  slug?: string;
  title?: string;
}

/**
 * Fire-and-forget tracking: when a logged-in student opens a piece of content,
 * record it as their "last seen" so the dashboard's "continue from where you
 * left off" card resumes them right where they stopped.
 */
export function useTrackContent(args: TrackArgs | null): void {
  const { isAuthenticated } = useStudentAuth();

  useEffect(() => {
    if (!isAuthenticated || !args) return;
    if (!args.id && !args.slug) return;

    const controller = new AbortController();
    const t = setTimeout(() => {
      fetch('/api/student/track-content', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
        signal: controller.signal,
      }).catch(() => {});
    }, 800);

    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [isAuthenticated, args?.type, args?.id, args?.slug, args?.title]);
}
