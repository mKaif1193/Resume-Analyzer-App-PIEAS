from django.db import models
from django.core.validators import FileExtensionValidator


class Resume(models.Model):
    file = models.FileField(
        upload_to="resumes/",
        validators=[
            FileExtensionValidator(
                allowed_extensions=["pdf", "txt", "json", "png", "jpg", "jpeg"]
            )
        ],
        help_text="Upload a resume file (PDF, TXT, JSON, PNG, JPG, JPEG)",
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)
    last_score = models.FloatField(null=True, blank=True)

    def __str__(self):
        return self.file.name.split("/")[-1]
