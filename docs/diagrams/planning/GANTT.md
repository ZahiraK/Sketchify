# Diagramme de Gantt — Sketchify

Planning **tâches × durée** calé sur les sprints Scrum et les dates de livraison GitHub.

> **Période :** 2026-01-06 → 2026-05-31 · **25 tâches** · **8 sprints**

---

## Figure export (PNG)

![Diagramme de Gantt Sketchify — tâches planifiées](./Sketchify_Gantt.png)

---

## Vue Mermaid

```mermaid
gantt
    title Sketchify — Tâches planifiées (Gantt)
    dateFormat YYYY-MM-DD
    axisFormat %d/%m/%Y

    section Sprint 0 — Analyse & setup monorepo
    Analyse besoins & conception UML/MERISE :done, s0t0, 2026-01-06, 2026-01-16
    Setup monorepo & repo GitHub :done, s0t1, 2026-01-17, 2026-01-28
    section Sprint 1 — Authentification & rôles
    Auth login / register / RBAC :done, s1t2, 2026-01-29, 2026-02-10
    Vérification email & reset password :done, s1t3, 2026-02-11, 2026-02-28
    section Sprint 2 — OAuth Google & onboarding ar
    Google OAuth & routes protégées :done, s2t4, 2026-03-01, 2026-03-05
    Onboarding artiste (3 étapes) :done, s2t5, 2026-03-04, 2026-03-10
    Landing page publique :done, s2t6, 2026-03-11, 2026-03-15
    section Sprint 3 — Studio artiste (CRUD carnets
    API studio — CRUD sketchbooks & pages :done, s3t7, 2026-03-16, 2026-03-20
    Dashboard & liste carnets (frontend) :done, s3t8, 2026-03-18, 2026-03-24
    Wizard création carnet :done, s3t9, 2026-03-25, 2026-03-28
    Profil public artiste :done, s3t10, 2026-03-21, 2026-03-31
    section Sprint 4 — Viewer flipbook & social
    Viewer flipbook 3D :done, s4t11, 2026-04-01, 2026-04-10
    Commentaires & likes :done, s4t12, 2026-04-03, 2026-04-08
    Messagerie privée (chat) :done, s4t13, 2026-04-03, 2026-04-12
    Contrôleurs sessions live :done, s4t14, 2026-04-13, 2026-04-15
    section Sprint 5 — Pipeline IA & marketplace
    Pipeline IA Gemini (/analyze, /tags) :done, s5t15, 2026-04-16, 2026-04-25
    Infrastructure marketplace :done, s5t16, 2026-04-16, 2026-04-22
    Stripe checkout & fulfillment :done, s5t17, 2026-04-23, 2026-05-10
    Intégration & tests marketplace :done, s5t18, 2026-05-11, 2026-05-23
    section Sprint 6 — Admin, marketplace productio
    Dashboard admin & modération :done, s6t19, 2026-05-24, 2026-05-26
    Marketplace production & seller hub :done, s6t20, 2026-05-24, 2026-05-27
    Gallery reader & plans API :done, s6t21, 2026-05-26, 2026-05-29
    section Sprint 7 — Live YouTube & audit admin
    Audit admin (payouts, signalements) :done, s7t22, 2026-05-30, 2026-05-30
    Sessions live YouTube :done, s7t23, 2026-05-31, 2026-05-31
    i18n admin & layout RTL :done, s7t24, 2026-05-30, 2026-05-31

    section Jalons
    Repo GitHub initialisé :milestone, m0, 2026-01-17, 0d
    Auth complet (Mailtrap) :milestone, m1, 2026-02-22, 0d
    Studio artiste livré :milestone, m2, 2026-03-18, 0d
    Flipbook & chat :milestone, m3, 2026-04-09, 0d
    Marketplace + IA Gemini :milestone, m4, 2026-04-16, 0d
    Admin dashboard production :milestone, m5, 2026-05-24, 0d
    Live YouTube livré :milestone, m6, 2026-05-31, 0d
```

---

## Tâches planifiées

