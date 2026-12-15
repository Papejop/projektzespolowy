from pathlib import Path
from mutagen.easyid3 import EasyID3
from sentence_transformers import SentenceTransformer

# Loads 'all-MiniLM-L6-v2' (384 dimensions, CPU-optimized)
model = SentenceTransformer("all-MiniLM-L6-v2")


def generate_vibe_embedding(text: str) -> list[float]:
  """Converts any text description into a 384-dimensional vector."""
  if not text:
    return []
  embedding = model.encode(text)
  return embedding.tolist()


def extract_mp3_metadata_and_text(
    file_path_or_obj, fallback_name: str = "track"
) -> tuple[dict, str]:
  """Extracts ID3 tags from an MP3 and formats a vibe description string."""
  audio = EasyID3(file_path_or_obj)
  stem = Path(fallback_name).stem

  title = audio.get("title", [stem])[0]
  artist = audio.get("artist", ["Unknown Artist"])[0]
  album = audio.get("album", [None])[0]
  genre = audio.get("genre", [None])[0]

  parts = [f"Title: {title}", f"Artist: {artist}"]
  if album:
    parts.append(f"Album: {album}")
  if genre:
    parts.append(f"Genre: {genre}")

  metadata = {
      "title": title,
      "artist": artist,
      "album": album,
      "genre": genre,
  }
  return metadata, " | ".join(parts)