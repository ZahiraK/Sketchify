# -*- coding: utf-8 -*-
"""Generate Sketchify Gantt PNG — tasks over time (classic Gantt)."""

from datetime import timedelta
from pathlib import Path

import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches

from sketchify_sprints import GANTT_TASKS, MILESTONES, SPRINTS, SPRINT_COLORS

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "docs" / "diagrams" / "planning"
PNG_PATH = OUT_DIR / "Sketchify_Gantt.png"
MD_PATH = OUT_DIR / "GANTT.md"

MIN_BAR_DAYS = 3


def task_duration_days(task):
    days = (task["end"] - task["start"]).days + 1
    return max(days, MIN_BAR_DAYS)


def build_mermaid_gantt():
    lines = [
        "```mermaid",
        "gantt",
        "    title Sketchify — Tâches planifiées (Gantt)",
        "    dateFormat YYYY-MM-DD",
        "    axisFormat %d/%m/%Y",
        "",
    ]
    current_sprint = None
    for i, task in enumerate(GANTT_TASKS):
        sp = task["sprint"]
        if sp != current_sprint:
            sprint_name = next(s["name"] for s in SPRINTS if s["id"] == sp)
            lines.append(f"    section Sprint {sp} — {sprint_name[:28]}")
            current_sprint = sp
        label = task["name"].replace(":", " -")
        lines.append(
            f"    {label} :done, s{sp}t{i}, "
            f"{task['start'].isoformat()}, {task['end'].isoformat()}"
        )
    lines.append("")
    lines.append("    section Jalons")
    for i, ms in enumerate(MILESTONES):
        lines.append(f"    {ms['name']} :milestone, m{i}, {ms['date'].isoformat()}, 0d")
    lines.append("```")
    return "\n".join(lines)


def build_markdown():
    task_rows = "\n".join(
        f"| {t['name']} | S{t['sprint']} | {t['start']} | {t['end']} | "
        f"{(t['end'] - t['start']).days + 1} j |"
        for t in GANTT_TASKS
    )
    sprint_rows = "\n".join(
        f"| **S{s['id']}** | {s['name']} | {s['start']} → {s['end']} | {s['tickets']} | {s['deliverables']} |"
        for s in SPRINTS
    )
    mermaid = build_mermaid_gantt()

    return f"""# Diagramme de Gantt — Sketchify

Planning **tâches × durée** calé sur les sprints Scrum et les dates de livraison GitHub.

> **Période :** 2026-01-06 → 2026-05-31 · **{len(GANTT_TASKS)} tâches** · **{len(SPRINTS)} sprints**

---

## Figure export (PNG)

![Diagramme de Gantt Sketchify — tâches planifiées](./Sketchify_Gantt.png)

---

## Vue Mermaid

{mermaid}

---

## Tâches planifiées

| Tâche | Sprint | Début | Fin | Durée |
|-------|--------|-------|-----|-------|
{task_rows}

---

## Sprints (jalons de regroupement)

| Sprint | Objectif | Période | Jira | Livrables |
|--------|----------|---------|------|-----------|
{sprint_rows}

---

## Jalons

| Date | Jalon |
|------|-------|
""" + "\n".join(f"| {ms['date']} | {ms['name']} |" for ms in MILESTONES) + """

---

```bash
python scripts/generate_gantt.py
```
"""


def build_png():
    n = len(GANTT_TASKS)
    fig_h = max(8, n * 0.38 + 2.5)
    fig, ax = plt.subplots(figsize=(14, fig_h), dpi=200, facecolor="white")
    ax.set_facecolor("#fafafa")

    bar_h = 0.62

    for i, task in enumerate(GANTT_TASKS):
        y = n - 1 - i
        sp = task["sprint"]
        start_num = mdates.date2num(task["start"])
        duration = task_duration_days(task)
        color = SPRINT_COLORS.get(sp, "#718096")

        ax.barh(
            y,
            duration,
            left=start_num,
            height=bar_h,
            color=color,
            edgecolor="white",
            linewidth=0.9,
            alpha=0.88,
        )

        mid = start_num + duration / 2
        inner = task["name"] if duration > 14 else ""
        if inner:
            ax.text(
                mid,
                y,
                inner,
                ha="center",
                va="center",
                fontsize=6.5,
                color="white",
                fontweight="bold",
                clip_on=True,
            )

        ax.text(
            -0.008,
            y,
            task["name"],
            transform=ax.get_yaxis_transform(),
            ha="right",
            va="center",
            fontsize=8,
            color="#1a365d",
        )

    for ms in MILESTONES:
        x = mdates.date2num(ms["date"])
        ax.axvline(x, color="#c53030", linestyle="--", linewidth=0.8, alpha=0.55, zorder=0)
        ax.text(
            x,
            n - 0.15,
            ms["name"],
            rotation=48,
            ha="right",
            va="bottom",
            fontsize=6,
            color="#c53030",
        )

    ax.set_yticks([])
    ax.set_xlim(
        mdates.date2num(GANTT_TASKS[0]["start"] - timedelta(days=4)),
        mdates.date2num(MILESTONES[-1]["date"] + timedelta(days=8)),
    )
    ax.xaxis.set_major_locator(mdates.MonthLocator())
    ax.xaxis.set_minor_locator(mdates.WeekdayLocator(byweekday=0, interval=2))
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
    ax.set_xlabel("Temps →", fontsize=10, color="#4a5568", labelpad=8)
    ax.grid(axis="x", which="major", linestyle="-", alpha=0.15, zorder=0)
    ax.grid(axis="x", which="minor", linestyle=":", alpha=0.25, zorder=0)
    for spine in ("top", "right", "left"):
        ax.spines[spine].set_visible(False)

    ax.set_title(
        "Sketchify — Diagramme de Gantt (tâches planifiées)\n"
        "Cité des Métiers et des Compétences · 2025–2026",
        fontsize=14,
        fontweight="bold",
        color="#1a365d",
        loc="left",
        pad=12,
    )

    legend = [
        mpatches.Patch(color=SPRINT_COLORS[i], label=f"Sprint {i}")
        for i in sorted(SPRINT_COLORS)
    ]
    ax.legend(handles=legend, loc="upper right", fontsize=7, ncol=4, framealpha=0.95)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    fig.savefig(PNG_PATH, bbox_inches="tight", facecolor="white", pad_inches=0.4)
    plt.close(fig)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MD_PATH.write_text(build_markdown(), encoding="utf-8")
    build_png()
    print(f"Tasks: {len(GANTT_TASKS)}")
    print(f"PNG:   {PNG_PATH}")
    print(f"MD:    {MD_PATH}")


if __name__ == "__main__":
    main()
