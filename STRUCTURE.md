# Структура проекта

## Корень

- `content/` — vault Obsidian, единственный источник контента.
- `public/` — статика (`icon.svg` — favicon).
- `src/` — исходный код.
- `site.json` — главный конфиг проекта (title, description, lang, дефолты, прелоадер, заголовок главной).
- `OPTIONS.md` — справочник по опциям frontmatter и правилам.
- `STRUCTURE.md` — этот файл.
- `README.md` — обзор проекта.
- `next.config.ts`, `package.json`, `tsconfig.json`, `.gitattributes`.

## `content/`

- `_assets/` — вложения по умолчанию (скрыта из списков/дерева/поиска).
- `book/` — пример книги:
  - `index.md` — корень книги (`collection: "Книга Знаний"`);
  - `glava-1/`, `glava-2/`, `glava-3/`.
- `features/` — возможности интерфейса.
- `getting-started/` — начало работы.
- `hidden/` — примеры `visible`, `locked`, `password`.
- `markdown/` — Markdown, GFM, code, callouts.
- `media/` — изображения, видео/аудио, PDF.
- `navigation/` — wiki-links, prev/next, коллекции, теги, backlinks, поиск.
- `test.md` — тестовая заметка (медиа, внешние ссылки, GitHub Releases).

```text
content/
├── _assets/
├── book/
│   ├── index.md
│   ├── glava-1/
│   ├── glava-2/
│   └── glava-3/
├── features/
├── getting-started/
├── hidden/
├── markdown/
├── media/
├── navigation/
└── test.md
```

## `src/app/`

- `[...slug]/page.tsx` — catch-all: файлы и папки.
- `api/assets/[...path]/route.ts` — раздача локальных медиа/PDF (MIME, path traversal, locked).
- `api/favorites/route.ts` — резолвит slug'и избранного в метаданные.
- `api/note-content/route.ts` — HTML защищённой страницы после проверки пароля.
- `api/note-raw/route.ts` — тело `.md` без frontmatter (для «Скопировать Markdown»).
- `api/release-proxy/[token]/route.ts` — прокси GitHub Releases (base64url, Range, MIME).
- `collections/page.tsx` — список подборок.
- `collections/[name]/page.tsx` — страница подборки (книжная — деревом, плоская — списком).
- `favorites/page.tsx` — список избранного (клиентская, с `ConfirmDialog`).
- `search/page.tsx` — поиск.
- `tags/page.tsx` — облако тегов + фильтр.
- `tags/[tag]/page.tsx` — заметки по тегу.
- `globals.scss` — точка входа стилей (`@use` партиалов).
- `layout.tsx` — корневой layout: `<ViewTransitions>`, `metadata` (title, description, `icons: /icon.svg`), скрипты, сайдбар, шапка, переходы, лайтбокс, CodeCopy.
- `not-found.tsx` — 404.
- `page.tsx` — главная (корневое дерево, заголовок из `site.json`).

```text
src/app/
├── [...slug]/
│   └── page.tsx
├── api/
│   ├── assets/[...path]/route.ts
│   ├── favorites/route.ts
│   ├── note-content/route.ts
│   ├── note-raw/route.ts
│   └── release-proxy/[token]/route.ts
├── collections/
│   ├── [name]/page.tsx
│   └── page.tsx
├── favorites/
│   └── page.tsx
├── search/
│   └── page.tsx
├── tags/
│   ├── [tag]/page.tsx
│   └── page.tsx
├── globals.scss
├── layout.tsx
├── not-found.tsx
└── page.tsx
```

## `src/components/`

- `actions/` — `NoteActions`, `ScrollToTop`.
- `controls/` — `ThemeToggle`, `WideToggle`.
- `favorites/` — `FavButton`, `FavoritesLink`, `FavoritesSection`, `FavStar`.
- `lists/` — `NodeList`, `SearchInput`, `TagFilter`.
- `navigation/` — `Breadcrumbs`, `NoteNavigation`, `SiteHeader`.
- `note/` — `Backlinks`, `CodeCopy`, `ImageLightbox`, `PageTransition`.
- `sidebar/` — `Sidebar`, `SidebarTree`.
- `ui/` — `AppPreloader`, `Loader`, `PasswordGate`, `ConfirmDialog`.
- В каждой папке — `index.ts` с реэкспортами.

```text
src/components/
├── actions/
│   ├── NoteActions.tsx
│   ├── ScrollToTop.tsx
│   └── index.ts
├── controls/
│   ├── ThemeToggle.tsx
│   ├── WideToggle.tsx
│   └── index.ts
├── favorites/
│   ├── FavButton.tsx
│   ├── FavoritesLink.tsx
│   ├── FavoritesSection.tsx
│   ├── FavStar.tsx
│   └── index.ts
├── lists/
│   ├── NodeList.tsx
│   ├── SearchInput.tsx
│   ├── TagFilter.tsx
│   └── index.ts
├── navigation/
│   ├── Breadcrumbs.tsx
│   ├── NoteNavigation.tsx
│   ├── SiteHeader.tsx
│   └── index.ts
├── note/
│   ├── Backlinks.tsx
│   ├── CodeCopy.tsx
│   ├── ImageLightbox.tsx
│   ├── PageTransition.tsx
│   └── index.ts
├── sidebar/
│   ├── Sidebar.tsx
│   ├── SidebarTree.tsx
│   └── index.ts
└── ui/
    ├── AppPreloader.tsx
    ├── Loader.tsx
    ├── PasswordGate.tsx
    ├── ConfirmDialog.tsx
    └── index.ts
```

