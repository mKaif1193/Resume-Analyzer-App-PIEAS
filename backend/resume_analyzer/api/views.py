import json
import re
from PyPDF2 import PdfReader
from PIL import Image
import pytesseract
from django.http import JsonResponse
from rest_framework.views import APIView
from rest_framework import permissions
from .models import Resume
from .ml import onFileClick


class ResumeAnalyzerView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        try:
            body = request.body.decode("utf-8")
            criteria = json.loads(body or "{}")
        except Exception:
            return JsonResponse({"error": "Invalid criteria JSON"}, status=400)

        results = []
        resumes = Resume.objects.all()

        for resume in resumes:
            try:
                file_path = resume.file.path
                resume_text = self.extract_text_from_path(file_path)
                if resume_text is None:
                    continue
            except Exception:
                continue

            score = self.calculate_score(resume_text, criteria)
            resume.last_score = score
            resume.save(update_fields=["last_score"])

            results.append(
                {"resume": resume.file.name.split("/")[-1], "match_score": score}
            )

            onFileClick(resume)

        return JsonResponse({"results": results}, status=200)

    def extract_text_from_path(self, file_path):
        file_path_lower = file_path.lower()
        try:
            if file_path_lower.endswith(".pdf"):
                text = []
                with open(file_path, "rb") as fh:
                    reader = PdfReader(fh)
                    for page in reader.pages:
                        page_text = page.extract_text()
                        if page_text:
                            text.append(page_text)
                return " ".join(text)

            elif file_path_lower.endswith(".txt"):
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()

            elif file_path_lower.endswith(".json"):
                with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                    j = json.load(f)
                    return json.dumps(j)

            elif file_path_lower.endswith((".png", ".jpg", ".jpeg")):
                img = Image.open(file_path)
                return pytesseract.image_to_string(img)

        except Exception:
            return None

        return None

    def calculate_score(self, text, criteria):
        text_lower = (text or "").lower()
        total_possible = 0
        score = 0

        degrees = criteria.get("education", {}).get("degree", [])
        if degrees:
            total_possible += 1
            if any(deg.lower() in text_lower for deg in degrees):
                score += 1

        fields = criteria.get("education", {}).get("field", [])
        if fields:
            total_possible += 1
            if any(f.lower() in text_lower for f in fields):
                score += 1

        skills = criteria.get("skills", [])
        if skills:
            total_possible += len(skills)
            for skill in skills:
                if skill.lower() in text_lower:
                    score += 1

        exp_keywords = ["fresher", "intern", "junior", "senior", "lead"]
        if criteria.get("experienceYears"):
            total_possible += 1
            if any(exp in text_lower for exp in exp_keywords):
                score += 1

        age_info = criteria.get("age", {})
        if age_info:
            total_possible += 1
            min_age = age_info.get("min", 18)
            max_age = age_info.get("max", 40)

            m = re.search(r"age\s*[:\-]\s*(\d{1,3})", text_lower)
            ages_found = []
            if m:
                ages_found.append(int(m.group(1)))
            else:
                ages = re.findall(r"\b(1[89]|[2-5][0-9]|60)\b", text_lower)
                ages_found = [int(a) for a in ages] if ages else []

            for age in ages_found:
                if min_age <= age <= max_age:
                    score += 1
                    break

        if total_possible == 0:
            return 0.0

        return round((score / total_possible) * 100, 2)
