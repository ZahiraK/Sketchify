# -*- coding: utf-8 -*-
"""Generate Sketchify_MPD.png — physical schema overview for PFE report."""

from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib.backends.backend_agg import FigureCanvasAgg

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "docs" / "diagrams" / "data" / "Sketchify_MPD.png"

ROWS = [
    ("Noyau", "users", "PK id · UK username, email · idx (is_artist, is_verified)"),
    ("", "sketchbooks", "PK id · FK user_id ON DELETE CASCADE · idx review_status"),
    ("", "pages", "PK id · FK sketchbook_id CASCADE · idx (sketchbook_id, ai_status)"),
    ("", "verification_tokens", "PK id · FK user_id"),
    ("", "settings", "PK id · UK key"),
    ("", "sketchbook_views", "PK id · FK user_id, sketchbook_id, last_page_id SET NULL"),
    ("Marketplace", "purchases", "PK id · FK buyer/artist/sketchbook CASCADE · UK composite license"),
    ("", "payouts", "PK id · FK artist_id CASCADE · idx (artist_id, status)"),
    ("", "transactions", "PK id · journal comptable"),
    ("", "reviews", "PK id · FK user_id, sketchbook_id"),
    ("Social", "follows", "PK id · FK follower_id, followed_id"),
    ("", "likes", "PK id · FK user_id, sketchbook_id"),
    ("", "comments", "PK id · FK user_id, sketchbook_id"),
    ("", "comment_reports", "PK id · FK comment CASCADE · UK (comment_id, reporter_id)"),
    ("", "notifications", "PK id · FK user_id · JSON data"),
    ("", "library_lists / items", "PK id · FK user_id, sketchbook_id"),
    ("", "blocked_users", "PK id · FK user_id, blocked_id"),
    ("Communication", "conversations", "PK id · FK user_one_id, user_two_id"),
    ("", "messages", "PK id · FK conversation_id · reply_to SET NULL"),
    ("", "message_reactions", "PK id · FK message_id, user_id"),
    ("", "live_sessions", "PK id · FK user_id · ENUM scheduled|live|ended"),
    ("Infra Laravel", "sessions", "PK id · FK user_id nullable"),
    ("", "jobs / cache / tokens", "Queue IA/PDF · cache · Sanctum"),
]


def main():
    fig, ax = plt.subplots(figsize=(16, 11), dpi=120)
    fig.patch.set_facecolor("white")
    ax.axis("off")

    ax.text(
        0.5,
        0.97,
        "MPD — Sketchify",
        ha="center",
        va="top",
        fontsize=20,
        fontweight="bold",
        color="#1a365d",
        transform=ax.transAxes,
    )
    ax.text(
        0.5,
        0.935,
        "Modèle Physique de Données · SQLite (dev) / MySQL utf8mb4 (prod) · backend/database/migrations/",
        ha="center",
        va="top",
        fontsize=10,
        color="#555555",
        transform=ax.transAxes,
    )

    y = 0.88
    line_h = 0.032
    section_color = "#2c5282"

    ax.text(0.04, y, "Domaine", fontsize=9, fontweight="bold", color=section_color, transform=ax.transAxes)
    ax.text(0.18, y, "Table", fontsize=9, fontweight="bold", color=section_color, transform=ax.transAxes)
    ax.text(0.34, y, "Contraintes physiques (PK · FK · UK · INDEX)", fontsize=9, fontweight="bold", color=section_color, transform=ax.transAxes)
    y -= line_h * 0.8
    ax.plot([0.03, 0.97], [y, y], color="#cbd5e0", linewidth=1, transform=ax.transAxes)
    y -= line_h * 0.5

    alt = False
    for domain, table, constraints in ROWS:
        if alt:
            ax.add_patch(
                plt.Rectangle(
                    (0.03, y - 0.008),
                    0.94,
                    line_h,
                    transform=ax.transAxes,
                    facecolor="#f7fafc",
                    edgecolor="none",
                    zorder=0,
                )
            )
        ax.text(0.04, y, domain, fontsize=8, fontweight="bold" if domain else "normal", color="#1a365d" if domain else "#666", transform=ax.transAxes, va="center")
        ax.text(0.18, y, table, fontsize=8, fontweight="bold", family="monospace", transform=ax.transAxes, va="center")
        ax.text(0.34, y, constraints, fontsize=7.5, transform=ax.transAxes, va="center")
        y -= line_h
        alt = not alt

    ax.text(
        0.5,
        0.02,
        "Fichiers binaires hors BDD : storage/app/public/ (pages, avatars, messages, PDF achats)",
        ha="center",
        fontsize=8,
        color="#666666",
        transform=ax.transAxes,
    )

    fig.savefig(OUTPUT, bbox_inches="tight", facecolor="white", pad_inches=0.4)
    plt.close(fig)
    print(f"PNG generated: {OUTPUT}")


if __name__ == "__main__":
    main()
