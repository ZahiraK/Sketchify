# -*- coding: utf-8 -*-
"""Export Sketchify Jira sprint backlog CSV to a formatted PDF."""

import csv
import html
from collections import OrderedDict
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parent
CSV_PATH = ROOT / "sketchify_jira_sprints_2_to_8.csv"
PDF_PATH = ROOT / "sketchify_jira_sprints_2_to_8.pdf"

FONT_REG = "Arial"
FONT_BOLD = "Arial-Bold"
FONT_DIR = Path(r"C:\Windows\Fonts")


def register_fonts():
    pdfmetrics.registerFont(TTFont(FONT_REG, str(FONT_DIR / "arial.ttf")))
    pdfmetrics.registerFont(TTFont(FONT_BOLD, str(FONT_DIR / "arialbd.ttf")))


def p(text, style):
    return Paragraph(html.escape(str(text or "")).replace("\n", "<br/>"), style)


def load_rows():
    with CSV_PATH.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def group_by_sprint(rows):
    groups = OrderedDict()
    for row in rows:
        sprint = row["Sprint Name"]
        groups.setdefault(sprint, {"meta": row, "items": []})
        groups[sprint]["items"].append(row)
    return groups


def build_styles():
    return {
        "title": ParagraphStyle(
            "Title",
            fontName=FONT_BOLD,
            fontSize=20,
            leading=24,
            alignment=TA_CENTER,
            spaceAfter=12,
        ),
        "subtitle": ParagraphStyle(
            "Subtitle",
            fontName=FONT_REG,
            fontSize=11,
            leading=14,
            alignment=TA_CENTER,
            textColor=colors.HexColor("#444444"),
            spaceAfter=24,
        ),
        "sprint_title": ParagraphStyle(
            "SprintTitle",
            fontName=FONT_BOLD,
            fontSize=14,
            leading=18,
            spaceBefore=8,
            spaceAfter=6,
            textColor=colors.HexColor("#1a365d"),
        ),
        "sprint_meta": ParagraphStyle(
            "SprintMeta",
            fontName=FONT_REG,
            fontSize=9,
            leading=12,
            spaceAfter=10,
            textColor=colors.HexColor("#555555"),
        ),
        "cell": ParagraphStyle(
            "Cell",
            fontName=FONT_REG,
            fontSize=8,
            leading=10,
            alignment=TA_LEFT,
        ),
        "cell_bold": ParagraphStyle(
            "CellBold",
            fontName=FONT_BOLD,
            fontSize=8,
            leading=10,
            alignment=TA_LEFT,
        ),
        "header": ParagraphStyle(
            "Header",
            fontName=FONT_BOLD,
            fontSize=8,
            leading=10,
            alignment=TA_CENTER,
            textColor=colors.white,
        ),
    }


def sprint_summary(items):
    points = sum(int(r["Story Points"] or 0) for r in items)
    stories = sum(1 for r in items if r["Issue Type"] == "Story")
    tasks = sum(1 for r in items if r["Issue Type"] == "Task")
    return points, stories, tasks


def issue_table(items, styles):
    header = [
        p("Clé", styles["header"]),
        p("Résumé", styles["header"]),
        p("Type", styles["header"]),
        p("SP", styles["header"]),
        p("Priorité", styles["header"]),
        p("Epic", styles["header"]),
        p("Description", styles["header"]),
    ]
    data = [header]
    for row in items:
        data.append(
            [
                p(row["Issue Key"], styles["cell_bold"]),
                p(row["Summary"], styles["cell"]),
                p(row["Issue Type"], styles["cell"]),
                p(row["Story Points"], styles["cell"]),
                p(row["Priority"], styles["cell"]),
                p(row["Epic Name"], styles["cell"]),
                p(row["Description"], styles["cell"]),
            ]
        )

    col_widths = [2.0 * cm, 4.2 * cm, 1.6 * cm, 1.0 * cm, 1.6 * cm, 3.4 * cm, 8.9 * cm]
    table = Table(data, colWidths=col_widths, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2c5282")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#cbd5e0")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7fafc")]),
            ]
        )
    )
    return table


def build_pdf():
    register_fonts()
    styles = build_styles()
    rows = load_rows()
    groups = group_by_sprint(rows)

    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=landscape(A4),
        leftMargin=1.2 * cm,
        rightMargin=1.2 * cm,
        topMargin=1.5 * cm,
        bottomMargin=1.5 * cm,
        title="Sketchify — Backlog Jira Sprints 2 à 8",
        author="Sketchify PFE",
    )

    story = [
        p("Sketchify", styles["title"]),
        p("Backlog Jira — Sprints 2 à 8", styles["title"]),
        Spacer(1, 0.3 * cm),
        p(
            "Projet de Fin d'Études · Cité des Métiers et des Compétences · 2025–2026",
            styles["subtitle"],
        ),
        p(
            f"{len(rows)} tickets · SCRUM-19 à SCRUM-70 · Sprint 1 déjà réalisé",
            styles["subtitle"],
        ),
        PageBreak(),
    ]

    total_points = 0
    for idx, (sprint_name, group) in enumerate(groups.items()):
        meta = group["meta"]
        items = group["items"]
        points, stories, tasks = sprint_summary(items)
        total_points += points

        story.append(p(sprint_name, styles["sprint_title"]))
        story.append(
            p(
                f"Période : {meta['Sprint Start']} → {meta['Sprint End']} · "
                f"{len(items)} tickets · {stories} stories · {tasks} tasks · {points} story points",
                styles["sprint_meta"],
            )
        )
        story.append(issue_table(items, styles))
        if idx < len(groups) - 1:
            story.append(PageBreak())

    story.append(Spacer(1, 0.5 * cm))
    story.append(
        p(f"Total backlog sprints 2–8 : {total_points} story points", styles["sprint_meta"])
    )

    doc.build(story)
    print(f"PDF generated: {PDF_PATH}")


if __name__ == "__main__":
    build_pdf()
