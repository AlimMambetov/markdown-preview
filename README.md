# Markdown Preview (Obsidian Site) — v1.0

Next.js-сайт, который читает Markdown-заметки из vault Obsidian (`content/`) и отображает их как статический сайт: вложенные папки, wiki-links, медиа (изображения, видео, аудио, PDF), callouts, подсветка кода, опции frontmatter, коллекции, теги, поиск, обратные ссылки, действия с заметкой, темы, сайдбар с деревом, широкий режим и систему доступа.

## Стек

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- SCSS (партиалы в `src/styles/`, точка входа — `src/app/globals.scss`)
- unified / remark / rehype — парсинг Markdown → HTML
- gray-matter — frontmatter (YAML)
- rehype-raw — пропуск сырого HTML (video/audio/iframe/callouts)
- rehype-highlight — подсветка кода (highlight.js классы `.hljs-*`)
- lucide-react / lucide-static — SVG-иконки
- sass — компиляция SCSS
- Git LFS — медиа в `content/`

## Структура проекта

- `content/` — vault Obsidian, единственный источник контента
  - `_assets/` — вложения по умолчанию (скрыта из списков/дерева/поиска)
  - `folder/` — пример вложенной папки (`deep/`, `note2.md`, медиа)
  - `book/` — пример папки для prev/next + collection
  - `test.md`, `links.md`, медиа и PDF в корне
- `src/app/`
  - `[...slug]/page.tsx` — catch-all: файлы и папки
  - `api/assets/[...path]/route.ts` — раздача локальных медиа и PDF
  - `api/note-content/route.ts` — отдаёт HTML защищённой страницы после проверки пароля
  - `api/stream/[id]/route.ts` — прокси-стрим Google Drive видео (Range)
  - `collections/page.tsx`, `collections/[name]/page.tsx` — подборки
  - `tags/page.tsx`, `tags/[tag]/page.tsx` — теги
  - `search/page.tsx` — поиск
  - `globals.scss` — точка входа стилей (@use партиалов)
  - `layout.tsx` — ThemeScript + WideScript + AppPreloader + Sidebar + SiteHeader + PageTransition + ImageLightbox + CodeCopy
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/config/`
  - `site.ts` — `SITE` (name, description, lang, contentWidth, wideContentWidth, sidebarWidth), `PINNED_MIN`, `WIDE_MIN`
- `src/components/`
  - `AppPreloader.tsx`, `Backlinks.tsx`, `Breadcrumbs.tsx`, `CodeCopy.tsx`, `ImageLightbox.tsx`, `Loader.tsx`, `NodeList.tsx`, `NoteActions.tsx`, `NoteNavigation.tsx`, `PageTransition.tsx`, `PasswordGate.tsx`, `ScrollToTop.tsx`, `SearchInput.tsx`, `Sidebar.tsx`, `SidebarTree.tsx`, `SiteHeader.tsx`, `TagFilter.tsx`, `ThemeScript.tsx`, `ThemeToggle.tsx`, `WideToggle.tsx`, `WideScript.tsx`
- `src/lib/`
  - `access.ts`, `assets.ts`, `backlinks.ts`, `cache.ts`, `callouts.ts`, `collectionNav.ts`, `cover.ts`, `date.ts`, `driveKey.ts`, `markdown.ts`, `nav.ts`, `notes.ts`, `scrollLock.ts`, `search.ts`, `tags.ts`, `theme.ts`, `tree.ts`, `wideMode.ts`, `wikilinks.ts`
- `src/styles/`
  - `_variables.scss`, `_base.scss`, `_header.scss`, `_breadcrumbs.scss`, `_node-list.scss`, `_note.scss`, `_wikilinks.scss`, `_not-found.scss`, `_lightbox.scss`, `_media.scss`, `_note-nav.scss`, `_sidebar.scss`, `_tags.scss`, `_search.scss`, `_callouts.scss`, `_backlinks.scss`, `_actions.scss`, `_code.scss`, `_password-gate.scss`, `_loader.scss`, `_transition.scss`
- `public/` — статика
- `docs/` (или `OPTIONS.md`) — справочник по опциям frontmatter и правилам
- `next.config.ts`, `package.json`, `tsconfig.json`, `.gitattributes`

## Возможности

### Контент и роутинг
- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` — корневые папки и файлы; `/folder` — содержимое папки; `index.md` рендерится как описание папки.
- Вложенность любой глубины; `generateStaticParams` (SSG, исключает `locked`/`password`/`expires`); хлебные крошки (только на страницах заметок/папок); плавная смена страниц (fade, `prefers-reduced-motion`).
- Полноэкранный прелоадер при каждой загрузке сайта (`AppPreloader`, ~400 мс + fade 200 мс).

### Markdown
Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkAssets → remark-gfm → remarkWikiLinks → remarkCallouts → remark-rehype → rehype-raw → rehype-highlight → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

