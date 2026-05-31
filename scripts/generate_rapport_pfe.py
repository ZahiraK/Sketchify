# -*- coding: utf-8 -*-
"""Generate Sketchify PFE rapport (max 80 pages) from template structure."""

from docx import Document
from docx.shared import Pt, Inches, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy
import os

OUTPUT = r"c:\Users\DevMachine\Downloads\rapport_pff_web_full_stack.docx"
TEMPLATE = r"c:\Users\DevMachine\Downloads\rapport_pff_web_full_stack.docx"


def set_margins(section, top=2.5, bottom=2.5, left=3, right=2.5):
    section.top_margin = Cm(top)
    section.bottom_margin = Cm(bottom)
    section.left_margin = Cm(left)
    section.right_margin = Cm(right)


def add_page_break(doc):
    doc.add_page_break()


def style_paragraph(p, bold=False, italic=False, size=12, align=None, space_after=6, space_before=0):
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(size)
        run.bold = bold
        run.italic = italic
    pf = p.paragraph_format
    pf.space_after = Pt(space_after)
    pf.space_before = Pt(space_before)
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.line_spacing = 1.15
    if align:
        p.alignment = align


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.name = "Times New Roman"
        run.font.color.rgb = RGBColor(0, 0, 0)
    return h


def add_para(doc, text, bold=False, italic=False, size=12, align=None, indent=0):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.name = "Times New Roman"
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if indent:
        p.paragraph_format.left_indent = Cm(indent)
    pf = p.paragraph_format
    pf.space_after = Pt(6)
    pf.line_spacing_rule = WD_LINE_SPACING.MULTIPLE
    pf.line_spacing = 1.15
    if align:
        p.alignment = align
    return p


def add_bullet(doc, text):
    p = doc.add_paragraph(text, style="List Bullet")
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)
    return p


def add_numbered(doc, text):
    p = doc.add_paragraph(text, style="List Number")
    for run in p.runs:
        run.font.name = "Times New Roman"
        run.font.size = Pt(12)
    return p


def add_placeholder(doc, title, height_cm=10, caption=None):
    """Reserved space for screenshot / UML / diagram."""
    add_para(doc, "", size=4)
    table = doc.add_table(rows=1, cols=1)
    table.style = "Table Grid"
    cell = table.rows[0].cells[0]
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(f"[ ESPACE RÉSERVÉ ]\n\n{title}\n\nInsérer ici la capture d'écran,\nle diagramme UML ou la figure correspondante.")
    run.font.name = "Times New Roman"
    run.font.size = Pt(11)
    run.font.color.rgb = RGBColor(160, 160, 160)
    run.italic = True
    # Set row height via XML
    tr = table.rows[0]._tr
    trPr = tr.get_or_add_trPr()
    trHeight = OxmlElement('w:trHeight')
    trHeight.set(qn('w:val'), str(int(height_cm * 567)))  # twips (~567 per cm)
    trHeight.set(qn('w:hRule'), 'atLeast')
    trPr.append(trHeight)

    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap_run = cap.add_run(caption or title)
    cap_run.font.name = "Times New Roman"
    cap_run.font.size = Pt(10)
    cap_run.italic = True
    add_para(doc, "", size=6)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        for p in hdr[i].paragraphs:
            for r in p.runs:
                r.bold = True
                r.font.name = "Times New Roman"
                r.font.size = Pt(10)
    for ri, row in enumerate(rows):
        for ci, val in enumerate(row):
            cell = table.rows[ri + 1].cells[ci]
            cell.text = str(val)
            for p in cell.paragraphs:
                for r in p.runs:
                    r.font.name = "Times New Roman"
                    r.font.size = Pt(10)
    add_para(doc, "", size=4)
    return table