## `src/config/`

- `site.ts` — читает `../../site.json`, экспортирует `SITE`, `PINNED_MIN`, `WIDE_MIN`.

```text
src/config/
└── site.ts
```

## `src/hooks/`

- `useStorageValue.ts` — подписка на `localStorage` (событие + `storage`).
- `useFavorites.ts` — `useFavoriteSlugs()` → `Set<string>`.
- `index.ts`.

```text
src/hooks/
├── useStorageValue.ts
├── useFavorites.ts
└── index.ts
```

## `src/scripts/`

- `ThemeScript.tsx` — ранняя установка темы (без FOUC, с учётом `defaults.theme`).
- `WideScript.tsx` — ранняя установка широкого режима (без FOUC, с учётом `defaults.wide`).
- `index.ts`.

```text
src/scripts/
├── ThemeScript.tsx
├── WideScript.tsx
└── index.ts
```

## `src/lib/`

- `access.ts` — `checkAccess` (`locked` / `expires` / `password`).
- `assets.ts` — `buildAssetIndex`, `remarkAssets`.
- `backlinks.ts` — `getBacklinks`.
- `cache.ts` — `memoize` (dev — без кэша, prod — с кэшем).
- `callouts.ts` — `remarkCallouts`.
- `collectionNav.ts` — `buildCollectionNav` (книжная/плоская), `resolveNoteNav`.
- `cover.ts` — `resolveCover`, `buildImageIndex`.
- `date.ts` — `formatDateOnly`, `formatTimeOnly`, `formatDateTime`.
- `external.ts` — `proxifyGithubRelease`, `decodeProxiedUrl`.
- `favorites.ts` — логика избранного в `localStorage`, `FAVORITES_EVENT`.
- `frontmatter.ts` — `parseAuthors`, `parseTags`, `parseUpdated`, `readFrontmatter`.
- `markdown.ts` — `renderMarkdown` (unified-пайплайн).
- `nav.ts` — `parseNavLink`.
- `notes.ts` — `getAllNotes`, `getNote`, `NoteMeta`.
- `scrollLock.ts` — `lockScroll` / `unlockScroll` (overflow + touch-action, без фиксации body).
- `search.ts` — `searchNotes`.
- `sidebarTreeState.ts` — состояние дерева в `localStorage`, `TREE_STATE_EVENT`.
- `tags.ts` — `getAllTags`, `getNotesByTag`.
- `theme.ts` — тема, `THEME_EVENT`.
- `tree.ts` — `getTree`, `findNode`, `getBreadcrumbs`, `filterVisibleTree`.
- `visibility.ts` — `isPublicNote`, `isPublicNode`.
- `wideMode.ts` — широкий режим, `WIDE_EVENT`.
- `wikilinks.ts` — `remarkWikiLinks`.

```text
src/lib/
├── access.ts
├── assets.ts
├── backlinks.ts
├── cache.ts
├── callouts.ts
├── collectionNav.ts
├── cover.ts
├── date.ts
├── external.ts
├── favorites.ts
├── frontmatter.ts
├── markdown.ts
├── nav.ts
├── notes.ts
├── scrollLock.ts
├── search.ts
├── sidebarTreeState.ts
├── tags.ts
├── theme.ts
├── tree.ts
├── visibility.ts
├── wideMode.ts
└── wikilinks.ts
```

## `src/styles/`

- `_variables.scss` — цвета, `--danger`/`--success`, `--fav-gold`, `--toast-*`, `--text-strong`, брейкпоинты.
- `_base.scss`
- `_scrollbar.scss`
- `_header.scss` — `site-header`, `site-header__indicator`, `mobile-nav`, `mobile-nav__indicator`.
- `_breadcrumbs.scss`
- `_node-list.scss`
- `_note.scss` — типографика, `overflow-wrap: anywhere`, `blockquote` с `--accent`.
- `_wikilinks.scss`
- `_not-found.scss`
- `_lightbox.scss` — анимации фона и `.lightbox__img-wrap`.
- `_media.scss`
- `_note-nav.scss` — `note-nav`, `note-nav__center`.
- `_sidebar.scss` — `sidebar-tree` (`0.95rem`, `--long`), индикаторы/кнопки.
- `_tags.scss`
- `_search.scss`
- `_callouts.scss`
- `_backlinks.scss`
- `_actions.scss`
- `_favorites.scss`
- `_confirm.scss` — `ConfirmDialog`.
- `_code.scss`
- `_password-gate.scss`
- `_loader.scss`
- `_transition.scss` — View Transitions API.

```text
src/styles/
├── _variables.scss
├── _base.scss
├── _scrollbar.scss
├── _header.scss
├── _breadcrumbs.scss
├── _node-list.scss
├── _note.scss
├── _wikilinks.scss
├── _not-found.scss
├── _lightbox.scss
├── _media.scss
├── _note-nav.scss
├── _sidebar.scss
├── _tags.scss
├── _search.scss
├── _callouts.scss
├── _backlinks.scss
├── _actions.scss
├── _favorites.scss
├── _confirm.scss
├── _code.scss
├── _password-gate.scss
├── _loader.scss
└── _transition.scss
```