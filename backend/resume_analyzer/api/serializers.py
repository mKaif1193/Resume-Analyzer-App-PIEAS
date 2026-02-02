from rest_framework import serializers
from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):
    filename = serializers.SerializerMethodField()

    class Meta:
        model = Resume
        fields = ("id", "filename", "file", "uploaded_at", "last_score")

    def get_filename(self, obj):
        return obj.file.name.split("/")[-1]