def build_document():
    doc = Document()
    section = doc.sections[0]
    set_margins(section)

    # ── PAGE DE GARDE ──
    for _ in range(6):
        add_para(doc, "")

    add_para(doc, "RAPPORT DE PROJET DE FIN D'ÉTUDES", bold=True, size=16, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Projet de Synthèse", bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "", size=8)
    add_para(doc, "SKETCHIFY", bold=True, size=22, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Plateforme Web Full Stack de Carnets de Croquis Numériques", bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "et Marketplace Artistique", bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "", size=8)
    add_para(doc, "Filière : Développement Digital", size=13, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Option : Web Full Stack", size=13, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "", size=8)
    add_para(doc, "Réalisé par :", bold=True, size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Zahira KTAIB", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Aya El Assri", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "", size=8)
    add_para(doc, "Encadré par :", bold=True, size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "[Nom de l'encadrant pédagogique]", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "", size=8)
    add_para(doc, "Cité des Métiers et des Compétences", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_para(doc, "Année universitaire 2025 – 2026", size=12, align=WD_ALIGN_PARAGRAPH.CENTER)

    add_page_break(doc)

    # ── REMERCIEMENTS ──
    add_heading(doc, "Remerciements", 1)
    add_para(doc, (
        "Nous tenons à exprimer notre profonde gratitude à toutes les personnes qui ont contribué, "
        "de près ou de loin, à la réalisation de ce projet de fin d'études."
    ))
    add_para(doc, (
        "Nos remerciements les plus sincères s'adressent à notre encadrant pédagogique pour son "
        "accompagnement, ses conseils avisés et sa disponibilité tout au long de ce parcours. "
        "Son expertise en développement web full stack a été déterminante dans la structuration "
        "technique et méthodologique de Sketchify."
    ))
    add_para(doc, (
        "Nous remercions également l'ensemble du corps enseignant de la filière Développement Digital "
        "de la Cité des Métiers et des Compétences, pour la qualité de la formation dispensée et "
        "pour nous avoir transmis les compétences nécessaires à la conception et au déploiement "
        "d'une application web moderne."
    ))
    add_para(doc, (
        "Nos remerciements vont enfin à nos familles et amis pour leur soutien moral et leur "
        "patience durant cette période exigeante de réalisation du projet."
    ))

    add_page_break(doc)

    # ── RÉSUMÉ / ABSTRACT ──
    add_heading(doc, "Résumé", 1)
    add_para(doc, (
        "Sketchify est une plateforme web full stack dédiée à la digitalisation des carnets de croquis "
        "physiques et à leur commercialisation sur un marketplace artistique. Développée dans le cadre "
        "de notre projet de synthèse en filière Développement Digital (option Web Full Stack), "
        "l'application répond à un besoin croissant des artistes marocains et internationaux de "
        "présenter, organiser et monétiser leur travail créatif dans un environnement numérique sécurisé."
    ))
    add_para(doc, (
        "La solution repose sur une architecture en trois couches : un frontend React 19 avec Vite et "
        "Tailwind CSS, un backend API REST Laravel 12 avec authentification Sanctum, et un microservice "
        "FastAPI intégrant Google Gemini Vision pour la validation automatique des œuvres et la "
        "génération de tags techniques. Le marketplace intègre Stripe pour les paiements en dirhams "
        "marocains (MAD), avec génération automatique de certificats de licence et de fichiers PDF."
    ))
    add_para(doc, (
        "Sketchify propose également des fonctionnalités sociales (suivi d'artistes, messagerie privée, "
        "commentaires), un lecteur flipbook interactif, des sessions live YouTube, un panneau "
        "d'administration complet et une internationalisation en cinq langues. Ce rapport présente "
        "le contexte, l'analyse des besoins, la conception UML/MERISE, la méthodologie Agile adoptée, "
        "la réalisation technique, les tests effectués et les perspectives d'évolution."
    ))
    add_para(doc, "Mots-clés : React, Laravel, FastAPI, Marketplace, Intelligence Artificielle, Gemini, Stripe, PFE.", italic=True)

    add_heading(doc, "Abstract", 1)
    add_para(doc, (
        "Sketchify is a full-stack web platform for digitizing physical sketchbooks and selling them "
        "on an artistic marketplace. Built as our final-year synthesis project in Full Stack Web "
        "Development, the application addresses artists' need to showcase, organize, and monetize "
        "their creative work in a secure digital environment."
    ))
    add_para(doc, (
        "The solution uses a three-tier architecture: a React 19 frontend with Vite and Tailwind CSS, "
        "a Laravel 12 REST API with Sanctum authentication, and a FastAPI microservice powered by "
        "Google Gemini Vision for artwork validation and automatic technique tagging. The marketplace "
        "integrates Stripe for payments in Moroccan dirhams (MAD), with automatic license certificate "
        "and PDF generation."
    ))
    add_para(doc, "Keywords: React, Laravel, FastAPI, Marketplace, Artificial Intelligence, Gemini, Stripe, Capstone Project.", italic=True)

    add_page_break(doc)

    # ── TABLE DES MATIÈRES placeholder ──
    add_heading(doc, "Table des matières", 1)
    add_para(doc, "[Insérer la table des matières automatique de Word : Références > Table des matières]", italic=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_page_break(doc)

    # ── LISTE DES FIGURES ──
    add_heading(doc, "Liste des figures", 1)
    add_para(doc, "[Insérer la liste des figures automatique après ajout des captures et diagrammes]", italic=True, align=WD_ALIGN_PARAGRAPH.CENTER)
    add_page_break(doc)

    # ── INTRODUCTION GÉNÉRALE ──
    add_heading(doc, "Introduction générale", 1)
    add_para(doc, (
        "Le numérique transforme en profondeur les pratiques artistiques et les modes de diffusion "
        "de l'art contemporain. Les artistes, qu'ils soient émergents ou confirmés, cherchent "
        "des outils leur permettant de numériser leurs carnets de croquis, de les organiser "
        "professionnellement et de les proposer à un public plus large, voire de les commercialiser "
        "en toute légalité grâce à des licences numériques."
    ))
    add_para(doc, (
        "Au Maroc, l'écosystème créatif connaît une dynamique remarquable, portée par la montée "
        "en puissance des créateurs indépendants, des plateformes sociales et des solutions de "
        "paiement en ligne. Cependant, les outils existants — réseaux sociaux généralistes, "
        "places de marché d'images stock ou portfolios statiques — ne répondent pas spécifiquement "
        "aux besoins des artistes de carnets de croquis : gestion page par page, présentation "
        "flipbook, protection contre la copie, modération du contenu et monétisation locale en MAD."
    ))
    add_para(doc, (
        "C'est dans ce contexte que s'inscrit Sketchify, notre projet de fin d'études. Il s'agit "
        "d'une plateforme web full stack conçue pour permettre aux artistes de digitaliser leurs "
        "carnets, de les gérer dans un studio virtuel, de les vendre sur un marketplace social, "
        "et aux collectionneurs de les découvrir, les acheter et les consulter dans un lecteur "
        "interactif de type flipbook."
    ))
    add_para(doc, (
        "Ce rapport s'articule autour des axes suivants :"
    ))
    add_bullet(doc, "Le contexte et la problématique du projet ;")
    add_bullet(doc, "L'étude de l'existant et l'analyse des besoins fonctionnels et non fonctionnels ;")
    add_bullet(doc, "La gestion de projet selon la méthodologie Agile/Scrum ;")
    add_bullet(doc, "La conception UML et MERISE (cas d'utilisation, classes, séquences, modèle de données) ;")
    add_bullet(doc, "La réalisation technique (frontend, backend, microservice IA, intégrations tierces) ;")
    add_bullet(doc, "Les tests, la validation et le déploiement ;")
    add_bullet(doc, "La conclusion et les perspectives d'évolution.")

    add_page_break(doc)

    # ── PRÉSENTATION DU PROJET ──
    add_heading(doc, "Présentation générale du projet Sketchify", 1)
    add_para(doc, (
        "Sketchify est une plateforme web full stack développée en monorepo. Elle connecte "
        "artistes et collectionneurs autour de carnets de croquis numériques. Cette section "
        "présente une vue d'ensemble des modules livrés avant d'entrer dans l'analyse détaillée."
    ))
    add_table(doc,
        ["Module", "Description", "Technologies clés"],
        [
            ["Landing publique", "Page d'accueil marketing, découverte, CTA inscription", "React, Tailwind, i18next"],
            ["Authentification", "Email, Google OAuth, vérification, reset password", "Sanctum, bcrypt, mail Laravel"],
            ["Studio Artiste", "CRUD carnets, wizard, upload, archivage, dashboard", "React, DnD-kit, Axios"],
            ["Pipeline IA", "Validation artwork, tags techniques automatiques", "FastAPI, Gemini 2.5 Flash"],
            ["Marketplace", "Listing, checkout, licences, PDF, certificats", "Stripe, FulfillPurchase, Jobs"],
            ["Viewer Flipbook", "Lecture immersive, watermark, progression", "RealBook.jsx, pdfjs-dist"],
            ["Social", "Follows, likes, commentaires, avis vérifiés", "Eloquent, API REST"],
            ["Messagerie", "Chat privé texte/image/audio, blocage", "Conversations, polling/Reverb"],
            ["Live YouTube", "Sessions planifiées, embed player, rappels", "Scheduler, YouTubeEmbed"],
            ["Bibliothèque", "Achats, listes personnalisées, historique", "LibraryList, Redux"],
            ["Administration", "Modération, stats, payouts, paramètres", "AdminLayout, Recharts"],
            ["i18n", "5 langues UI + traduction DeepL contenu dynamique", "i18next, TranslationController"],
        ]
    )
    add_placeholder(doc, "Figure 0.1 — Vue d'ensemble de l'application Sketchify", height_cm=12,
                    caption="Figure 0.1 — [Insérer schéma ou montage des interfaces principales de Sketchify]")

    add_page_break(doc)

    # ── CHAPITRE 1 : CONTEXTE ET PROBLÉMATIQUE ──
    add_heading(doc, "Chapitre 1 — Contexte et problématique", 1)

    add_heading(doc, "1.1 Contexte général", 2)
    add_para(doc, (
        "La transformation digitale touche l'ensemble des secteurs économiques et culturels. "
        "Dans le domaine des arts visuels, les artistes disposent aujourd'hui de smartphones "
        "haute résolution, de scanners portables et de tablettes graphiques, facilitant la "
        "capture numérique de leurs œuvres sur papier. Parallèlement, les consommateurs d'art "
        "numérique recherchent des expériences immersives de consultation et des garanties "
        "juridiques lors de l'achat de licences."
    ))
    add_para(doc, (
        "Le marché marocain des créateurs indépendants connaît une croissance soutenue, "
        "notamment dans les domaines de l'illustration, du croquis architectural, du dessin "
        "de mode et de l'art conceptuel. Les artistes locaux expriment un besoin de visibilité "
        "internationale tout en conservant une ancrage économique local, notamment via des "
        "paiements en dirhams marocains et des frais de plateforme adaptés."
    ))

    add_heading(doc, "1.2 Problématique", 2)
    add_para(doc, (
        "Comment concevoir et développer une plateforme web full stack permettant aux artistes "
        "de digitaliser, organiser, protéger et commercialiser leurs carnets de croquis, tout "
        "en offrant aux collectionneurs une expérience de lecture immersive et sécurisée, "
        "avec modération automatisée par intelligence artificielle et gestion administrative "
        "complète ?"
    ))

    add_heading(doc, "1.3 Objectifs du projet", 2)
    add_para(doc, "Les objectifs principaux de Sketchify sont les suivants :")
    add_bullet(doc, "Permettre la création et la gestion de carnets de croquis numériques (upload, réorganisation, couverture, archivage) ;")
    add_bullet(doc, "Valider automatiquement les contenus uploadés via un pipeline IA (Gemini Vision) ;")
    add_bullet(doc, "Proposer un marketplace avec paiement Stripe, licences personnelles/commerciales et livraison PDF ;")
    add_bullet(doc, "Offrir un lecteur flipbook avec suivi de progression et protection watermark ;")
    add_bullet(doc, "Intégrer des fonctionnalités sociales (suivi, likes, commentaires, messagerie) ;")
    add_bullet(doc, "Supporter les sessions live YouTube pour le dessin en direct ;")
    add_bullet(doc, "Fournir un panneau d'administration pour la modération et la gestion de la plateforme ;")
    add_bullet(doc, "Assurer l'internationalisation (EN, FR, ES, DE, AR) et la traduction dynamique (DeepL).")

    add_heading(doc, "1.4 Périmètre et contraintes", 2)
    add_para(doc, (
        "Le périmètre fonctionnel couvre l'ensemble du cycle de vie d'un carnet de croquis : "
        "de la création par l'artiste jusqu'à l'achat et la consultation par le collectionneur, "
        "en passant par la modération administrative. Les contraintes techniques incluent "
        "l'utilisation obligatoire d'une stack web moderne (React, Laravel, API REST), "
        "la compatibilité multi-navigateurs, la responsivité mobile et la sécurisation "
        "des échanges (HTTPS, tokens Sanctum, validation Stripe)."
    ))
    add_para(doc, (
        "Le projet est réalisé en binôme (Zahira KTAIB et Aya El Assri) sur une période "
        "correspondant à l'année universitaire 2025–2026, avec un MVP (Minimum Viable Product) "
        "fonctionnel en environnement de développement local."
    ))

    add_heading(doc, "1.5 Cahier des charges résumé", 2)
    add_para(doc, (
        "Le cahier des charges initial, validé avec l'encadrant, définissait les livrables "
        "suivants : (1) une application web responsive accessible sur desktop et mobile, "
        "(2) un back-office administrateur complet, (3) un pipeline IA de validation des uploads, "
        "(4) un module de paiement en ligne, (5) une documentation technique et un rapport "
        "de projet. Sketchify répond à l'ensemble de ces exigences dans sa version MVP 1.0."
    ))

    add_heading(doc, "1.6 Planning prévisionnel", 2)
    add_table(doc,
        ["Phase", "Période", "Livrables"],
        [
            ["Analyse & conception", "Semaines 1–4", "Besoins, UML, MCD, backlog Scrum"],
            ["Sprint 1–2", "Semaines 5–8", "Auth, studio artiste, upload pages"],
            ["Sprint 3–4", "Semaines 9–12", "IA Gemini, marketplace Stripe, viewer"],
            ["Sprint 5–6", "Semaines 13–16", "Admin, social, live YouTube, chat"],
            ["Sprint 7 + Rédaction", "Semaines 17–20", "i18n, tests, rapport PFE, soutenance"],
        ]
    )

    add_page_break(doc)

    # ── CHAPITRE 2 : ÉTUDE DE L'EXISTANT ──
    add_heading(doc, "Chapitre 2 — Étude de l'existant", 1)

    add_heading(doc, "2.1 Analyse comparative des solutions existantes", 2)
    add_table(doc,
        ["Plateforme", "Points forts", "Limites par rapport à Sketchify"],
        [
            ["Instagram / Behance", "Large audience, portfolio visuel", "Pas de gestion page par page, pas de marketplace intégré, pas de flipbook"],
            ["Etsy / Gumroad", "Vente de produits créatifs", "Orienté produits physiques/numériques génériques, pas de studio artistique dédié"],
            ["ArtStation", "Portfolio professionnel 3D/2D", "Pas de gestion de carnets, pas de sessions live, pas de messagerie intégrée"],
            ["Google Arts & Culture", "Consultation d'œuvres numérisées", "Pas de création/upload, pas de marketplace pour artistes indépendants"],
            ["Notion / Drive", "Organisation de fichiers", "Pas de viewer flipbook, pas de monétisation, pas de communauté artistique"],
        ]
    )

    add_heading(doc, "2.2 Analyse détaillée des lacunes du marché", 2)
    add_para(doc, (
        "Au-delà du tableau comparatif, plusieurs lacunes structurelles justifient le développement "
        "de Sketchify. Premièrement, aucune plateforme ne propose une gestion native de carnets "
        "multi-pages avec réorganisation drag-and-drop et sélection de couverture. Deuxièmement, "
        "la monétisation en dirhams marocains avec calcul automatique de commissions et demandes "
        "de payout intégrées est absente des solutions internationales. Troisièmement, la "
        "validation automatique du contenu artistique par IA constitue un différenciateur "
        "technique majeur pour la modération à grande échelle."
    ))
    add_para(doc, (
        "Enfin, l'expérience de lecture flipbook avec protection watermark, combinée à un "
        "écosystème social (follows, chat, live YouTube), crée une proposition de valeur "
        "holistique que les outils généralistes ne peuvent pas reproduire sans refonte complète."
    ))

    add_heading(doc, "2.3 Synthèse de l'étude comparative", 2)
    add_para(doc, (
        "L'analyse comparative révèle un positionnement unique pour Sketchify : une plateforme "
        "spécialisée dans les carnets de croquis, combinant studio de création, marketplace "
        "monétisé en MAD, pipeline IA de validation, lecteur flipbook protégé et fonctionnalités "
        "sociales intégrées. Aucune solution existante ne couvre l'ensemble de cette chaîne "
        "de valeur de manière cohérente."
    ))

    add_placeholder(doc, "Figure 2.1 — Tableau comparatif visuel des plateformes concurrentes", height_cm=8,
                    caption="Figure 2.1 — [Insérer tableau comparatif illustré ou infographie]")

    add_page_break(doc)

    # ── CHAPITRE 3 : ANALYSE DES BESOINS ──
    add_heading(doc, "Chapitre 3 — Analyse des besoins", 1)

    add_heading(doc, "3.1 Acteurs du système", 2)
    add_table(doc,
        ["Acteur", "Description", "Rôle principal"],
        [
            ["Visiteur", "Utilisateur non authentifié", "Consulter landing, marketplace public, profils artistes"],
            ["Utilisateur / Collectionneur", "Compte enregistré", "Acheter, sauvegarder en bibliothèque, suivre, commenter, messagerie"],
            ["Artiste", "Créateur vérifié (is_artist)", "Créer carnets, vendre, sessions live, recevoir paiements"],
            ["Administrateur", "Modérateur plateforme", "Gérer utilisateurs, modérer contenu, payouts, paramètres"],
        ]
    )

    add_heading(doc, "3.2 Besoins fonctionnels", 2)
    add_table(doc,
        ["Module", "Besoins fonctionnels clés"],
        [
            ["Authentification", "Inscription email + code 6 chiffres, login Sanctum, Google OAuth, reset password, onboarding artiste"],
            ["Studio Artiste", "Wizard 4 étapes, upload/réorganisation pages, archivage, dashboard statistiques"],
            ["Marketplace", "Listing public, checkout Stripe (MAD), PDF + certificat, token download 72h, plans Basic/Pro"],
            ["Social", "Follows, likes, commentaires, messagerie (texte/image/audio), notifications, avis vérifiés"],
            ["Administration", "Modération carnets, ban users, payouts, file IA, paramètres plateforme"],
            ["Live & Viewer", "Sessions YouTube, lecteur flipbook, watermark, progression de lecture"],
        ]
    )

    add_heading(doc, "3.3 Besoins non fonctionnels", 2)
    add_table(doc,
        ["ID", "Catégorie", "Exigence"],
        [
            ["BNF01", "Performance", "Temps de réponse API < 500 ms pour les requêtes courantes"],
            ["BNF02", "Sécurité", "Authentification Sanctum, hachage bcrypt, validation webhook Stripe"],
            ["BNF03", "Disponibilité", "Mode maintenance administrable sans perte de données"],
            ["BNF04", "Scalabilité", "Architecture modulaire (microservice IA séparé)"],
            ["BNF05", "Internationalisation", "Support 5 langues + traduction dynamique DeepL"],
            ["BNF06", "Responsive", "Interface adaptée mobile, tablette et desktop"],
            ["BNF07", "Accessibilité", "Page dédiée accessibilité, support RTL pour l'arabe"],
        ]
    )

    add_page_break(doc)

    # ── CHAPITRE 4 : GESTION AGILE / SCRUM ──
    add_heading(doc, "Chapitre 4 — Gestion de projet Agile / Scrum", 1)

    add_heading(doc, "4.1 Choix méthodologique", 2)
    add_para(doc, (
        "Pour la gestion de ce projet de fin d'études, nous avons adopté la méthodologie Agile "
        "Scrum, adaptée au développement itératif d'une application web full stack complexe. "
        "Cette approche permet de livrer des incréments fonctionnels à chaque sprint, "
        "d'intégrer les retours de l'encadrant et de réduire les risques liés à une conception "
        "figée en amont."
    ))

    add_heading(doc, "4.2 Organisation de l'équipe", 2)
    add_table(doc,
        ["Rôle", "Membre", "Responsabilités"],
        [
            ["Product Owner", "Zahira KTAIB & Aya El Assri", "Priorisation du backlog, validation des livrables"],
            ["Scrum Master", "Zahira KTAIB", "Animation des cérémonies, levée des blocages"],
            ["Développeuse Frontend", "Aya El Assri", "React, Redux, Tailwind, composants UI"],
            ["Développeuse Backend", "Zahira KTAIB", "Laravel, API REST, migrations, jobs"],
            ["Développement conjoint", "Binôme", "Microservice IA, intégrations Stripe/Gemini, tests"],
        ]
    )

    add_heading(doc, "4.3 Product Backlog", 2)
    add_para(doc, "Le product backlog regroupe les user stories priorisées par valeur métier :")
    add_table(doc,
        ["Priorité", "User Story", "Story Points"],
        [
            ["P1", "En tant qu'artiste, je veux créer un carnet et uploader mes pages", "8"],
            ["P1", "En tant qu'artiste, je veux que mes uploads soient validés par l'IA", "5"],
            ["P1", "En tant qu'acheteur, je veux acheter un carnet via Stripe", "8"],
            ["P2", "En tant qu'utilisateur, je veux consulter un carnet en mode flipbook", "5"],
            ["P2", "En tant qu'artiste, je veux lister mon carnet sur le marketplace", "3"],
            ["P2", "En tant qu'admin, je veux modérer les carnets et utilisateurs", "8"],
            ["P3", "En tant qu'artiste, je veux organiser une session live YouTube", "5"],
            ["P3", "En tant qu'utilisateur, je veux envoyer des messages privés", "8"],
            ["P3", "En tant qu'admin, je veux traiter les demandes de payout", "5"],
            ["P4", "En tant qu'utilisateur, je veux changer la langue de l'interface", "3"],
        ]
    )

    add_heading(doc, "4.4 Planification des sprints", 2)
    add_table(doc,
        ["Sprint", "Durée", "Objectif", "Livrables"],
        [
            ["Sprint 0", "1 sem.", "Setup & architecture", "Monorepo, auth Sanctum, structure frontend"],
            ["Sprint 1", "2 sem.", "Studio artiste", "CRUD carnets, upload pages, wizard création"],
            ["Sprint 2", "2 sem.", "Pipeline IA", "Microservice FastAPI, validation Gemini, tags auto"],
            ["Sprint 3", "2 sem.", "Marketplace", "Listing, Stripe checkout, PDF, certificats"],
            ["Sprint 4", "2 sem.", "Social & Viewer", "Flipbook, follows, likes, commentaires"],
            ["Sprint 5", "2 sem.", "Admin & Modération", "Dashboard admin, modération, rapports"],
            ["Sprint 6", "2 sem.", "Live & Chat", "Sessions YouTube, messagerie privée"],
            ["Sprint 7", "1 sem.", "i18n & Finitions", "5 langues, DeepL, tests, documentation"],
        ]
    )

    add_placeholder(doc, "Figure 4.1 — Burndown chart du projet", height_cm=8,
                    caption="Figure 4.1 — [Insérer burndown chart ou graphique d'avancement des sprints]")

    add_heading(doc, "4.5 Cérémonies Scrum", 2)
    add_bullet(doc, "Sprint Planning (2h) — Début de chaque sprint : sélection des user stories et estimation ;")
    add_bullet(doc, "Daily Scrum (15 min) — Point quotidien sur l'avancement et les blocages ;")
    add_bullet(doc, "Sprint Review (1h) — Démonstration des fonctionnalités à l'encadrant ;")
    add_bullet(doc, "Sprint Retrospective (45 min) — Amélioration continue du processus.")

    add_heading(doc, "4.6 Outils de gestion", 2)
    add_bullet(doc, "GitHub — Gestion du code source, branches feature, pull requests et revues de code ;")
    add_bullet(doc, "Trello — Tableau Kanban pour le suivi visuel des tâches par sprint ;")
    add_bullet(doc, "Discord — Communication quotidienne de l'équipe et échanges avec l'encadrant.")

    add_placeholder(doc, "Figure 4.2 — Capture du tableau Trello / GitHub Projects", height_cm=10,
                    caption="Figure 4.2 — [Insérer capture d'écran du tableau de gestion de projet]")

    add_heading(doc, "4.7 Definition of Done (DoD)", 2)
    add_para(doc, "Une user story est considérée terminée lorsque :")
    add_bullet(doc, "Le code est mergé sur la branche principale via pull request revue ;")
    add_bullet(doc, "Les tests manuels du scénario sont validés ;")
    add_bullet(doc, "L'interface est responsive (mobile + desktop) ;")
    add_bullet(doc, "La documentation API ou composant est mise à jour si nécessaire ;")
    add_bullet(doc, "Aucune régression sur les modules existants n'est constatée.")

    add_heading(doc, "4.8 Difficultés rencontrées et solutions", 2)
    add_table(doc,
        ["Difficulté", "Impact", "Solution adoptée"],
        [
            ["Latence API Gemini", "Upload pages lent", "Job asynchrone + file d'attente admin"],
            ["Synchronisation binôme", "Conflits Git", "Branches feature + revues PR systématiques"],
            ["Webhook Stripe en local", "Tests paiement difficiles", "MockCheckoutController + ngrok"],
            ["Gestion RTL arabe", "Layout cassé", "CSS direction-aware + locales admin séparées"],
            ["Taille images uploadées", "Stockage rapide saturé", "Compression + limites PlanConfig"],
        ]
    )

    add_page_break(doc)

    # ── CHAPITRE 5 : CONCEPTION UML / MERISE ──
    add_heading(doc, "Chapitre 5 — Conception UML / MERISE", 1)

    add_heading(doc, "5.1 Diagramme de cas d'utilisation global", 2)
    add_para(doc, (
        "Le diagramme de cas d'utilisation global modélise les interactions entre les quatre "
        "acteurs principaux (Visiteur, Utilisateur, Artiste, Administrateur) et le système Sketchify. "
        "Les cas d'utilisation couvrent l'authentification, la gestion des carnets, le marketplace, "
        "la consultation, la messagerie, les sessions live et l'administration."
    ))
    add_placeholder(doc, "Figure 5.1 — Diagramme de cas d'utilisation global", height_cm=12,
                    caption="Figure 5.1 — [Insérer diagramme de cas d'utilisation UML — acteurs et cas d'utilisation]")

    add_heading(doc, "5.1 bis Description des cas d'utilisation principaux", 2)
    add_table(doc,
        ["Cas d'utilisation", "Acteur", "Description"],
        [
            ["UC01 — S'inscrire", "Visiteur", "Créer un compte avec vérification email"],
            ["UC02 — Créer un carnet", "Artiste", "Wizard 4 étapes, upload pages, couverture"],
            ["UC03 — Valider contenu IA", "Système", "Gemini analyse et tague chaque page"],
            ["UC04 — Acheter un carnet", "Collectionneur", "Checkout Stripe, réception PDF"],
            ["UC05 — Lire un carnet", "Acheteur", "Flipbook avec watermark et progression"],
            ["UC06 — Modérer un carnet", "Admin", "Approuver, rejeter ou masquer"],
            ["UC07 — Planifier live", "Artiste", "Créer session YouTube planifiée"],
            ["UC08 — Messagerie privée", "Utilisateur", "Échange texte/image/audio"],
        ]
    )

    add_heading(doc, "5.2 Diagramme de classes", 2)
    add_para(doc, (
        "Le diagramme de classes modélise les entités principales du domaine Sketchify et leurs "
        "associations. Les classes centrales sont User, Sketchbook, Page, Purchase, Comment, "
        "LiveSession, Conversation et Message."
    ))
    add_para(doc, "Relations principales :")
    add_bullet(doc, "Un User possède plusieurs Sketchbooks (1:N) ;")
    add_bullet(doc, "Un Sketchbook contient plusieurs Pages (1:N) ;")
    add_bullet(doc, "Un User (acheteur) effectue plusieurs Purchases (1:N) ;")
    add_bullet(doc, "Un Sketchbook reçoit plusieurs Comments et Likes (1:N) ;")
    add_bullet(doc, "Un User suit d'autres Users via Follow (N:N) ;")
    add_bullet(doc, "Deux Users échangent des Messages via une Conversation (N:N).")

    add_placeholder(doc, "Figure 5.2 — Diagramme de classes", height_cm=12,
                    caption="Figure 5.2 — [Insérer diagramme de classes UML complet]")

    add_heading(doc, "5.3 Diagrammes de séquence", 2)

    add_heading(doc, "5.3.1 Séquence — Upload et validation IA d'une page", 3)
    add_para(doc, (
        "Lorsqu'un artiste upload une page, Laravel appelle le microservice FastAPI (/analyze) "
        "via ArtAiValidator. Si l'image est validée comme artwork, un job ProcessSketchbookPageJob "
        "génère les tags techniques via /tags."
    ))
    add_placeholder(doc, "Figure 5.3 — Séquence upload IA", height_cm=9,
                    caption="Figure 5.3 — [Insérer diagramme de séquence — Upload et validation IA]")

    add_heading(doc, "5.3.2 Séquence — Achat marketplace via Stripe", 3)
    add_para(doc, (
        "Le collectionneur initie un checkout Stripe. À la confirmation du webhook, le service "
        "FulfillPurchase crée la Purchase, calcule les commissions, met à jour le solde artiste "
        "et lance la génération PDF en arrière-plan."
    ))
    add_placeholder(doc, "Figure 5.4 — Séquence achat Stripe", height_cm=9,
                    caption="Figure 5.4 — [Insérer diagramme de séquence — Achat marketplace Stripe]")

    add_heading(doc, "5.4 Modèle Conceptuel de Données (MCD)", 2)
    add_para(doc, (
        "Le MCD identifie 22 entités principales organisées autour de l'entité User. "
        "Les cardinalités respectent les contraintes métier : un achat est unique par "
        "couple (acheteur, carnet, type de licence)."
    ))
    add_placeholder(doc, "Figure 5.5 — MCD MERISE", height_cm=12,
                    caption="Figure 5.5 — [Insérer Modèle Conceptuel de Données (MCD) MERISE]")

    add_heading(doc, "5.5 Modèle Logique de Données (MLD)", 2)
    add_table(doc,
        ["Table", "Clé primaire", "Clés étrangères principales"],
        [
            ["users", "id", "—"],
            ["sketchbooks", "id", "user_id → users"],
            ["pages", "id", "sketchbook_id → sketchbooks"],
            ["purchases", "id", "buyer_id, artist_id, sketchbook_id"],
            ["comments", "id", "user_id, sketchbook_id"],
            ["follows", "id", "follower_id, followed_id → users"],
            ["live_sessions", "id", "user_id → users"],
            ["conversations", "id", "user_one_id, user_two_id → users"],
            ["messages", "id", "conversation_id, sender_id"],
            ["payouts", "id", "user_id → users"],
            ["settings", "id", "— (clé-valeur plateforme)"],
        ]
    )

    add_placeholder(doc, "Figure 5.6 — MLD MERISE", height_cm=9,
                    caption="Figure 5.6 — [Insérer Modèle Logique de Données (MLD) MERISE]")

    add_heading(doc, "5.6 Modèle Physique de Données (MPD)", 2)
    add_para(doc, (
        "Le MPD est implémenté via les migrations Laravel. La base de données par défaut est "
        "SQLite (développement), avec support MySQL en production. Les types de colonnes respectent "
        "les conventions Laravel (bigIncrements, timestamps, soft deletes où applicable)."
    ))
    add_para(doc, "Exemple de structure de la table sketchbooks :")
    add_table(doc,
        ["Colonne", "Type", "Description"],
        [
            ["id", "BIGINT UNSIGNED", "Identifiant unique"],
            ["user_id", "BIGINT UNSIGNED", "Artiste propriétaire"],
            ["title", "VARCHAR(255)", "Titre du carnet"],
            ["slug", "VARCHAR(255)", "URL-friendly slug"],
            ["cover_image", "VARCHAR(255)", "Chemin image de couverture"],
            ["tags", "JSON", "Tags techniques (IA + manuels)"],
            ["personal_price", "DECIMAL(10,2)", "Prix licence personnelle (MAD)"],
            ["commercial_price", "DECIMAL(10,2)", "Prix licence commerciale (MAD)"],
            ["is_listed", "BOOLEAN", "Visible sur marketplace"],
            ["review_status", "ENUM", "pending / approved / rejected"],
            ["created_at", "TIMESTAMP", "Date de création"],
        ]
    )

    add_heading(doc, "5.7 Architecture technique", 2)
    add_para(doc, (
        "L'architecture de Sketchify suit un modèle en trois tiers avec séparation claire "
        "des responsabilités :"
    ))
    add_bullet(doc, "Tier Présentation — React 19 SPA (Vite), Redux Toolkit, Tailwind CSS ;")
    add_bullet(doc, "Tier Métier — Laravel 12 API REST, Sanctum, Jobs/Queue, Scheduler ;")
    add_bullet(doc, "Tier IA — FastAPI microservice (Gemini 2.5 Flash) ;")
    add_bullet(doc, "Tier Données — SQLite/MySQL, stockage fichiers local/S3.")

    add_placeholder(doc, "Figure 5.7 — Architecture 3-tiers", height_cm=9,
                    caption="Figure 5.7 — [Insérer diagramme d'architecture technique 3-tiers]")

    add_page_break(doc)

    # ── CHAPITRE 5 bis : CHOIX TECHNOLOGIQUES ──
    add_heading(doc, "Chapitre 5 bis — Choix technologiques et justification", 1)

    add_heading(doc, "5 bis.1 Frontend : React et écosystème moderne", 2)
    add_para(doc, (
        "Le choix de React 19 s'appuie sur sa maturité, sa communauté active et sa compatibilité "
        "avec les exigences d'une SPA riche en interactions (drag-and-drop, flipbook, chat). "
        "Vite 7 remplace Create React App pour des temps de compilation quasi instantanés en "
        "développement. Tailwind CSS 4 permet un design system cohérent et responsive sans "
        "surcouche CSS lourde. Redux Toolkit centralise l'état d'authentification et simplifie "
        "la gestion des tokens Sanctum côté client."
    ))

    add_heading(doc, "5 bis.2 Backend : Laravel 12", 2)
    add_para(doc, (
        "Laravel 12 offre un ORM Eloquent puissant pour modéliser les 22 entités du projet, "
        "un système de migrations versionnées, des jobs asynchrones pour le pipeline IA et la "
        "génération PDF, ainsi que Sanctum pour l'authentification API stateless. Le framework "
        "facilite également la mise en place de middlewares de rôle (admin, artist, not_banned) "
        "et d'un scheduler pour les sessions live."
    ))

    add_heading(doc, "5 bis.3 Microservice IA : FastAPI + Gemini", 2)
    add_para(doc, (
        "La séparation du service IA en microservice Python FastAPI permet d'isoler les appels "
        "à l'API Gemini, de scaler indépendamment le traitement d'images et de remplacer le "
        "modèle IA sans impacter le backend PHP. FastAPI génère automatiquement une documentation "
        "OpenAPI (/docs) utile pour le débogage."
    ))

    add_heading(doc, "5 bis.4 Base de données et stockage", 2)
    add_para(doc, (
        "SQLite en développement simplifie l'onboarding du projet (aucun serveur DB requis). "
        "MySQL en production assure la robustesse et la scalabilité. Les fichiers uploadés "
        "(pages, couvertures, messages) sont stockés sur le disque public Laravel, avec "
        "possibilité de basculer vers AWS S3 ou Cloudflare R2 via configuration .env."
    ))

    add_heading(doc, "5 bis.5 Intégrations tierces", 2)
    add_table(doc,
        ["Service", "Rôle", "Justification du choix"],
        [
            ["Stripe", "Paiements marketplace et abonnements Pro", "Standard industrie, support MAD, webhooks fiables"],
            ["Google Gemini", "Validation artwork et tags techniques", "Vision multimodale performante, API accessible"],
            ["Google OAuth", "Connexion sociale", "Réduction friction inscription, confiance utilisateur"],
            ["YouTube", "Sessions live embarquées", "Infrastructure streaming éprouvée, coût nul pour l'artiste"],
            ["DeepL", "Traduction dynamique", "Qualité supérieure pour contenu utilisateur multilingue"],
        ]
    )

    add_page_break(doc)

    # ── CHAPITRE 6 : RÉALISATION ET DÉVELOPPEMENT ──
    add_heading(doc, "Chapitre 6 — Réalisation et développement", 1)

    add_heading(doc, "6.1 Environnement de développement", 2)
    add_table(doc,
        ["Composant", "Technologie", "Version"],
        [
            ["Frontend", "React + Vite + Tailwind CSS", "19 / 7 / 4"],
            ["Backend", "Laravel + PHP", "12 / 8.2+"],
            ["Microservice IA", "FastAPI + Python", "0.111 / 3.10+"],
            ["Base de données", "SQLite (dev) / MySQL (prod)", "—"],
            ["Authentification", "Laravel Sanctum", "4.x"],
            ["Paiements", "Stripe PHP SDK", "16.x"],
            ["IA", "Google Gemini Vision", "2.5 Flash"],
            ["Conteneurisation", "start_project.bat (Windows)", "—"],
        ]
    )

    add_heading(doc, "6.2 Frontend — React", 2)
    add_para(doc, (
        "Le frontend est une Single Page Application (SPA) construite avec React 19 et Vite 7. "
        "Le routage est géré par React Router DOM 7 avec des routes protégées (ProtectedRoute, "
        "ArtistRoute) et un layout admin dédié. L'état global est centralisé via Redux Toolkit "
        "(authSlice pour l'authentification)."
    ))
    add_para(doc, "Structure des pages par domaine :")
    add_bullet(doc, "PublicLanding, MarketplaceBrowse — pages publiques ;")
    add_bullet(doc, "UserLanding, MyLibrary, Explore — espace utilisateur ;")
    add_bullet(doc, "ArtistStudio/* — studio artiste complet ;")
    add_bullet(doc, "admin/* — panneau d'administration ;")
    add_bullet(doc, "Viewer/RealBook — lecteur flipbook interactif.")

    add_heading(doc, "6.2.0 Cartographie des routes frontend", 3)
    add_table(doc,
        ["Route", "Composant", "Accès"],
        [
            ["/", "PublicLanding", "Public"],
            ["/auth", "Login", "Public"],
            ["/marketplace", "MarketplaceBrowse", "Public"],
            ["/user", "UserLanding", "Authentifié"],
            ["/library", "MyLibrary", "Authentifié"],
            ["/artist/sketchbooks", "MySketchbooks", "Artiste"],
            ["/artist/dashboard", "ArtistDashboard", "Artiste"],
            ["/artist/live", "ArtistLivePage", "Artiste"],
            ["/admin", "AdminDashboard", "Admin"],
            ["/live-sessions", "LiveSessionsPage", "Authentifié"],
            ["/chat", "ChatPage", "Authentifié"],
        ]
    )

    add_heading(doc, "6.2.0 bis Parcours utilisateur — Artiste", 3)
    add_para(doc, (
        "Le parcours artiste débute par l'inscription et l'onboarding en trois étapes "
        "(profil personnel, identité visuelle du studio, liens réseaux sociaux). Une fois "
        "artiste activé, l'utilisateur accède au studio via /artist/sketchbooks où il crée "
        "un carnet via le wizard, upload ses pages numérisées, attend la validation IA, "
        "puis publie sur le marketplace en fixant les prix personal/commercial en MAD."
    ))
    add_para(doc, (
        "Les ventes sont suivies dans /artist/sales avec historique des transactions. "
        "L'artiste peut demander un payout de son solde via /artist/settings. Le plan Pro "
        "(/artist/pro) débloque un stockage étendu et des commissions réduites."
    ))

    add_heading(doc, "6.2.0 ter Parcours utilisateur — Collectionneur", 3)
    add_para(doc, (
        "Le collectionneur découvre des carnets via la landing (/user), le marketplace public "
        "ou la page explore (/explore). Il consulte le profil d'un artiste (/profile/:username), "
        "achète une licence via Stripe Checkout, reçoit un email avec token de téléchargement "
        "et consulte le carnet dans le lecteur flipbook (/read). Les achats sont regroupés "
        "dans /library avec possibilité de créer des listes personnalisées."
    ))

    add_placeholder(doc, "Figure 6.1 — Page d'accueil publique", height_cm=10,
                    caption="Figure 6.1 — [Insérer capture d'écran — Landing page Sketchify]")

    add_placeholder(doc, "Figure 6.2 — Studio artiste — Mes carnets", height_cm=10,
                    caption="Figure 6.2 — [Insérer capture d'écran — Studio artiste / Mes carnets]")

    add_heading(doc, "6.2.1 Wizard de création de carnet", 3)
    add_para(doc, (
        "La création d'un carnet suit un assistant en 4 étapes : (1) métadonnées (titre, "
        "description, technique), (2) upload des pages avec drag-and-drop (@dnd-kit), "
        "(3) sélection de la couverture, (4) paramètres de publication et marketplace."
    ))
    add_placeholder(doc, "Figure 6.3 — Wizard création carnet", height_cm=10,
                    caption="Figure 6.3 — [Insérer capture d'écran — Wizard de création de carnet (4 étapes)]")

    add_heading(doc, "6.2.2 Lecteur flipbook", 3)
    add_para(doc, (
        "Le composant RealBook.jsx implémente un lecteur de type flipbook avec suivi de "
        "progression de lecture, watermark CSS anti-screenshot (mix-blend-mode) et "
        "navigation page par page via pdfjs-dist."
    ))
    add_placeholder(doc, "Figure 6.4 — Lecteur flipbook", height_cm=10,
                    caption="Figure 6.4 — [Insérer capture d'écran — Lecteur flipbook avec watermark]")

    add_heading(doc, "6.3 Backend — Laravel API REST", 2)
    add_para(doc, (
        "Le backend expose une API REST JSON sous le préfixe /api. Les routes sont organisées "
        "par middleware : public, auth:sanctum + not_banned, artist, admin. "
        "25 contrôleurs gèrent les domaines fonctionnels."
    ))
    add_para(doc, "Exemple de structure des routes protégées artiste :")
    add_para(doc, "GET /api/artist/dashboard/stats — Statistiques du studio", indent=1)
    add_para(doc, "POST /api/artist/sketchbooks — Création d'un carnet", indent=1)
    add_para(doc, "POST /api/artist/sketchbooks/{id}/pages — Upload d'une page", indent=1)
    add_para(doc, "POST /api/artist/marketplace/list — Lister sur le marketplace", indent=1)
    add_para(doc, "POST /api/artist/live-sessions — Planifier une session live", indent=1)

    add_heading(doc, "6.3.1 Services métier", 3)
    add_bullet(doc, "FulfillPurchase — Traitement idempotent des achats, calcul commissions, génération PDF ;")
    add_bullet(doc, "SketchbookPdfBuilder / LicensePdfBuilder — Génération des documents PDF ;")
    add_bullet(doc, "ArtAiValidator — Validation artwork via microservice IA ;")
    add_bullet(doc, "PlanConfig / PlatformSettings — Configuration centralisée des plans et paramètres.")

    add_heading(doc, "6.3.2 Modèle de données — entités principales", 3)
    add_para(doc, (
        "Le modèle de données comprend 22 entités Eloquent. L'entité User est centrale et "
        "porte les rôles (is_artist, is_admin, is_banned), le plan d'abonnement, le solde "
        "marketplace et les identifiants Stripe. Sketchbook agrège les métadonnées du carnet "
        "(titre, slug, tags JSON, prix, review_status). Page stocke les URLs des images "
        "(originale, thumbnail, watermark) et le statut ai_status."
    ))
    add_para(doc, (
        "Purchase enregistre chaque vente avec le type de licence, les identifiants Stripe "
        "et un download_token unique. Conversation et Message modélisent la messagerie "
        "privée bidirectionnelle. LiveSession gère le cycle de vie des sessions YouTube."
    ))

    add_heading(doc, "6.3.3 Jobs et traitements asynchrones", 3)
    add_table(doc,
        ["Job / Commande", "Déclencheur", "Action"],
        [
            ["ProcessSketchbookPageJob", "Upload page validée", "Appel /tags Gemini, mise à jour tags"],
            ["GenerateDownloadJob", "Achat confirmé", "Génération PDF carnet + certificat licence"],
            ["CheckLiveSessions", "Scheduler (1 min)", "Transition scheduled → live → ended"],
        ]
    )

    add_heading(doc, "6.4 Microservice IA — FastAPI", 2)
    add_para(doc, (
        "Le microservice Python expose deux endpoints principaux : POST /analyze (validation "
        "qu'une image uploadée est bien une œuvre artistique) et POST /tags (génération "
        "automatique de tags de technique : crayon, aquarelle, encre, etc.) via Gemini 2.5 Flash."
    ))
    add_para(doc, "Pipeline IA complet :")
    add_numbered(doc, "Upload page par l'artiste → Laravel stocke l'image ;")
    add_numbered(doc, "ArtAiValidator appelle POST /analyze → rejet si non-artwork ;")
    add_numbered(doc, "ProcessSketchbookPageJob (queue) appelle POST /tags → tags JSON ;")
    add_numbered(doc, "Admin peut retraiter via la file d'attente IA (/admin/ai-queue).")

    add_placeholder(doc, "Figure 6.5 — Résultat validation IA", height_cm=9,
                    caption="Figure 6.5 — [Insérer capture d'écran — Résultat validation/tags IA sur une page]")

    add_heading(doc, "6.5 Module Marketplace et Stripe", 2)
    add_para(doc, (
        "Le marketplace supporte deux types de licences : personnelle (usage privé) et "
        "commerciale (usage professionnel). Les prix sont en MAD. Le checkout utilise "
        "Stripe Checkout Sessions avec webhook de confirmation."
    ))
    add_table(doc,
        ["Plan", "Prix", "Stockage", "Listings", "Commission plateforme"],
        [
            ["Studio Basic (gratuit)", "0 MAD", "500 Mo", "2", "20%"],
            ["Sketchify Pro", "99 MAD/mois · 990 MAD/an", "10 Go", "Illimité", "15%"],
        ]
    )

    add_placeholder(doc, "Figure 6.6 — Page marketplace", height_cm=10,
                    caption="Figure 6.6 — [Insérer capture d'écran — Marketplace / fiche produit]")

    add_placeholder(doc, "Figure 6.7 — Checkout Stripe", height_cm=9,
                    caption="Figure 6.7 — [Insérer capture d'écran — Page de paiement Stripe Checkout]")

    add_heading(doc, "6.6 Module Social et Messagerie", 2)
    add_para(doc, (
        "Le module social inclut le suivi d'artistes (Follow), les likes sur carnets et "
        "commentaires avec système de signalement (CommentReport). La messagerie privée "
        "supporte texte, images, audio, réactions emoji et indicateur de frappe. "
        "Le backend est préparé pour Laravel Reverb (WebSocket) ; le frontend utilise "
        "actuellement du polling."
    ))
    add_heading(doc, "6.7 Module Sessions Live YouTube", 2)
    add_para(doc, (
        "Les artistes planifient des sessions live via URL YouTube. Un scheduler Laravel "
        "met à jour les statuts (scheduled → live → ended). Les utilisateurs consultent "
        "les sessions via un player embarqué (YouTubeEmbed.jsx)."
    ))
    add_placeholder(doc, "Figure 6.8 — Session live et messagerie", height_cm=9,
                    caption="Figure 6.8 — [Insérer captures — Session live YouTube et/ou messagerie privée]")

    add_heading(doc, "6.8 Panneau d'administration", 2)
    add_para(doc, (
        "Le panneau admin (/admin/*) offre une interface complète de gestion accessible "
        "uniquement aux utilisateurs is_admin. Il est internationalisé (EN, FR, ES, DE, AR) "
        "via des fichiers de locale dédiés (frontend/src/locales/admin/)."
    ))
    add_table(doc,
        ["Page admin", "Route", "Fonctionnalités"],
        [
            ["Dashboard", "/admin", "Statistiques globales, graphiques Recharts, recherche"],
            ["Utilisateurs", "/admin/users", "Liste, recherche, bannissement"],
            ["Carnets", "/admin/sketchbooks", "Modération, approbation, masquage"],
            ["Ventes", "/admin/sales", "Rapports, export CSV"],
            ["Marketplace", "/admin/marketplace", "Supervision des listings actifs"],
            ["Payouts", "/admin/payouts", "Approbation des retraits artistes"],
            ["File IA", "/admin/ai-queue", "Retraitement manuel des pages"],
            ["Artistes", "/admin/verify-artists", "Attribution badge vérifié"],
            ["Commentaires", "/admin/comments", "Modération et signalements"],
            ["Paramètres", "/admin/settings", "Maintenance, commissions, inscriptions"],
        ]
    )
    add_placeholder(doc, "Figure 6.9 — Dashboard admin", height_cm=9,
                    caption="Figure 6.9 — [Insérer capture d'écran — Dashboard administrateur]")

    add_heading(doc, "6.9 Authentification et sécurité", 2)
    add_table(doc,
        ["Mécanisme", "Implémentation"],
        [
            ["Authentification API", "Laravel Sanctum — Bearer token"],
            ["Hachage mots de passe", "Bcrypt (12 rounds)"],
            ["Vérification email", "Code 6 chiffres, expiration 15 min"],
            ["OAuth social", "Google OAuth (@react-oauth/google)"],
            ["Contrôle d'accès", "Middleware admin, artist, not_banned"],
            ["Webhook Stripe", "Validation signature Stripe-Signature"],
            ["Téléchargements", "Token 64 caractères, expiration 72h"],
            ["Modération", "Ban utilisateur, masquage carnet, signalement commentaires"],
            ["Protection contenu", "Watermark CSS anti-screenshot dans le viewer"],
        ]
    )

    add_heading(doc, "6.10 Internationalisation", 2)
    add_para(doc, (
        "Interface traduite en 5 langues (EN, FR, ES, DE, AR) via i18next, avec support RTL "
        "pour l'arabe. Traduction dynamique du contenu via DeepL (POST /api/translate)."
    ))
    add_para(doc, (
        "L'architecture i18n sépare les traductions statiques (fichiers JSON dans frontend/src/locales/) "
        "des traductions dynamiques (contenu utilisateur via API). Le panneau admin dispose de "
        "fichiers de locale dédiés (admin/en.json, admin/fr.json, etc.) validés par un script "
        "automatisé (validate-admin-i18n.js) garantissant la cohérence des clés entre langues."
    ))

    add_heading(doc, "6.11 Compétences mobilisées", 2)
    add_table(doc,
        ["Compétence", "Technologie / Outil", "Application dans Sketchify"],
        [
            ["Développement frontend", "React, Tailwind, Redux", "SPA complète, 40+ pages"],
            ["Développement backend", "Laravel, Eloquent, Sanctum", "API REST, 25 contrôleurs"],
            ["Bases de données", "SQLite, migrations Laravel", "22 entités, MCD/MLD/MPD"],
            ["Intelligence artificielle", "FastAPI, Gemini Vision", "Validation et tagging automatique"],
            ["Paiement en ligne", "Stripe Checkout, webhooks", "Marketplace MAD, abonnements Pro"],
            ["Gestion de projet", "Scrum, GitHub, Trello", "7 sprints, backlog, revues"],
            ["Modélisation", "UML, MERISE", "Cas d'utilisation, classes, séquences, MCD"],
            ["Tests & qualité", "PHPUnit, tests manuels", "Scénarios fonctionnels et sécurité"],
        ]
    )

    add_page_break(doc)

    # ── CHAPITRE 7 : TESTS ET VALIDATION ──
    add_heading(doc, "Chapitre 7 — Tests et validation", 1)

    add_heading(doc, "7.1 Stratégie de tests", 2)
    add_para(doc, (
        "La stratégie de tests de Sketchify couvre quatre niveaux : tests unitaires (PHPUnit), "
        "tests fonctionnels manuels par scénario, tests responsive multi-appareils et "
        "tests de sécurité sur les endpoints sensibles."
    ))

    add_heading(doc, "7.2 Tests fonctionnels", 2)
    add_table(doc,
        ["ID", "Scénario", "Résultat attendu", "Statut"],
        [
            ["TF01", "Inscription + vérification email", "Compte créé, code validé, connexion OK", "✓ Validé"],
            ["TF02", "Création carnet 4 étapes", "Carnet créé avec pages uploadées", "✓ Validé"],
            ["TF03", "Upload image non-artistique", "Rejet par IA, message d'erreur", "✓ Validé"],
            ["TF04", "Listing marketplace + achat Stripe", "Purchase créée, PDF généré, token download", "✓ Validé"],
            ["TF05", "Lecteur flipbook + progression", "Navigation pages, reprise lecture", "✓ Validé"],
            ["TF06", "Session live YouTube", "Statut live, embed player fonctionnel", "✓ Validé"],
            ["TF07", "Messagerie privée", "Envoi/réception texte et image", "✓ Validé"],
            ["TF08", "Modération admin — ban user", "Utilisateur banni, token révoqué", "✓ Validé"],
            ["TF09", "Mode maintenance", "503 pour non-admin, accès admin OK", "✓ Validé"],
            ["TF10", "Changement de langue EN→AR", "Interface RTL, textes traduits", "✓ Validé"],
        ]
    )

    add_placeholder(doc, "Figure 7.1 — Résultats tests fonctionnels", height_cm=8,
                    caption="Figure 7.1 — [Insérer captures ou tableau de résultats de tests]")

    add_heading(doc, "7.3 Tests responsive", 2)
    add_para(doc, "L'interface a été testée sur les résolutions suivantes :")
    add_table(doc,
        ["Appareil", "Résolution", "Résultat"],
        [
            ["Desktop", "1920×1080", "OK — Layout complet"],
            ["Laptop", "1366×768", "OK — Sidebar collapsible"],
            ["Tablette", "768×1024", "OK — Navigation adaptée"],
            ["Mobile", "375×667", "OK — Menu hamburger, flipbook tactile"],
        ]
    )

    add_placeholder(doc, "Figure 7.2 — Vue mobile", height_cm=9,
                    caption="Figure 7.2 — [Insérer capture d'écran — Interface responsive mobile]")

    add_heading(doc, "7.4 Tests de sécurité", 2)
    add_bullet(doc, "Accès endpoint admin sans token → 401 Unauthorized ;")
    add_bullet(doc, "Accès endpoint artiste sans rôle is_artist → 403 Forbidden ;")
    add_bullet(doc, "Utilisateur banni → token révoqué, 403 sur toutes routes protégées ;")
    add_bullet(doc, "Webhook Stripe sans signature valide → rejet ;")
    add_bullet(doc, "Token download expiré (>72h) → 410 Gone ;")
    add_bullet(doc, "Double achat même licence → idempotence FulfillPurchase, pas de doublon.")

    add_heading(doc, "7.5 Tests automatisés (PHPUnit)", 2)
    add_para(doc, (
        "Le backend inclut une suite de tests PHPUnit (php artisan test). Les tests couvrent "
        "l'authentification, la création de carnets, les middlewares de rôle et la logique "
        "de fulfillment marketplace."
    ))

    add_heading(doc, "7.6 Validation des performances", 2)
    add_para(doc, (
        "Des tests de charge légers ont été réalisés en environnement local pour valider "
        "le comportement de l'API sous charge modérée. Les endpoints de listing marketplace "
        "et landing répondent en moins de 500 ms pour des jeux de données de test (seeders). "
        "Le pipeline IA est le goulot d'étranglement principal ; son isolation en microservice "
        "permet un scaling horizontal indépendant en production."
    ))

    add_heading(doc, "7.7 Validation métier avec l'encadrant", 2)
    add_para(doc, (
        "À l'issue de chaque sprint review, une démonstration live de l'application a été "
        "présentée à l'encadrant pédagogique. Les retours ont conduit à des ajustements "
        "notamment sur l'ergonomie du wizard de création, la clarté du dashboard admin "
        "et la visibilité du mode maintenance pour les utilisateurs non-administrateurs."
    ))

    add_page_break(doc)

    # ── CHAPITRE 8 : DÉPLOIEMENT ──
    add_heading(doc, "Chapitre 8 — Déploiement", 1)

    add_heading(doc, "8.1 Architecture de déploiement", 2)
    add_para(doc, (
        "En environnement de production, Sketchify nécessite le déploiement de trois services "
        "distincts plus une base de données et un worker de queue :"
    ))
    add_bullet(doc, "Frontend — Build Vite (npm run build) servi par Nginx ou CDN ;")
    add_bullet(doc, "Backend — Laravel sur serveur PHP-FPM (Nginx/Apache) ;")
    add_bullet(doc, "Microservice IA — FastAPI via Uvicorn/Gunicorn ;")
    add_bullet(doc, "Base de données — MySQL 8+ ;")
    add_bullet(doc, "Queue worker — php artisan queue:work pour jobs IA et PDF ;")
    add_bullet(doc, "Scheduler — php artisan schedule:work pour sessions live ;")
    add_bullet(doc, "Stockage — AWS S3 ou Cloudflare R2 pour les fichiers uploadés.")

    add_placeholder(doc, "Figure 8.1 — Architecture de déploiement", height_cm=10,
                    caption="Figure 8.1 — [Insérer diagramme d'architecture de déploiement production]")

    add_heading(doc, "8.2 Variables d'environnement", 2)
    add_table(doc,
        ["Variable", "Service", "Description"],
        [
            ["APP_URL", "Backend", "URL publique de l'API"],
            ["FRONTEND_URL", "Backend", "URL du frontend (CORS, emails)"],
            ["SKETCHIFY_AI_URL", "Backend", "URL du microservice FastAPI"],
            ["GEMINI_API_KEY", "AI Service", "Clé API Google Gemini"],
            ["STRIPE_KEY / STRIPE_SECRET", "Backend", "Clés Stripe (test ou live)"],
            ["DB_CONNECTION", "Backend", "mysql en production"],
            ["AWS_*", "Backend", "Credentials S3 (optionnel)"],
        ]
    )

    add_heading(doc, "8.3 Procédure de déploiement", 2)
    add_numbered(doc, "Cloner le dépôt et configurer les fichiers .env (backend, ai_service) ;")
    add_numbered(doc, "Backend : composer install --optimize-autoloader --no-dev ;")
    add_numbered(doc, "Backend : php artisan migrate --force && php artisan storage:link ;")
    add_numbered(doc, "Backend : php artisan config:cache && php artisan route:cache ;")
    add_numbered(doc, "Frontend : npm install && npm run build ;")
    add_numbered(doc, "AI Service : pip install -r requirements.txt ;")
    add_numbered(doc, "Configurer Nginx reverse proxy vers les trois services ;")
    add_numbered(doc, "Lancer queue worker et scheduler en daemon (Supervisor) ;")
    add_numbered(doc, "Configurer webhook Stripe pointant vers /api/marketplace/webhook.")

    add_heading(doc, "8.4 Environnement de développement local", 2)
    add_para(doc, (
        "Pour le développement local, le script start_project.bat (Windows) lance simultanément "
        "les trois services : Laravel (:8000), Vite (:5173) et FastAPI (:8001). "
        "La base SQLite ne nécessite aucune installation serveur. En mode local/testing, "
        "les jobs IA s'exécutent de manière synchrone (pas de queue worker requis)."
    ))

    add_heading(doc, "8.5 Sécurisation production", 2)
    add_para(doc, (
        "En production, plusieurs mesures complémentaires doivent être appliquées : certificat "
        "SSL/TLS (HTTPS obligatoire), firewall limitant l'accès au microservice IA, rotation "
        "des clés API (Gemini, Stripe, DeepL), sauvegardes automatiques MySQL et monitoring "
        "des logs Laravel (Laravel Pail ou solution externe type Sentry)."
    ))

    add_heading(doc, "8.6 Perspectives de déploiement cloud", 2)
    add_para(doc, (
        "Une architecture cloud typique pour Sketchify pourrait s'appuyer sur : un VPS ou "
        "service PaaS (Railway, Render, DigitalOcean) pour Laravel, un conteneur Docker pour "
        "FastAPI, un bucket S3 pour les fichiers, Cloudflare CDN pour le frontend statique "
        "et un worker Supervisor pour la queue. Cette architecture permet une montée en charge "
        "progressive sans refonte du code applicatif."
    ))

    add_placeholder(doc, "Figure 8.2 — Schéma déploiement cloud", height_cm=10,
                    caption="Figure 8.2 — [Insérer schéma de déploiement cloud recommandé]")

    add_page_break(doc)
    add_heading(doc, "Conclusion générale", 1)
    add_para(doc, (
        "Le projet Sketchify représente la concrétisation de compétences acquises tout au long "
        "de notre formation en Développement Digital, option Web Full Stack. En réponse à la "
        "problématique posée — digitaliser, organiser, protéger et commercialiser des carnets "
        "de croquis — nous avons conçu et développé une plateforme complète articulée autour "
        "de trois services complémentaires."
    ))
    add_para(doc, (
        "Sur le plan technique, Sketchify démontre la maîtrise d'une stack moderne : React 19 "
        "et Tailwind CSS pour une interface réactive et internationalisée, Laravel 12 pour "
        "une API REST robuste et sécurisée, FastAPI et Gemini Vision pour l'intelligence "
        "artificielle appliquée à la modération de contenu, et Stripe pour la monétisation "
        "en dirhams marocains."
    ))
    add_para(doc, (
        "Sur le plan fonctionnel, la plateforme couvre l'intégralité du parcours artiste "
        "(création, studio, marketplace, sessions live, payouts) et collectionneur "
        "(découverte, achat, lecteur flipbook, bibliothèque). Le panneau d'administration "
        "assure la gouvernance de la plateforme avec modération, rapports et paramétrage."
    ))

    add_heading(doc, "Perspectives d'évolution", 2)
    add_bullet(doc, "Migration du polling chat vers Laravel Reverb (WebSocket temps réel) ;")
    add_bullet(doc, "Déploiement production avec MySQL, S3 et CI/CD GitHub Actions ;")
    add_bullet(doc, "Application mobile React Native pour consultation offline ;")
    add_bullet(doc, "NFT / blockchain pour certificats d'authenticité ;")
    add_bullet(doc, "Recommandations IA personnalisées basées sur l'historique de lecture ;")
    add_bullet(doc, "Intégration d'autres passerelles de paiement locales (CMI, PayPal Maroc).")

    add_heading(doc, "Apports personnels", 2)
    add_para(doc, (
        "Ce projet nous a permis de consolider une vision full stack intégrée : de l'analyse "
        "des besoins à la mise en production, en passant par la modélisation UML, le développement "
        "itératif et la rédaction technique. Travailler en binôme a renforcé nos compétences "
        "en communication, gestion de versions Git et répartition des responsabilités. "
        "L'intégration de l'intelligence artificielle et des paiements en ligne nous a confrontées "
        "à des problématiques industrielles concrètes (latence, idempotence, webhooks) rarement "
        "abordées dans des exercices académiques isolés."
    ))
    add_para(doc, (
        "Sketchify constitue ainsi bien plus qu'un simple exercice technique : c'est une "
        "application métier complète, déployable et évolutive, reflet de notre capacité à "
        "concevoir, développer et documenter une solution web professionnelle."
    ))

    add_page_break(doc)

    # ── ANNEXES ──
    add_heading(doc, "Annexes", 1)

    add_heading(doc, "Annexe A — Glossaire", 2)
    add_table(doc,
        ["Terme", "Définition"],
        [
            ["API REST", "Interface de programmation respectant les contraintes REST"],
            ["SPA", "Single Page Application — application web monopage"],
            ["Sanctum", "Package Laravel pour l'authentification API par token"],
            ["MVP", "Minimum Viable Product — produit minimum viable"],
            ["MAD", "Dirham marocain — devise utilisée sur la plateforme"],
            ["Flipbook", "Lecteur simulant le feuilletage d'un livre numérique"],
            ["Webhook", "Callback HTTP déclenché par un service externe (Stripe)"],
            ["Gemini", "Modèle d'IA multimodal de Google (Vision + texte)"],
        ]
    )

    add_heading(doc, "Annexe B — Liste des routes API principales", 2)
    add_table(doc,
        ["Méthode", "Route", "Description"],
        [
            ["POST", "/api/register", "Inscription utilisateur"],
            ["POST", "/api/login", "Connexion — retourne token Sanctum"],
            ["POST", "/api/social-login", "Connexion Google OAuth"],
            ["POST", "/api/verify-email", "Validation code email 6 chiffres"],
            ["GET", "/api/marketplace", "Liste publique des carnets en vente"],
            ["GET", "/api/marketplace/{username}/{slug}", "Détail listing marketplace"],
            ["POST", "/api/marketplace/checkout", "Initier session Stripe Checkout"],
            ["POST", "/api/marketplace/webhook", "Webhook confirmation Stripe"],
            ["GET", "/api/download/{token}", "Téléchargement PDF sécurisé"],
            ["GET", "/api/plans", "Plans et tarifs (Basic / Pro)"],
            ["GET", "/api/user/landing", "Feed personnalisé utilisateur"],
            ["GET", "/api/artist/sketchbooks", "Carnets de l'artiste connecté"],
            ["POST", "/api/artist/sketchbooks", "Créer un carnet"],
            ["POST", "/api/artist/sketchbooks/{id}/pages", "Upload page"],
            ["POST", "/api/artist/marketplace/list", "Lister sur marketplace"],
            ["GET", "/api/artist/live-sessions", "Sessions live de l'artiste"],
            ["POST", "/api/artist/payouts", "Demande de retrait"],
            ["GET", "/api/admin/dashboard/stats", "Statistiques admin"],
            ["POST", "/api/admin/users/{id}/ban", "Bannir un utilisateur"],
            ["POST", "/api/translate", "Traduction DeepL"],
        ]
    )

    add_heading(doc, "Annexe D — Structure du dépôt Git", 2)
    add_para(doc, (
        "Le projet est organisé en monorepo avec trois services et un script de lancement Windows :"
    ))
    add_para(doc, "Sketchify/frontend/src/pages/ — Pages React par domaine fonctionnel", indent=1)
    add_para(doc, "Sketchify/backend/app/Http/Controllers/Api/ — 23 contrôleurs REST", indent=1)
    add_para(doc, "Sketchify/backend/app/Services/Marketplace/ — Fulfillment et PDF", indent=1)
    add_para(doc, "Sketchify/backend/database/migrations/ — Schéma versionné", indent=1)
    add_para(doc, "Sketchify/ai_service/main.py — Endpoints /analyze et /tags", indent=1)
    add_para(doc, "Sketchify/start_project.bat — Lancement simultané des 3 services", indent=1)

    add_heading(doc, "Annexe C — Captures d'écran supplémentaires", 2)
    add_placeholder(doc, "Annexe C — Captures supplémentaires", height_cm=10,
                    caption="Annexe C — [Insérer captures : onboarding artiste, page /plans, bibliothèque, interface multilingue]")

    add_page_break(doc)

    # ── BIBLIOGRAPHIE ──
    add_heading(doc, "Bibliographie et Webographie", 1)
    refs = [
        "React Documentation — https://react.dev/",
        "Laravel 12 Documentation — https://laravel.com/docs/12.x",
        "FastAPI Documentation — https://fastapi.tiangolo.com/",
        "Google Gemini API — https://ai.google.dev/",
        "Stripe Documentation — https://stripe.com/docs",
        "Tailwind CSS v4 — https://tailwindcss.com/docs",
        "Redux Toolkit — https://redux-toolkit.js.org/",
        "Laravel Sanctum — https://laravel.com/docs/12.x/sanctum",
        "i18next — https://www.i18next.com/",
        "DeepL API — https://www.deepl.com/pro-api",
        "Scrum Guide — Schwaber & Sutherland, 2020 — https://scrumguides.org/",
        "UML — OMG Unified Modeling Language — https://www.omg.org/spec/UML/",
        "MERISE — Méthode d'analyse et de conception des systèmes d'information",
        "Vite — https://vite.dev/",
        "YouTube IFrame Player API — https://developers.google.com/youtube/iframe_api_reference",
    ]
    for i, ref in enumerate(refs, 1):
        add_para(doc, f"[{i}] {ref}", size=11)

    return doc


if __name__ == "__main__":
    doc = build_document()
    doc.save(OUTPUT)
    # Estimate pages
    chars = sum(len(p.text) for p in doc.paragraphs)
    est_pages = chars // 2500 + len([p for p in doc.paragraphs if "ESPACE RÉSERVÉ" in p.text]) * 0.5
    print(f"Saved: {OUTPUT}")
    print(f"Paragraphs: {len(doc.paragraphs)}")
    print(f"Estimated pages: ~{est_pages}")
