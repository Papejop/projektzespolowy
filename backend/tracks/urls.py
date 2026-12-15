from django.urls import path
from tracks.views import VibeSearchView

urlpatterns = [
    path("search/", VibeSearchView.as_view(), name="vibe-search"),
]