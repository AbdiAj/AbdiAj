from django.urls import path

from content import views

urlpatterns = [
    path("homepage/", views.homepage_content, name="homepage-content"),
    path("journal/", views.JournalListView.as_view(), name="journal-list"),
    path("journal/<slug:slug>/", views.JournalDetailView.as_view(), name="journal-detail"),
    path("pages/<slug:slug>/", views.PageDetailView.as_view(), name="page-detail"),
]
