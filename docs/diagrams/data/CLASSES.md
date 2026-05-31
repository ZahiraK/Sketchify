# Diagramme de Classes UML — Sketchify

Modèles Eloquent (`backend/app/Models/`) et services associés.

---

## 1. Noyau & Studio

### Classes

| Classe | Fichier | Rôle |
|--------|---------|------|
| `User` | `User.php` | Compte, rôles, plan, solde |
| `Sketchbook` | `Sketchbook.php` | Carnet de croquis |
| `Page` | `Page.php` | Page numérisée |
| `VerificationToken` | `VerificationToken.php` | Code email 6 chiffres |
| `SketchbookView` | `SketchbookView.php` | Progression de lecture |

### Diagramme

```mermaid
classDiagram
    class User {
        -bigint id
        -string username
        -string email
        -boolean is_artist
        -boolean is_admin
        -enum account_plan
        -decimal balance
        +sketchbooks() HasMany
        +isPro() bool
        +isFollowing(id) bool
    }

    class Sketchbook {
        -bigint id
        -bigint user_id
        -string title
        -enum visibility
        -enum review_status
        -decimal price_personal
        -decimal price_commercial
        +user() BelongsTo
        +pages() HasMany
        +likes() HasMany
    }

    class Page {
        -bigint id
        -bigint sketchbook_id
        -int order_index
        -string ai_status
        -string image_url_original
        +sketchbook() BelongsTo
    }

    class VerificationToken {
        -string code
        -datetime expires_at
        +user() BelongsTo
    }

    User "1" --> "*" Sketchbook : possède
    Sketchbook "1" --> "*" Page : contient
    User "1" --> "*" VerificationToken
```

---

## 2. Marketplace

### Classes

| Classe | Fichier | Rôle |
|--------|---------|------|
| `Purchase` | `Purchase.php` | Achat licence |
| `Payout` | `Payout.php` | Retrait artiste |
| `Review` | `Review.php` | Avis acheteur vérifié |
| `Transaction` | `Transaction.php` | Ledger alternatif |
| `FulfillPurchase` | `Services/Marketplace/` | Traitement idempotent achat |
| `GenerateDownloadJob` | `Jobs/` | Génération PDF |

### Diagramme

```mermaid
classDiagram
    class User {
        +purchases() HasMany
        +marketplaceSales() HasMany
    }

    class Sketchbook {
        +reviews() HasMany
    }

    class Purchase {
        -enum license_type
        -string download_token
        -enum status
        +buyer() BelongsTo
        +artist() BelongsTo
        +sketchbook() BelongsTo
        +isTokenValid() bool
    }

    class Payout {
        -decimal amount
        -string status
        +artist() BelongsTo
        +admin() BelongsTo
    }

    class Review {
        -int rating
        +buyerCanReview()$ bool
    }

    class FulfillPurchase {
        +fulfill(data) Purchase
        +ensureSaleNotification()
    }

    class GenerateDownloadJob {
        +handle()
    }

    User "1" --> "*" Purchase : buyer
    User "1" --> "*" Purchase : artist
    Sketchbook "1" --> "*" Purchase
    User "1" --> "*" Payout
    Sketchbook "1" --> "*" Review
    FulfillPurchase ..> Purchase : crée
    FulfillPurchase ..> GenerateDownloadJob : dispatch
```

---

## 3. Social & Modération

```mermaid
classDiagram
    class User {
        +following() HasMany
        +followers() HasMany
        +likes() HasMany
    }

    class Follow {
        -bigint follower_id
        -bigint followed_id
        +follower() BelongsTo
        +followed() BelongsTo
    }

    class Like {
        +user() BelongsTo
        +sketchbook() BelongsTo
    }

    class Comment {
        -text body
        +user() BelongsTo
        +sketchbook() BelongsTo
        +likedBy() BelongsToMany
    }

    class CommentReport {
        -string reason
        -string status
        +comment() BelongsTo
        +reporter() BelongsTo
    }

    class Notification {
        -string type
        -json data
        +markAsRead()
    }

    User "1" --> "*" Follow
    User "1" --> "*" Like
    User "1" --> "*" Comment
    Comment "1" --> "*" CommentReport
    User "1" --> "*" Notification
```

---

## 4. Messagerie & Live

```mermaid
classDiagram
    class User {
        +messages() HasMany
        +liveSessions() HasMany
        +blockedUsers() HasMany
    }

    class Conversation {
        -bigint user_one_id
        -bigint user_two_id
        +messages() HasMany
        +getOtherUser(id) User
        +unreadCountFor(id) int
    }

    class Message {
        -text content
        -string image_path
        -string audio_path
        -boolean is_read
        +sender() BelongsTo
        +replyTo() BelongsTo
        +reactions() HasMany
    }

    class MessageReaction {
        -string reaction
    }

    class LiveSession {
        -enum status
        -string stream_url
        +user() BelongsTo
    }

    class LibraryList {
        -string name
        +items() HasMany
        +sketchbooks() BelongsToMany
    }

    class BlockedUser {
        +user() BelongsTo
        +blocked() BelongsTo
    }

    class MessageSent {
        <<Event>>
        +broadcastOn()
    }

    User "1" --> "*" Conversation
    Conversation "1" --> "*" Message
    Message "1" --> "*" MessageReaction
    Message ..> MessageSent : broadcast
    User "1" --> "*" LiveSession
    User "1" --> "*" LibraryList
    User "1" --> "*" BlockedUser
```

---

## 5. Vue globale des packages

```mermaid
classDiagram
    namespace Utilisateurs {
        class User
        class VerificationToken
        class BlockedUser
    }

    namespace Studio {
        class Sketchbook
        class Page
        class SketchbookView
    }

    namespace Marketplace {
        class Purchase
        class Payout
        class Review
    }

    namespace Social {
        class Follow
        class Like
        class Comment
        class CommentReport
    }

    namespace Messagerie {
        class Conversation
        class Message
        class MessageReaction
    }

    namespace Live {
        class LiveSession
        class LibraryList
        class Notification
    }

    User --> Sketchbook
    User --> Purchase
    User --> Conversation
    Sketchbook --> Page
    Sketchbook --> Purchase
```

---

## Liste complète des modèles Eloquent

| # | Classe | Table |
|---|--------|-------|
| 1 | User | users |
| 2 | Sketchbook | sketchbooks |
| 3 | Page | pages |
| 4 | Purchase | purchases |
| 5 | Payout | payouts |
| 6 | Transaction | transactions |
| 7 | Follow | follows |
| 8 | Like | likes |
| 9 | Comment | comments |
| 10 | CommentReport | comment_reports |
| 11 | Review | reviews |
| 12 | LiveSession | live_sessions |
| 13 | Conversation | conversations |
| 14 | Message | messages |
| 15 | MessageReaction | message_reactions |
| 16 | Notification | notifications |
| 17 | LibraryList | library_lists |
| 18 | LibraryListItem | library_list_items |
| 19 | SketchbookView | sketchbook_views |
| 20 | BlockedUser | blocked_users |
| 21 | VerificationToken | verification_tokens |
| 22 | Setting | settings |

---

## Figure export (PNG)

> Aperçu GitHub / insertion rapport Word

![Diagramme de classes Sketchify](./Sketchify_Classes.png)
