import { useEffect, useState } from 'react';

interface TrackResult {
  id: number;
  title: string;
  artist: string;
  album?: string | null;
  genre?: string | null;
  bpm?: number | null;
  duration_seconds?: number | null;
  distance?: number | null;
}

interface ResultsGridProps {
  searchQuery: string;
  activeFilters: Record<string, any>;
}

function formatDuration(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || Number.isNaN(seconds)) {
    return '—';
  }
  const totalSec = Math.max(0, Math.round(seconds));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function ResultsGrid({ searchQuery, activeFilters }: ResultsGridProps) {
  const [tracks, setTracks] = useState<TrackResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchTracks = async () => {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      const trimmedQuery = searchQuery.trim();
      if (trimmedQuery) {
        params.set('q', trimmedQuery);
      }
      if (activeFilters.bpm !== undefined && activeFilters.bpm !== null) {
        params.set('bpm', String(activeFilters.bpm));
      }
      if (activeFilters.minLength !== undefined && activeFilters.minLength !== null) {
        params.set('minLength', String(activeFilters.minLength));
      }
      if (activeFilters.maxLength !== undefined && activeFilters.maxLength !== null) {
        params.set('maxLength', String(activeFilters.maxLength));
      }

      try {
        const queryString = params.toString();
        const url = queryString ? `/api/search/?${queryString}` : '/api/search/';
        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || 'Failed to load tracks.');
          setTracks([]);
          return;
        }

        const list = Array.isArray(data) ? data : data.results ?? [];
        setTracks(list);
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setError('Could not reach the search API.');
          setTracks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTracks();
    return () => controller.abort();
  }, [searchQuery, activeFilters]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-xl bg-[#1e1e1e] border border-zinc-800 animate-pulse p-4"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/20 p-4 text-sm text-rose-300">
        {error}
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-zinc-800 bg-[#1a1a1a] p-8 text-center text-sm text-zinc-400">
        No matching tracks found. Try another vibe query or widen your BPM / length filters.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
      {tracks.map((track) => (
        <div
          key={track.id}
          className="rounded-xl bg-[#1e1e1e] hover:bg-[#252525] border border-zinc-800 p-4 transition-colors flex flex-col justify-between gap-3"
        >
          <div>
            <h3 className="text-base font-semibold text-white truncate">{track.title}</h3>
            <p className="text-sm text-zinc-400 truncate">{track.artist}</p>
            {track.album && (
              <p className="text-xs text-zinc-500 truncate mt-0.5">{track.album}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300 pt-2 border-t border-zinc-800/80">
            <div className="flex items-center gap-2">
              {track.genre && (
                <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-zinc-300">
                  {track.genre}
                </span>
              )}
              {track.bpm != null && (
                <span className="rounded-md bg-indigo-500/15 text-indigo-300 px-2 py-0.5">
                  {track.bpm} BPM
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-zinc-400">
              <span>{formatDuration(track.duration_seconds)}</span>
              {track.distance != null && (
                <span className="text-zinc-500">
                  · {(1 - track.distance).toFixed(2)} match
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}