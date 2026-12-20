"""Offline A4 fallback for generate-datasheets.mjs. Consumes the same document model as HTML."""
import base64
import io
import json
import os
import sys
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

data = json.load(sys.stdin.buffer)
head = data["header"]
logo = ImageReader(io.BytesIO(base64.b64decode(data["logo"])))
out = Path(sys.argv[1])
fonts = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
for name, filename, linux in [("Text", "segoeui.ttf", "DejaVuSans.ttf"),
                              ("Bold", "segoeuib.ttf", "DejaVuSans-Bold.ttf")]:
    file = fonts / filename if os.name == "nt" else Path("/usr/share/fonts/truetype/dejavu") / linux
    pdfmetrics.registerFont(TTFont(name, str(file)))

width, height = A4
left, top = 12 * mm, 10 * mm
right, bottom = width - left, height - top
span = right - left
navy, sea, ink = "#12344E", "#046D90", "#102B41"
rule, stripe, ice = "#D5E4EB", "#F1F6F9", "#EAF5F9"
measure = pdfmetrics.stringWidth


def lines(text, font, size, space):
    output = []
    for word in text.split():
        if measure(word, font, size) > space:
            raise ValueError("Oversized table value: " + word)
        if output and measure(output[-1] + " " + word, font, size) <= space:
            output[-1] += " " + word
        else:
            output.append(word)
    return output


def label(text, x, y, size, bold=False, color=ink, align_right=False, link=None):
    font = "Bold" if bold else "Text"
    length = measure(text, font, size)
    if align_right:
        x -= length
    if x < left - .1 or x + length > right + .1 or y > bottom + .1:
        raise ValueError("Content outside print margins: " + text)
    pdf.setFillColor(HexColor(color))
    pdf.setFont(font, size)
    pdf.drawString(x, height - y, text)
    if link:
        pdf.linkURL(link, (x, height - y - 2, x + length, height - y + size), relative=0)


def box(x, y, w, h, color):
    pdf.setFillColor(HexColor(color))
    pdf.rect(x, height - y - h, w, h, fill=1, stroke=0)


def table_rows(records, widths, size, header=False):
    for i, record in enumerate(records):
        is_header = header and i == 0
        font_size = min(size, 8.4) if is_header else size
        cells = [lines(value, "Bold" if is_header or j == 0 else "Text", font_size, w - 10)
                 for j, (value, w) in enumerate(zip(record, widths, strict=True))]
        yield cells, widths, font_size, max(map(len, cells)) * font_size * 1.24, is_header


def table(title, rows, y, pad):
    label(title.upper(), left, y + 8, 8.5, True, sea)
    y += 15
    for i, (cells, widths, size, text_height, is_header) in enumerate(rows):
        row_height = text_height + pad
        if is_header or i % 2:
            box(left, y, span, row_height, navy if is_header else stripe)
        x = left
        for j, (cell, w) in enumerate(zip(cells, widths)):
            color = "#FFFFFF" if is_header else ("#174D68" if j == 0 else ink)
            baseline = y + (row_height - len(cell) * size * 1.24) / 2 + size * .95
            for line in cell:
                label(line, x + 5, baseline, size, is_header or j == 0, color)
                baseline += size * 1.24
            x += w
        y += row_height
        box(left, y - .4, span, .4, rule)
    return y + 11


