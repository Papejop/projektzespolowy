from django.http import JsonResponse
from django.views import View
from pgvector.django import CosineDistance
from tracks.models import Track
from tracks.utils import generate_vibe_embedding


def serialize_track(track):
  data = {
      "id": track.id,
      "title": track.title,
      "artist": track.artist,
      "album": getattr(track, "album", None),
      "genre": getattr(track, "genre", None),
  }
  if hasattr(track, "bpm"):
    data["bpm"] = track.bpm
  if hasattr(track, "duration_seconds"):
    data["duration_seconds"] = track.duration_seconds
  if hasattr(track, "distance") and track.distance is not None:
    data["distance"] = float(track.distance)
  return data


class VibeSearchView(View):
  def get(self, request):
    query_text = request.GET.get("q", "").strip()
    bpm_raw = request.GET.get("bpm")
    min_len_raw = request.GET.get("minLength")
    max_len_raw = request.GET.get("maxLength")

    has_filters = any(
        val is not None and str(val).strip() != ""
        for val in (bpm_raw, min_len_raw, max_len_raw)
    )

    if not query_text and not has_filters:
      return JsonResponse(
          {"error": "Enter a search query or choose a filter."},
          status=400,
      )

    queryset = Track.objects.all()

    if bpm_raw not in (None, "") and hasattr(Track, "bpm"):
      try:
        bpm_val = int(float(bpm_raw))
        queryset = queryset.filter(bpm__range=(bpm_val - 5, bpm_val + 5))
      except ValueError:
        return JsonResponse({"error": "Invalid bpm value."}, status=400)

    if min_len_raw not in (None, "") and hasattr(Track, "duration_seconds"):
      try:
        min_seconds = float(min_len_raw) * 60
        queryset = queryset.filter(duration_seconds__gte=min_seconds)
      except ValueError:
        return JsonResponse({"error": "Invalid minLength value."}, status=400)

    if max_len_raw not in (None, "") and hasattr(Track, "duration_seconds"):
      try:
        max_seconds = float(max_len_raw) * 60
        queryset = queryset.filter(duration_seconds__lte=max_seconds)
      except ValueError:
        return JsonResponse({"error": "Invalid maxLength value."}, status=400)

    if query_text:
      query_vector = generate_vibe_embedding(query_text)
      if not query_vector:
        return JsonResponse(
            {"error": "Could not generate query embedding."},
            status=400,
        )
      tracks = (
          queryset.filter(embedding__isnull=False)
          .annotate(distance=CosineDistance("embedding", query_vector))
          .order_by("distance")[:20]
      )
    else:
      tracks = queryset.order_by("-id")[:20]

    return JsonResponse(
        {
            "query": query_text,
            "results": [serialize_track(t) for t in tracks],
        },
        status=200,
    )