GFM, заголовки с `id`, якорные ссылки, сырой HTML, callouts, подсветка кода.

### Подсветка кода
- `rehype-highlight` (`detect: false`, `ignoreMissing: true`) — подсветка по явно указанному языку.
- Классы `.hljs-*`, тема через CSS-переменные (`--code-*`), светлая/тёмная.
- Кнопка «Скопировать» у каждого блока (`CodeCopy`): видна при ховере (desktop), всегда (mobile); иконка меняется на галочку на 1.5с; скрывается в печати.

### Wiki-links
- `[[test]]`, `[[folder/note2]]`, алиасы `[[...|alias]]`, якоря `[[test#Заголовок]]`.
- `locked` — красная (не существует); `password` — синяя с иконкой замка перед текстом (`.wikilink--password`).
- `![[...]]` не конфликтует с `[[...]]` (`(?<!!)`).

### Медиа и вложения
- `![[image.png]]`, `![[image.png|200]]`, `![[image.png|200x100]]`
- `![[video.mp4]]`, `![[video.mp4|480]]`, `![[audio.mp3]]`, `![[doc.pdf]]` (iframe)
- Внешние URL и Google Drive:
  - Drive **без расширения** → `<video controls src="/api/stream/ID">` (прокси, Range, нативные контроллеры, перемотка; ключ в `src/lib/driveKey.ts`). Fallback — ссылка «Открыть в Google Drive».
  - Drive **с расширением** → `lh3` (картинки), `drive.usercontent.google.com` (видео/аудио), `/preview` (PDF).
- `![[nonexistent.png]]` → *[вложение не найдено: ...]*
- Поиск локальных файлов: явный путь → относительно заметки (`_assets`/`_resources` предков) → глобальный индекс.
- Раздача через `/api/assets/[...path]`: MIME, path traversal protection, проверка `locked` у папок-предков.

### Callouts
- Типы: `note`, `info`, `tip`, `success`, `question`, `warning`, `failure`, `danger`, `bug`, `example`, `quote`, `abstract`, `todo`, `faq`, `important`.
- Синтаксис: `> [!type]`, `> [!type] Заголовок`, `> [!type]-` (свёрнут), `> [!type]+` (развёрнут).
- Рендер: `<div class="callout callout--type">` (или `<details>` для свёрнутых), SVG-иконка (`lucide-static`), стрелка `ChevronRight` в `<summary>`.
- Цвета по типам через CSS-переменные, адаптированы для тёмной темы.

### Лайтбокс
- Клик по картинке → полноэкранный оверлей; зум (колесо/кнопки/клавиши), перетаскивание, закрытие (фон/`✕`/Esc), `scrollLock` с компенсацией ширины скроллбара.

### Сайдбар и навигация
- Дерево папок/файлов слева, анимация раскрытия (`grid-template-rows`).
- **≥ 1100px (`PINNED_MIN`)**: сайдбар закреплён слева, контент сдвигается (`html[data-sidebar-pinned] .layout-shell { margin-left: 280px }`); при загрузке открыт по умолчанию; оверлея нет, скролл не блокируется.
- **< 1100px**: сайдбар выезжающий с оверлеем; закрытие — `✕`, Esc, клик по оверлею/ссылке, свайп влево.
- **≤ 640px**: открытие из нижнего бара («Меню»), панель на весь экран.
- В шапке сайдбара: слева — тема и wide, по центру «Дерево», справа `✕`.
- В дереве скрыты `visible: false`, `locked`, `_`; `password`-файлы видны с иконкой замка.
- Верхняя шапка: «Главная», «Подборки», «Теги», «Поиск» (иконки lucide), ширина синхронизирована с `.container` (820 / 1100 при wide).
- Активная ссылка: цвет `--accent` + фон `--bg-soft` + рамка `--border`; при наведении — только цвет.
- Кнопка темы — в шапке сайдбара.

### Широкий режим (wide)
- Доступен при `width ≥ 1380px` (`WIDE_MIN = wideContentWidth + sidebarWidth`). Кнопка в шапке сайдбара; при меньшей ширине скрыта, `data-wide` принудительно `false`.
- Состояние в `localStorage` (`wide-mode`), `WideScript` без FOUC.
- `html[data-wide="true"] .container { max-width: 1100px }`, `transition: max-width 0.3s ease`; шапка синхронизирована.

### Действия с заметкой
- Панель иконок в шапке заметки (desktop) / кнопка «…» → bottom sheet (mobile).
- Действия: **Поделиться** (`navigator.share` или копирование ссылки), **Копировать ссылку** (`navigator.clipboard` + тост), **Скачать PDF** (`window.print()` — в диалоге выбрать «Сохранить как PDF»).
- Тост (fixed, авто-скрытие 2с).
- Плавающая кнопка **«Наверх»** (`ScrollToTop`, `scrollY > 300`, плавный скролл; на мобилке — над нижним баром).
- `@media print` скрывает шапку/сайдбар/бар/навигацию/backlinks/действия/обложку/meta/теги/описание/кнопку копирования кода.

