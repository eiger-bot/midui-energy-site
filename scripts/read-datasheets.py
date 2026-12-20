"""Return decoded text, link targets and image counts for the local PDF audit."""
import json
import sys

from pypdf import PdfReader


def inspect_pdf(path):
    pdf = PdfReader(path)
    pages = []
    for page in pdf.pages:
        links = []
        for ref in page.get("/Annots", []):
            action = ref.get_object().get("/A")
            if action:
                links.append(str(action.get_object().get("/URI", "")))
        pages.append(dict(text=page.extract_text(), links=links, images=len(page.images)))
    return dict(pages=pages, metadata=str(pdf.metadata))


print(json.dumps([inspect_pdf(path) for path in sys.argv[1:]], ensure_ascii=True))
