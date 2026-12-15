from django.db import models
from pgvector.django import VectorField
from tracks.utils import generate_vibe_embedding


class Track(models.Model):
    title = models.CharField(max_length=255)
    artist = models.CharField(max_length=255)
    album = models.CharField(max_length=255, blank=True, null=True)
    genre = models.CharField(max_length=100, blank=True, null=True)
    bpm = models.IntegerField(blank=True, null=True)
    duration_seconds = models.IntegerField(blank=True, null=True)

    vibe_description = models.TextField(blank=True, null=True)
    embedding = VectorField(dimensions=384, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._original_vibe_description = self.vibe_description

    def save(self, *args, **kwargs):
        if not self.vibe_description:
            parts = [f"A song titled {self.title} by {self.artist}"]
            if self.album:
                parts.append(f"from the album {self.album}")
            if self.genre:
                parts.append(f"in {self.genre} genre")
            if self.bpm:
                parts.append(f"at {self.bpm} BPM")
            self.vibe_description = " ".join(parts) + "."

        vibe_changed = self.vibe_description != self._original_vibe_description
        if self._state.adding or not self.embedding or vibe_changed:
            self.embedding = generate_vibe_embedding(self.vibe_description)

        super().save(*args, **kwargs)
        self._original_vibe_description = self.vibe_description

    def __str__(self):
        return f"{self.title} - {self.artist}"