### Опции frontmatter

#### Для файлов

| Поле | Что делает |
|---|---|
| `title` | Заголовок |
| `description` | Описание |
| `author` | Автор(ы): строка или массив |
| `tags` | Теги (массив или строка через запятую); кликабельны → `/tags/[tag]` |
| `date` | Дата `YYYY.MM.DD` |
| `time` | Время `HH:mm` |
| `updated` | `true` → `mtime` (`YYYY.MM.DD HH:mm`), `false`/нет — скрыто, строка — нормализуется |
| `order` | Сортировка + бейдж `№n` |
| `pinned` | Вверх списка |
| `color` | `--accent` на карточке/странице |
| `cover` | Строка или массив `[десктоп, мобилка]`; миниатюра в списке (84×48), баннер на странице (220px / 160px mobile) |
| `visible` | `false` — скрыт везде (списки, дерево, теги, коллекции, поиск, backlinks), но по прямому URL доступен |
| `locked` | `true` — полный запрет: 404 везде, наследуется на детей, не в списках/поиске/тегах/коллекциях/backlinks/wiki-links, медиа не отдаются |
| `password` | Защита паролем (только файлы): страница видна в списках (замок); по URL — форма ввода; пароль в `sessionStorage` (`pw:<slug>`); поиск не находит; после разблокировки — полная страница (контент, навигация, backlinks, действия) |
| `expires` | 404 после даты |
| `collection` | Подборка; авто-`prev`/`next` по `order` |
| `prev` / `next` | `slug` или `[[slug\|alias]]` |
| `backlinks` | `true` — показать блок «Обратные ссылки» (по умолчанию скрыт) |

#### Для папок (`index.md`)

| Поле | Что делает |
|---|---|
| `title` | Заголовок папки |
| `description` | Описание папки |
| `author` | Автор(ы) папки |
| `tags` | Теги папки; кликабельны |
| `date` | Дата `YYYY.MM.DD` |
| `time` | Время `HH:mm` |
| `updated` | `true` → `mtime` `index.md`, `false`/нет — скрыто, строка — нормализуется |
| `order` | Сортировка папки среди соседей |
| `pinned` | Вверх списка |
| `color` | `--accent` на странице/карточке папки |
| `cover` | Строка или массив `[десктоп, мобилка]` |
| `visible` | `false` — скрыт везде, но по URL доступен |
| `locked` | `true` — 404 везде, наследуется на детей |
| `collection` | Подборка (бейдж, ссылка) |
| `backlinks` | `true` — показать блок «Обратные ссылки» (по умолчанию скрыт) |

**Не поддерживается для папок**: `password`, `prev`, `next`, `expires`.

> `publish`, `series`, `code`, `theme`, `wide` (как frontmatter) — удалены / не используются.

### Система доступа

| Ситуация | В списках/дереве | Прямой URL | Поиск | Wiki-links | Медиа |
|---|---|---|---|---|---|
| Обычный | виден | 200 | находится | синяя | отдаются |
| `visible: false` | скрыт | 200 | не находится | синяя | отдаются |
| `password` | виден (замок) | форма → контент | не находится | синяя с замком | отдаются (если не locked) |
| `password` + `visible: false` | скрыт | форма → контент | не находится | синяя с замком | отдаются |
| `locked: true` | скрыт | 404 | не находится | красная | не отдаются |
| `expires` (истёк) | виден | 404 | — | — | — |

- `password` → `checkAccess` возвращает `reason: "password"` → `PasswordGate`; после ввода верного пароля — `sessionStorage`, загрузка HTML через `/api/note-content`, рендер полной страницы (навигация, backlinks, действия).
- `locked` — сильнее всего (404, наследуется, игнорирует `password`/`visible`).
- `visible: false` — скрыт из списков/поиска/тегов/коллекций/backlinks, URL доступен.
- `_`-префикс — как `visible: false`.
- `expires` — 404 после даты (только файлы).

### Коллекции
- `/collections`, `/collections/[name]`; бейдж кликабельный; авто-`prev`/`next` по `order` (ручные приоритетнее; `locked`/`password`/`visible: false` исключены).
- Хлебных крошек на страницах коллекций нет.

### Теги
- `/tags` — облако тегов + фильтр (`TagFilter`); `/tags/[tag]` — заметки по тегу; теги кликабельны в шапке заметки/папки и списках.
- `locked`/`visible: false` исключены; `password`-заметки видны с замком.

