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
      <div className="library-list">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="track-row"
          >
            <div className="track-placeholder motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="library-notice library-error">
        {error}
      </div>
    );
  }

  if (tracks.length === 0) {
    return (
      <div className="library-notice">
        No matching tracks found. Try another vibe query or widen your BPM / length filters.
      </div>
    );
  }

  return (
    <div className="library-list">
      {tracks.map((track) => (
        <div
          key={track.id}
          className="track-row"
        >
          <div>
            <h3 className="track-title">{track.title}</h3>
            <p className="track-detail">{track.artist}</p>
            {track.album && (
              <p className="track-detail">{track.album}</p>
            )}
          </div>

          <div className="track-meta">
            <div className="track-detail">
              {track.genre && (
                <span>
                  {track.genre}
                </span>
              )}
              {track.bpm != null && (
                <span className="track-bpm">
                  {track.bpm} BPM
                </span>
              )}
            </div>

            <div className="track-detail track-stats">
              <span>{formatDuration(track.duration_seconds)}</span>
              {track.distance != null && (
                <span>
                  {(1 - track.distance).toFixed(2)} match
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}