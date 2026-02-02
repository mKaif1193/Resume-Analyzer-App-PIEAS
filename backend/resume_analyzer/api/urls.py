from django.urls import path
from .views import ResumeAnalyzerView  # , ResumePDFView

urlpatterns = [
    path("resumes/", ResumeAnalyzerView.as_view(), name="resumes"),
]
