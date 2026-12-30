# Graph Report - myverein-admin  (2026-12-30)

## Corpus Check
- 100 files · ~36,579 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: (none) 4, .example 1, .conf 1)

## Summary
- 588 nodes · 1250 edges · 52 communities (22 shown, 30 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.83)
- Token cost: 332,687 input · 0 output

## Graph Freshness
- Built from commit: `ba6dab5d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- templates/page.tsx
- LoginForm.tsx
- clubDeletions.ts
- clubRegistrations.ts
- adminClubs.ts
- BetaRequestTable.tsx
- package.json
- dpa/page.tsx
- dashboard/page.tsx
- UserDetail
- CreateNotificationForm.tsx
- Orchestration workflow
- lucide-react
- club-storage/page.tsx
- compilerOptions
- This is NOT the Next.js you know
- Navbar Component
- NotFound page
- TemplateEditor.tsx
- The activity-stats endpoint
- next
- SettingsForm
- Better Auth Admin Dashboard Overview
- ESLint Config
- Next.js Config
- better-auth-admin-template package.json
- PostCSS Config
- TypeScript Config
- TemplateEditor
- NewNotificationPage
- SettingsPage
- notifications/page.tsx
- postcss.config.mjs
- LanguageId Type

## God Nodes (most connected - your core abstractions)
1. `next` - 51 edges
2. `lucide-react` - 27 edges
3. `react` - 25 edges
4. `authClient` - 24 edges
5. `adminJson()` - 23 edges
6. `RegistrationReview()` - 16 edges
7. `UserDetail` - 16 edges
8. `compilerOptions` - 16 edges
9. `ProposalSection()` - 15 edges
10. `BetaRequestTable()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `README Pages Table` --conceptually_related_to--> `Navbar Component`  [INFERRED]
  README.md → src/components/Navbar.tsx
- `README Pages Table` --references--> `NotificationsPage Component`  [EXTRACTED]
  README.md → src/app/(protected)/notifications/page.tsx
- `UserDetail` --references--> `Verification & password-reset emails`  [EXTRACTED]
  src/app/(protected)/users/[id]/UserDetail.tsx → README.md
- `CreateUserForm` --references--> `Known limitations`  [EXTRACTED]
  src/app/(protected)/users/new/CreateUserForm.tsx → README.md
- `UsersPage` --references--> `Pages table`  [EXTRACTED]
  src/app/(protected)/users/page.tsx → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Notification Management Flow** — src_app_protected_notifications_page_notificationspage, create_notification_form_CreateNotificationForm, delete_notification_button, template_editor_TemplateEditor [INFERRED 0.85]
- **Per-Language Title/Body Form Pattern** — create_notification_form_LanguageFields, template_editor_LanguageFields, supported_languages_SUPPORTED_LANGUAGES [INFERRED 0.85]
- **Admin Route Navigation & Documentation** — src_components_navbar_navbar, readme_pages_table, src_proxy_src_proxy [INFERRED 0.75]

## Communities (52 total, 30 thin omitted)

### Community 0 - "templates/page.tsx"
Cohesion: 0.19
Nodes (13): CreateNotificationForm Component, LanguageFields Function (Create Form), UserTargetPicker Component, handleSubmit Function, README Pages Table, getTemplates Function, NotificationTemplatesPage Component, TemplateRow Interface (+5 more)

### Community 1 - "LoginForm.tsx"
Cohesion: 0.14
Nodes (20): Admin-only, no public pages, DashboardPage, Pages table, Protected routes access-control pattern, Rebranding this template for a new project, Repo structure listing, LoginForm, LoginFormInner() (+12 more)

### Community 2 - "clubDeletions.ts"
Cohesion: 0.09
Nodes (45): DeletionActions(), submit(), ClubDeletionDetailPage(), dynamic, Field(), ClubDeletionsPage(), dynamic, Dialogs (+37 more)

### Community 3 - "clubRegistrations.ts"
Cohesion: 0.08
Nodes (43): ClubRegistrationDetailPage(), DialogKind, Field(), Modal(), RegistrationReview(), approve(), closeDialog(), decideWithNote() (+35 more)

### Community 4 - "adminClubs.ts"
Cohesion: 0.10
Nodes (44): ClubSuspension(), close(), onSubmit(), ClubDetailPage(), dynamic, Field(), Section(), PlanEditor() (+36 more)

### Community 5 - "BetaRequestTable.tsx"
Cohesion: 0.09
Nodes (38): BetaRequestTable(), confirm(), refreshAll(), EMPTY_TEXT, Notice, Pending, BetaUsersPage(), dynamic (+30 more)

### Community 6 - "package.json"
Cohesion: 0.07
Nodes (37): eslintConfig, dependencies, better-auth@^1.7.15, lucide-react@^0.555.0, next@^16.4.6, react@19.2.4, react-dom@19.2.4, devDependencies (+29 more)

### Community 7 - "dpa/page.tsx"
Cohesion: 0.13
Nodes (19): DpaForm(), payload(), publish(), remove(), run(), save(), DpaVersionPage(), dynamic (+11 more)