| Tâche | Sprint | Début | Fin | Durée |
|-------|--------|-------|-----|-------|
| Analyse besoins & conception UML/MERISE | S0 | 2026-01-06 | 2026-01-16 | 11 j |
| Setup monorepo & repo GitHub | S0 | 2026-01-17 | 2026-01-28 | 12 j |
| Auth login / register / RBAC | S1 | 2026-01-29 | 2026-02-10 | 13 j |
| Vérification email & reset password | S1 | 2026-02-11 | 2026-02-28 | 18 j |
| Google OAuth & routes protégées | S2 | 2026-03-01 | 2026-03-05 | 5 j |
| Onboarding artiste (3 étapes) | S2 | 2026-03-04 | 2026-03-10 | 7 j |
| Landing page publique | S2 | 2026-03-11 | 2026-03-15 | 5 j |
| API studio — CRUD sketchbooks & pages | S3 | 2026-03-16 | 2026-03-20 | 5 j |
| Dashboard & liste carnets (frontend) | S3 | 2026-03-18 | 2026-03-24 | 7 j |
| Wizard création carnet | S3 | 2026-03-25 | 2026-03-28 | 4 j |
| Profil public artiste | S3 | 2026-03-21 | 2026-03-31 | 11 j |
| Viewer flipbook 3D | S4 | 2026-04-01 | 2026-04-10 | 10 j |
| Commentaires & likes | S4 | 2026-04-03 | 2026-04-08 | 6 j |
| Messagerie privée (chat) | S4 | 2026-04-03 | 2026-04-12 | 10 j |
| Contrôleurs sessions live | S4 | 2026-04-13 | 2026-04-15 | 3 j |
| Pipeline IA Gemini (/analyze, /tags) | S5 | 2026-04-16 | 2026-04-25 | 10 j |
| Infrastructure marketplace | S5 | 2026-04-16 | 2026-04-22 | 7 j |
| Stripe checkout & fulfillment | S5 | 2026-04-23 | 2026-05-10 | 18 j |
| Intégration & tests marketplace | S5 | 2026-05-11 | 2026-05-23 | 13 j |
| Dashboard admin & modération | S6 | 2026-05-24 | 2026-05-26 | 3 j |
| Marketplace production & seller hub | S6 | 2026-05-24 | 2026-05-27 | 4 j |
| Gallery reader & plans API | S6 | 2026-05-26 | 2026-05-29 | 4 j |
| Audit admin (payouts, signalements) | S7 | 2026-05-30 | 2026-05-30 | 1 j |
| Sessions live YouTube | S7 | 2026-05-31 | 2026-05-31 | 1 j |
| i18n admin & layout RTL | S7 | 2026-05-30 | 2026-05-31 | 2 j |

---

## Sprints (jalons de regroupement)

| Sprint | Objectif | Période | Jira | Livrables |
|--------|----------|---------|------|-----------|
| **S0** | Analyse & setup monorepo | 2026-01-06 → 2026-01-28 | — | Cahier des charges, architecture, repo GitHub initial |
| **S1** | Authentification & rôles | 2026-01-29 → 2026-02-28 | SCRUM-1 → SCRUM-18 | Login, register, RBAC, vérification email, reset password |
| **S2** | OAuth Google & onboarding artiste | 2026-03-01 → 2026-03-15 | SCRUM-25 + landing | Google OAuth, onboarding 3 étapes, landing publique |
| **S3** | Studio artiste (CRUD carnets) | 2026-03-16 → 2026-03-31 | SCRUM-19 → SCRUM-26 | Dashboard, CRUD sketchbooks, wizard création, profil public |
| **S4** | Viewer flipbook & social | 2026-04-01 → 2026-04-15 | SCRUM-42 → SCRUM-48 (+ chat) | Flipbook 3D, commentaires, chat, profils, live sessions base |
| **S5** | Pipeline IA & marketplace | 2026-04-16 → 2026-05-23 | SCRUM-27 → SCRUM-41 | FastAPI Gemini, Stripe checkout, AI verification, fulfillment |
| **S6** | Admin, marketplace production | 2026-05-24 → 2026-05-29 | SCRUM-49 → SCRUM-56 (+ marketplace prod) | Dashboard admin, payouts, modération, gallery reader, plans API |
| **S7** | Live YouTube & audit admin | 2026-05-30 → 2026-05-31 | SCRUM-57 → SCRUM-64 | Sessions live YouTube, audit admin, i18n RTL, notifications |

---

## Jalons

| Date | Jalon |
|------|-------|
| 2026-01-17 | Repo GitHub initialisé |
| 2026-02-22 | Auth complet (Mailtrap) |
| 2026-03-18 | Studio artiste livré |
| 2026-04-09 | Flipbook & chat |
| 2026-04-16 | Marketplace + IA Gemini |
| 2026-05-24 | Admin dashboard production |
| 2026-05-31 | Live YouTube livré |

---

```bash
python scripts/generate_gantt.py
```
