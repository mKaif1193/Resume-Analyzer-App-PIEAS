from django.conf import settings
import os
import json
from fpdf import FPDF
import img2pdf

datasetDir = os.path.join(settings.MEDIA_ROOT, "resumes")


def onFileClick(filename):
    fileToOpen = f"{datasetDir}/{filename}"
    if fileToOpen and os.path.exists(fileToOpen):
        outputFile = f"{fileToOpen.split('.')[0]}.pdf"

        if fileToOpen.endswith(".txt"):
            inputTxtPath = fileToOpen
            outputPDFPath = outputFile
            pdf = FPDF()
            pdf.add_page()
            pdf.set_font("Arial", size=12)
            try:
                with open(inputTxtPath, "r", encoding="utf-8") as f:
                    lines = f.readlines()
                    for line in lines:
                        pdf.multi_cell(0, 10, txt=line.rstrip())
            except FileNotFoundError:
                print(f"Error: The file '{inputTxtPath}' was not found.")
                return

            pdf.output(outputPDFPath)
        elif fileToOpen.endswith(".json"):
            jsonDataStr = json.dumps(fileToOpen, indent=4)
            pdf = FPDF()
            pdf.set_auto_page_break(auto=True, margin=15)
            pdf.add_page()
            pdf.set_font("Arial", size=12)
            try:
                with open(fileToOpen, "r", encoding="utf-8") as f:
                    jsonDataStr = json.load(f)
                    for i in jsonDataStr:
                        line = f"{i}: {jsonDataStr[i]}"
                        pdf.multi_cell(0, 10, line)
            except Exception as e:
                print(f"\nError occurred: {e}")
                return

            pdf.output(outputFile)
        elif (
            fileToOpen.endswith(".png")
            or fileToOpen.endswith(".jpg")
            or fileToOpen.endswith(".jpeg")
        ):
            try:
                with open(outputFile, "wb") as f:
                    f.write(img2pdf.convert(fileToOpen))
            except Exception as e:
                print(f"\nError occurred: {e}")
        elif fileToOpen.endswith(".pdf"):
            outputFile = fileToOpen

    else:
        print(f"\nFile Not Found: {fileToOpen}")