### Community 8 - "dashboard/page.tsx"
Cohesion: 0.07
Nodes (32): DashboardPage, ProtectedLayout, RootLayout, RootPage, DashboardFilters, INTERVALS, PERIODS, ActivitySummaryMetric (+24 more)

### Community 9 - "UserDetail"
Cohesion: 0.12
Nodes (21): next-themes@^0.4.6, Security notes, Verification & password-reset emails, next-themes, geistMono, geistSans, metadata, RootLayout() (+13 more)

### Community 10 - "CreateNotificationForm.tsx"
Cohesion: 0.19
Nodes (10): CreateNotificationForm, LanguageFields(), OPTIONAL_LANGS, REQUIRED_LANGS, TranslationEntry, Translations, UserOption, UserTargetPicker() (+2 more)

### Community 11 - "Orchestration workflow"
Cohesion: 0.50
Nodes (4): Orchestration workflow, Concept - Better Auth Admin Dashboard, Planning - Better Auth Admin Dashboard, Technical Reference - Better Auth Admin Dashboard

### Community 12 - "lucide-react"
Cohesion: 0.20
Nodes (12): lucide-react, react, SessionData, UserData, UserDetailProps, NAV_LINKS, ThemeToggle, TwoFactorPromptProps (+4 more)

### Community 13 - "club-storage/page.tsx"
Cohesion: 0.20
Nodes (16): ClubStoragePage(), dynamic, TONE_BAR, QuotaEditor(), onSubmit(), save(), ClubStorageList, ClubStorageRow (+8 more)

### Community 14 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 16 - "Navbar Component"
Cohesion: 0.24
Nodes (9): ProtectedLayout(), Navbar Component, PendingBadge(), usePendingBetaRequests(), load(), onVisibility(), usePendingRegistrations(), load() (+1 more)

### Community 18 - "TemplateEditor.tsx"
Cohesion: 0.24
Nodes (8): OPTIONAL_LANGS, REQUIRED_LANGS, TranslationEntry, Translations, ADR-0009, LanguageId, SUPPORTED_LANGUAGES, ADR-0009

### Community 20 - "next"
Cohesion: 0.14
Nodes (13): nextConfig, Known limitations, next, CreateUserForm, NewUserPage(), Users Page Component, getUserClubs(), UserClub (+5 more)

### Community 21 - "SettingsForm"
Cohesion: 0.31
Nodes (5): SettingsPage(), SettingsForm, disableTwoFactor(), resetTwoFactorFlow(), verifyTwoFactor()

### Community 22 - "Better Auth Admin Dashboard Overview"
Cohesion: 0.29
Nodes (4): Security Headers Config, Better Auth Admin Dashboard Overview, Dashboard Activity Stats Fetch, Proxy Middleware (CSP/Headers)

### Community 28 - "TemplateEditor"
Cohesion: 0.40
Nodes (4): TemplateEditor, LanguageFields(), setField(), NotificationTemplatesPage

### Community 31 - "notifications/page.tsx"
Cohesion: 0.31
Nodes (7): DeleteNotificationButton Component, handleDelete Function, NotificationsPage, DeleteNotificationButton, getNotifications Function, NotificationRow Interface, NotificationsPage Component

## Ambiguous Edges - Review These
- `CreateNotificationForm` → `users/SearchBar.tsx (unread, referenced)`  [AMBIGUOUS]
  src/app/(protected)/notifications/new/CreateNotificationForm.tsx · relation: references
- `getTemplates Function` → `Users Page Component`  [AMBIGUOUS]
  src/app/(protected)/notifications/templates/page.tsx · relation: conceptually_related_to
- `NotFound page` → `Login page (unread, referenced)`  [AMBIGUOUS]
  src/app/not-found.tsx · relation: references

## Knowledge Gaps
- **28 isolated node(s):** `NotificationRow Interface`, `ADR-0009`, `ADR-0009`, `ESLint Config`, `Next.js Config` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 203 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **30 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `templates/page.tsx`, `LoginForm.tsx`, `clubDeletions.ts`, `clubRegistrations.ts`, `adminClubs.ts`, `BetaRequestTable.tsx`, `package.json`, `dpa/page.tsx`, `dashboard/page.tsx`, `UserDetail`, `CreateNotificationForm.tsx`, `lucide-react`, `club-storage/page.tsx`, `Navbar Component`, `TemplateEditor.tsx`, `notifications/page.tsx`?**
  _High betweenness centrality (0.336) - this node is a cross-community bridge._
- **What connects `NotificationRow Interface`, `ADR-0009`, `ADR-0009` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `LoginForm.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.135632183908046 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `templates/page.tsx`, `LoginForm.tsx`, `clubDeletions.ts`, `clubRegistrations.ts`, `adminClubs.ts`, `package.json`, `dpa/page.tsx`, `dashboard/page.tsx`, `CreateNotificationForm.tsx`, `next`, `notifications/page.tsx`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Should `clubDeletions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09147869674185463 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `CreateNotificationForm` and `users/SearchBar.tsx (unread, referenced)`?**
  _Edge tagged AMBIGUOUS (relation: references) - confidence is low._
- **What is the exact relationship between `getTemplates Function` and `Users Page Component`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._