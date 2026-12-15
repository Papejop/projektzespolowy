import { useRef, useState } from "react";

interface ImportedTrack {
  id: number;
  title: string;
  artist: string;
  album: string | null;
  genre: string | null;
}

interface Props {
  onImported?: (track: ImportedTrack) => void;
}

export function ImportSongButton({ onImported }: Props) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploading(true);
    setStatus(null);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/tracks/upload/", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }

      setStatus(
          `${data.created ? "Imported" : "Updated"}: ${data.track.artist} - ${data.track.title}`
      );
      onImported?.(data.track);
    } catch {
      setError("Could not reach the backend server.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp3,audio/mpeg"
        onChange={handleSelectFile}
        className="hidden"
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
      >
        {isUploading ? "Embedding & Saving..." : "Import Song"}
      </button>
      {status && <p className="text-xs text-emerald-400">{status}</p>}
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}