### Поиск
- `/search?q=...` — серверный поиск по `title`, `tags`, `description`, содержимому (без frontmatter).
- Исключаются `locked`, `password`, `visible: false`.
- Подсветка `<mark>`, сортировка по релевантности, минимум 2 символа.
- Результаты: иконка, `title`, теги, `description`, сниппет.

### Обратные ссылки (backlinks)
- Блок «Обратные ссылки» внизу страницы заметки/папки — список заметок, где есть `[[slug]]`.
- Показывается только при `backlinks: true` (по умолчанию скрыт).
- Исключаются `locked`/`visible: false`; само-ссылки не считаются.
- Счётчик с `min-width` и `padding`.

### Темы
- Светлая/тёмная (`:root[data-theme]`), первый вход — по системной, `localStorage`.
- Кнопка в шапке сайдбара (`Sun`/`Moon`), `ThemeScript` через `useServerInsertedHTML` (без FOUC), синхронизация через `storage`/`themechange`.

### UI
- 404, стилизация Markdown, кастомный скроллбар, `overflow-y: scroll` на `html`.
- SVG-иконки `lucide-react` (именованные импорты), выравнивание `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя скрывается при отсутствии скролла; на мобилке — только иконки-стрелки.
- `user-select: none` на UI-хроме; `user-select: text` на `.note__content` и полях ввода.
- В `_base.scss`: `img, video, audio { user-select: none; }`; `-webkit-tap-highlight-color: transparent`.
- Счётчик «эл.» у папок — только видимые (без `index.md`, `visible: false`, `locked`, `password`, `_`).
- Стили разбиты на партиалы в `src/styles/`.

### Производительность
- `memoize` (в `src/lib/cache.ts`): `getTree`, `getAllNotes`, `buildAssetIndex`, `buildImageIndex` кэшируются в prod, в dev — без кэша.
- `generateStaticParams` исключает `locked`/`password`/`expires`.

### Git LFS
- `.gitattributes` отслеживает только `content/**/*` (изображения, видео, аудио, PDF).
- Новые медиафайлы в `content/` автоматически идут через LFS. Старые (если были закоммичены до LFS) остаются в истории, пока не выполнена миграция (`git lfs migrate import --include="content/**" --everything`, с force-push).
- Все, кто клонирует репозиторий, должны иметь установленный `git-lfs`.

## Что пока НЕ реализовано
- Граф связей.
- `layout` (типы раскладки book/slides/note).
- Прогресс чтения, TOC, фокус-режим, избранное, размер шрифта.
- `updated: git` (настоящее время из git вместо `mtime`).

## Запуск
- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости
dependencies: next, react, react-dom, gray-matter, unified, remark-parse, remark-gfm, remark-rehype, rehype-raw, rehype-highlight, rehype-slug, rehype-autolink-headings, rehype-stringify, unist-util-visit, lucide-react, lucide-static.
devDependencies: typescript, @types/node, @types/react, @types/react-dom, sass.

## Известные особенности
- `findNode`/`getTree` пересобирают дерево без кэша в dev; в prod — мемоизированы.
- `getBreadcrumbs` вызывает `findNode` на сегмент пути.
- `updated: true` использует `mtime` (при чистом клоне/докере одинаковое время).
- Google Drive без расширения → `<video>` через `/api/stream/[id]` (прокси, Range) с ключом из `src/lib/driveKey.ts`; fallback — ссылка «Открыть в Google Drive». Аудио с Drive без расширения сейчас `<video>`.
- Клиентские компоненты не импортируют значения из `src/lib/tree.ts` (`fs`) — только `import type` / `filterVisibleTree`.
- `Sidebar` закреплён при `width ≥ PINNED_MIN` (1100); при загрузке открыт по умолчанию на широком экране.
- `scrollLock` при открытом выезжающем сайдбаре/лайтбоксе.
- `NoteNavigation` — клиентский (`ResizeObserver`).
- В `_header.scss` медиа-правило `641–1099px` (резерв под `☰` при незакреплённом сайдбаре) синхронизировано с `PINNED_MIN`; wide-правило — с `WIDE_MIN` (1380).
- `searchNotes` использует `notes.ts` (`fs`) — серверный; `SearchInput`/`TagFilter` — клиентские.
- `callouts.ts` использует `lucide-static` (SVG-строки) — серверный.
- `backlinks.ts` использует `getAllNotes()` + `fs` — серверный.
- `CodeCopy` — клиентский, добавляет кнопки в `pre > code` после рендера.
- `NoteActions` — клиентский; «Скачать PDF» вызывает `window.print()`.
- `PasswordGate` — клиентский; `sessionStorage` (`pw:<slug>`); контент грузит через `/api/note-content`; после разблокировки рендерит полную страницу.
- `password` в `index.md` папки игнорируется (только файлы).
- `AppPreloader` — полноэкранный лоадер при каждой загрузке (~400 мс + fade 200 мс).