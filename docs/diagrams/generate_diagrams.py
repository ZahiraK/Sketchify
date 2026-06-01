#!/usr/bin/env python3
"""Regenerate all diagram PNGs from sources in docs/diagrams/."""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
USE_CASE_SOURCES = ROOT / "use-cases" / "sources"
USE_CASE_OUTPUT = ROOT / "use-cases"
MCD_SOURCES = DATA / "sources" / "mcd"
MPD_SOURCES = DATA / "sources" / "mpd"
PLANTUML_JAR = ROOT / "plantuml.jar"

USE_CASE_MAP = {
    "Sketchify_Vue_Ensemble.puml": "Sketchify_Vue_Ensemble.png",
    "Sketchify_Visiteur_Inscription.puml": "Sketchify_Visiteur_Inscription.png",
    "Sketchify_Artiste_Numerisation.puml": "Sketchify_Artiste_Numerisation.png",
    "Sketchify_Artiste_Vente.puml": "Sketchify_Artiste_Vente.png",
    "Sketchify_Acheteur_Achat.puml": "Sketchify_Acheteur_Achat.png",
    "Sketchify_Social_Communaute.puml": "Sketchify_Social_Communaute.png",
    "Sketchify_Administration.puml": "Sketchify_Administration.png",
}

MCD_MAP = {
    "Sketchify_MCD.puml": "Sketchify_MCD.png",
    "Sketchify_MCD_01_Noyau.puml": "Sketchify_MCD_01_Noyau.png",
    "Sketchify_MCD_02_Marketplace.puml": "Sketchify_MCD_02_Marketplace.png",
    "Sketchify_MCD_03_Social.puml": "Sketchify_MCD_03_Social.png",
    "Sketchify_MCD_04_Communication.puml": "Sketchify_MCD_04_Communication.png",
}

MLD_BLOCKS = [
    (0, "Sketchify_MLD_01_Noyau.png"),
    (1, "Sketchify_MLD_02_Marketplace.png"),
    (2, "Sketchify_MLD_03_Social.png"),
    (3, "Sketchify_MLD_04_Communication.png"),
    (4, "Sketchify_MLD.png"),
]

MPD_MAP = {
    "Sketchify_MPD.mmd": "Sketchify_MPD.png",
    "Sketchify_MPD_01_Noyau.mmd": "Sketchify_MPD_01_Noyau.png",
    "Sketchify_MPD_02_Marketplace.mmd": "Sketchify_MPD_02_Marketplace.png",
    "Sketchify_MPD_03_Social.mmd": "Sketchify_MPD_03_Social.png",
    "Sketchify_MPD_04_Communication.mmd": "Sketchify_MPD_04_Communication.png",
}


def render_plantuml(puml_path: Path, png_path: Path) -> None:
    if not PLANTUML_JAR.exists():
        raise FileNotFoundError(
            f"Missing {PLANTUML_JAR.name}. Download from https://plantuml.com/download"
        )
    png_path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "java",
            "-jar",
            str(PLANTUML_JAR),
            "-charset",
            "UTF-8",
            "-tpng",
            "-o",
            str(png_path.parent.resolve()),
            str(puml_path.resolve()),
        ],
        check=True,
        cwd=puml_path.parent,
    )
    generated = puml_path.with_suffix(".png")
    if generated != png_path and generated.exists():
        generated.replace(png_path)
    if not png_path.exists():
        raise RuntimeError(f"PlantUML did not produce {png_path.name}")
    print(f"  OK  {png_path.relative_to(ROOT)}")


def render_mermaid_mmd(mmd_path: Path, png_path: Path) -> None:
    png_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "npx",
        "--yes",
        "@mermaid-js/mermaid-cli",
        "-i",
        str(mmd_path),
        "-o",
        str(png_path),
        "-b",
        "white",
    ]
    subprocess.run(cmd, check=True, cwd=ROOT, shell=(sys.platform == "win32"))
    print(f"  OK  {png_path.relative_to(ROOT)}")


def extract_mermaid_block(md_path: Path, block_index: int = 0) -> str:
    blocks: list[str] = []
    in_block = False
    current: list[str] = []
    for line in md_path.read_text(encoding="utf-8").splitlines():
        if line.strip().startswith("```mermaid"):
            in_block = True
            current = []
            continue
        if in_block and line.strip() == "```":
            blocks.append("\n".join(current))
            in_block = False
            continue
        if in_block:
            current.append(line)
    if block_index >= len(blocks):
        raise IndexError(f"No mermaid block #{block_index} in {md_path}")
    return blocks[block_index]


def render_use_cases() -> None:
    print("=== Cas d'utilisation (PlantUML, UTF-8) ===")
    for puml_name, png_name in USE_CASE_MAP.items():
        puml_path = USE_CASE_SOURCES / puml_name
        if puml_path.exists():
            render_plantuml(puml_path, USE_CASE_OUTPUT / png_name)


def render_mcd() -> None:
    print("\n=== MCD MERISE (PlantUML, entites FR) ===")
    for puml_name, png_name in MCD_MAP.items():
        puml_path = MCD_SOURCES / puml_name
        if puml_path.exists():
            render_plantuml(puml_path, DATA / png_name)


def render_mld() -> None:
    print("\n=== MLD (Mermaid, tables SQL + FK) ===")
    mld_md = DATA / "MLD.md"
    tmp = DATA / "_tmp.mmd"
    for block_index, png_name in MLD_BLOCKS:
        tmp.write_text(extract_mermaid_block(mld_md, block_index), encoding="utf-8")
        try:
            render_mermaid_mmd(tmp, DATA / png_name)
        finally:
            if tmp.exists():
                tmp.unlink()


def render_mpd() -> None:
    print("\n=== MPD (Mermaid, types MySQL + ON DELETE) ===")
    for mmd_name, png_name in MPD_MAP.items():
        mmd_path = MPD_SOURCES / mmd_name
        if mmd_path.exists():
            render_mermaid_mmd(mmd_path, DATA / png_name)


def main() -> int:
    render_use_cases()
    render_mcd()
    render_mld()
    render_mpd()
    print("\nDone. See docs/diagrams/README.md for figure mapping.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