def page_layout(page):
    # Fit all rows and engineering conditions before drawing. Never truncate a value.
    grid = page["table"]
    title = lines(page["model"], "Bold", 19.5, span - 186)
    intro = lines(page["application"], "Text", 10, span - 186)
    min_hero = max(100, 23 * len(title) + 13 * len(intro) + 24)
    for size in (9.6, 9.3, 9, 8.7, 8.4, 8.1, 7.8, 7.5):
        minimums, preferred = [], []
        for j, heading in enumerate(grid["headers"]):
            font = "Text" if j else "Bold"
            cells = [(heading, "Bold", min(size, 8.4)), *((r[j], font, size) for r in grid["rows"])]
            # Reserve the widest unbreakable token before distributing spare space.
            minimums.append(11 + max(measure(word, face, pt) for s, face, pt in cells for word in s.split()))
            preferred.append(11 + max(measure(s, face, pt) for s, face, pt in cells))
        spare = span - sum(minimums)
        if spare < 0:
            continue
        flex = [max(1, target - floor) for target, floor in zip(preferred, minimums)]
        widths = [floor + spare * weight / sum(flex) for floor, weight in zip(minimums, flex)]
        variants = list(table_rows([grid["headers"], *grid["rows"]], widths, size, True))
        specs = list(table_rows(page["specs"], [span * .35, span * .65], size))
        notes = lines(page["notes"], "Text", min(size, 9.4), span - 23)
        note_height = len(notes) * min(size, 9.4) * 1.3 + 34
        rows = variants + specs
        available = bottom - 56 - (top + 65) - 52 - note_height - sum(r[3] for r in rows)
        pad = (available - min_hero) / len(rows)
        if pad >= 4.5:
            hero = min(174, min_hero + (pad - 4.5) * len(rows) * .42)
            return title, intro, variants, specs, notes, note_height, size, hero, (available - hero) / len(rows)
    raise ValueError("Add a continuation page for " + page["model"])


def render(doc, page, number):
    title, intro, variants, specs, notes, note_height, size, hero, pad = page_layout(page)
    pdf.bookmarkPage(page["url"])
    pdf.addOutlineEntry(page["model"], page["url"])
    pdf.drawImage(logo, left, height - top - 37, width=153, height=32, preserveAspectRatio=True, mask="auto")
    label(head["company"], right, top + 10, 10.5, True, navy, True)
    label(head["title"], right, top + 23, 8.3, align_right=True)
    label(f'{head["site"]}    ·    Rev {head["version"]}    ·    {head["date"]}',
          right, top + 36, 8.5, False, sea, True, head["site"])
    box(left, top + 43, span, 1.6, sea)
    label(doc["series"].upper(), left, top + 58, 8.6, True, sea)
    label(f'{number:02}  /  {len(doc["pages"]):02}', right, top + 58, 8.6, True, sea, True)
    y = top + 65
    image = ImageReader(io.BytesIO(base64.b64decode(page["printImage"])))
    pdf.drawImage(image, right - 174, height - y - hero + 5, width=174, height=hero - 10,
                  preserveAspectRatio=True, anchor="c", mask="auto")
    baseline = y + (hero - 23 * len(title) - 13 * len(intro) - 8) / 2 + 17
    for line in title:
        label(line, left, baseline, 19.5, True)
        baseline += 23
    for line in intro:
        label(line, left, baseline, 10)
        baseline += 13
    y = table(page["table"]["title"], variants, y + hero, pad)
    y = table("Technical specifications", specs, y, pad)
    box(left, y, span, note_height, ice)
    box(left, y, 2, note_height, sea)
    label("ENGINEERING REVIEW", left + 11, y + 15, 8.4, True, sea)
    baseline = y + 20 + min(size, 9.4)
    for line in notes:
        label(line, left + 11, baseline, min(size, 9.4))
        baseline += min(size, 9.4) * 1.3
    if y + note_height > bottom - 55:
        raise ValueError("Footer overlap on " + page["model"])
    box(left, bottom - 46, span, .85, sea)
    label(head["tagline"], left, bottom - 34, 8.3, True)
    label("View product online", right, bottom - 34, 8.3, True, sea, True, page["url"])
    for i, (email, phone) in enumerate(head["contacts"]):
        label(email + "    " + phone, right if i else left, bottom - 18, 9.4, True, sea, bool(i), "mailto:" + email)
    label(head["address"], left, bottom - 4, 8.2)
    label(head["brand"], right, bottom - 4, 8.2, True, navy, True)
    pdf.showPage()


for document in data["documents"]:
    pdf = canvas.Canvas(str(out / document["file"]), pagesize=A4, pageCompression=1)
    pdf.setTitle(document["series"] + " | " + head["brand"])
    pdf.setAuthor(head["company"])
    pdf.setSubject(head["title"])
    for index, item in enumerate(document["pages"], start=1):
        render(document, item, index)
    pdf.save()
