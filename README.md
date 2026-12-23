# Markdown Preview (Obsidian Site)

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
  - `collections/page.tsx`, `collections/[name]/page.tsx` — подборки
  - `tags/page.tsx`, `tags/[tag]/page.tsx` — теги
  - `search/page.tsx` — поиск
  - `globals.scss` — точка входа стилей (@use партиалов)
  - `layout.tsx` — ThemeScript + WideScript + Sidebar + SiteHeader + PageTransition + ImageLightbox + CodeCopy
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/components/`
  - `Backlinks.tsx`, `Breadcrumbs.tsx`, `CodeCopy.tsx`, `ImageLightbox.tsx`, `NodeList.tsx`, `NoteActions.tsx`, `NoteNavigation.tsx`, `PageTransition.tsx`, `ScrollToTop.tsx`, `SearchInput.tsx`, `Sidebar.tsx`, `SidebarTree.tsx`, `SiteHeader.tsx`, `TagFilter.tsx`, `ThemeScript.tsx`, `ThemeToggle.tsx`, `WideToggle.tsx`, `WideScript.tsx`
- `src/lib/`
  - `access.ts`, `assets.ts`, `backlinks.ts`, `callouts.ts`, `collectionNav.ts`, `cover.ts`, `date.ts`, `markdown.ts`, `nav.ts`, `notes.ts`, `scrollLock.ts`, `search.ts`, `tags.ts`, `theme.ts`, `tree.ts`, `wideMode.ts`, `wikilinks.ts`
- `src/styles/`
  - `_variables.scss`, `_base.scss`, `_header.scss`, `_breadcrumbs.scss`, `_node-list.scss`, `_note.scss`, `_wikilinks.scss`, `_not-found.scss`, `_lightbox.scss`, `_media.scss`, `_note-nav.scss`, `_sidebar.scss`, `_tags.scss`, `_search.scss`, `_callouts.scss`, `_backlinks.scss`, `_actions.scss`, `_code.scss`, `_transition.scss`
- `public/` — статика
- `next.config.ts`, `package.json`, `tsconfig.json`, `.gitattributes`

## Возможности

### Контент и роутинг
- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` — корневые папки и файлы; `/folder` — содержимое папки; `index.md` рендерится как описание папки.
- Вложенность любой глубины; `generateStaticParams` (SSG); хлебные крошки (только на страницах заметок/папок); плавная смена страниц (fade, `prefers-reduced-motion`).

### Markdown
Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkAssets → remark-gfm → remarkWikiLinks → remarkCallouts → remark-rehype → rehype-raw → rehype-highlight → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

GFM, заголовки с `id`, якорные ссылки, сырой HTML, callouts, подсветка кода.

### Подсветка кода
- `rehype-highlight` (`detect: false`, `ignoreMissing: true`) — подсветка по явно указанному языку в ` ```lang `.
- Классы `.hljs-*` стилизуются через CSS-переменные (`--code-text`, `--code-comment`, `--code-keyword`, `--code-string`, `--code-number`, `--code-title`, `--code-attr`, `--code-meta`) в `_code.scss`, адаптированы для светлой/тёмной темы.
- Кнопка «Скопировать» у каждого блока кода (`CodeCopy`, клиентский): появляется при ховере на десктопе, всегда на мобилке; клик копирует код, иконка меняется на галочку на 1.5с; скрывается в печати.

### Wiki-links
- `[[test]]`, `[[folder/note2]]`, алиасы `[[...|alias]]`, якоря `[[test#Заголовок]]`.
- `locked`/`password` считаются несуществующими; `![[...]]` не конфликтует с `[[...]]` (`(?<!!)`).

### Медиа и вложения
- `![[image.png]]`, `![[image.png|200]]`, `![[image.png|200x100]]`
- `![[video.mp4]]`, `![[video.mp4|480]]`, `![[audio.mp3]]`, `![[doc.pdf]]` (iframe)
- Внешние URL и Google Drive (без расширения → iframe `/preview?embedded=true`; с расширением → `lh3` / `drive.usercontent.google.com` / `/preview`).
- `![[nonexistent.png]]` → *[вложение не найдено: ...]*
- Поиск локальных файлов: явный путь → относительно заметки (`_assets`/`_resources` предков) → глобальный индекс.
- Раздача через `/api/assets/[...path]`: MIME, path traversal protection, проверка `locked`/`password` у папок-предков, проброс `?password=`.

### Callouts
- Типы: `note`, `info`, `tip`, `success`, `question`, `warning`, `failure`, `danger`, `bug`, `example`, `quote`, `abstract`, `todo`, `faq`, `important`.
- Синтаксис: `> [!type]`, `> [!type] Заголовок`, `> [!type]-` (свёрнут), `> [!type]+` (развёрнут).
- Рендер: `<div class="callout callout--type">` (или `<details>` для свёрнутых), заголовок с SVG-иконкой (`lucide-static`), тело с Markdown-контентом.
- Стрелка `ChevronRight` в `<summary>` поворачивается при открытии.
- Цвета по типам через CSS-переменные `--callout-accent` / `--callout-bg`, адаптированы для тёмной темы.
- Заголовки/иконки callout — `user-select: none` (тело — выделяется).

### Лайтбокс
- Клик по картинке → полноэкранный оверлей; зум (колесо/кнопки/клавиши), перетаскивание, закрытие (фон/`✕`/Esc), `scrollLock` с компенсацией ширины скроллбара.

### Сайдбар и навигация
- Дерево папок/файлов слева, анимация раскрытия (`grid-template-rows`).
- **≥ 1100px**: при загрузке сайдбар открыт по умолчанию; закреплён слева, контент сдвигается (`html[data-sidebar-pinned] .layout-shell { margin-left: 280px }`).
- **641–1099px**: выезжающий сайдбар с оверлеем; закрытие — `✕`, Esc, клик по оверлею/ссылке, свайп влево.
- **≤ 640px**: открытие из нижнего бара («Меню»), панель на весь экран.
- В шапке сайдбара: слева — тема и wide, по центру «Дерево», справа `✕`.
- В дереве скрыты `visible: false`, `locked`, `password`, `_` (через `filterVisibleTree` на сервере).
- Верхняя шапка: «Главная», «Подборки», «Теги», «Поиск» (иконки lucide), ширина синхронизирована с `.container` (820 / 1100 при `wide`).
- Активная ссылка в шапке и мобильном баре: цвет `--accent` + фон `--bg-soft` + рамка `--border`.
- При наведении в шапке/мобильном баре — только цвет (без фона/рамки).
- Кнопка темы — в шапке сайдбара.
- В `_header.scss` медиа-правило 641–1180px (`padding-left: 4rem; padding-top: 1.3rem`) для выравнивания шапки при незакреплённом сайдбаре.

### Действия с заметкой
- Панель иконок в шапке заметки (desktop) / кнопка «…» → bottom sheet (mobile).
- Действия: **Поделиться** (`navigator.share` или копирование ссылки), **Копировать ссылку** (`navigator.clipboard` + тост), **Скачать PDF** (`window.print()` — в диалоге выбрать «Сохранить как PDF»).
- Тост (fixed, авто-скрытие 2с).
- Плавающая кнопка **«Наверх»** (`ScrollToTop`, появляется при `scrollY > 300`, плавный скролл; на мобилке — над нижним баром).
- `@media print` скрывает шапку/сайдбар/бар/навигацию/backlinks/действия/обложку/meta/теги/описание, показывает только контент.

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
| `visible` | `false` — скрыт в списках/дереве/поиске, URL доступен |
| `locked` | `true` — 404 везде, наследуется, не в wiki-links/поиске/тегах |
| `password` | `?password=...`; пробрасывается в медиа; у папок игнорируется |
| `expires` | 404 после даты |
| `collection` | Подборка; авто-`prev`/`next` по `order` |
| `prev` / `next` | `slug` или `[[slug\|alias]]` |
| `backlinks` | `true` — показать блок «Обратные ссылки» (по умолчанию скрыт) |
| `publish` | `false` — исключает из `getAllNotes()` (списки, поиск, теги, коллекции, backlinks, SSG); по прямому URL доступен |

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
| `visible` | `false` — скрыт в списках/дереве/поиске, URL доступен |
| `locked` | `true` — 404 везде, наследуется на детей |
| `collection` | Подборка (бейдж, ссылка) |
| `backlinks` | `true` — показать блок «Обратные ссылки» (по умолчанию скрыт) |
| `publish` | `false` → папка скрыта как `visible: false` (наследуется на детей) |

**Не поддерживается для папок**: `password`, `prev`, `next`, `expires` (только для файлов).

### Широкий режим (wide)
- Кнопка в шапке сайдбара (≥ 1100px), состояние в `localStorage` (`wide-mode`), `WideScript` без FOUC.
- `html[data-wide="true"] .container { max-width: 1100px }` (≥ 1100px), `transition: max-width 0.3s ease`; шапка синхронизирована.

### Коллекции
- `/collections`, `/collections/[name]`; бейдж кликабельный; авто-`prev`/`next` по `order` (ручные приоритетнее; `locked`/`password` исключены).
- Хлебных крошек на страницах коллекций нет; `locked`/`password` исключены из списков и подсчёта.

### Теги
- `/tags` — облако тегов + фильтр (`TagFilter`, клиентский); `/tags/[tag]` — заметки по тегу; теги кликабельны в шапке заметки/папки и списках.
- Хлебных крошек на страницах тегов нет.

### Поиск
- Иконка `Search` в шапке/нижнем баре → `/search`.
- Поле с debounce 200ms (`SearchInput`, `router.replace`), серверный поиск по `title`, `tags`, `description`, содержимому (без frontmatter).
- Исключаются `locked`, `password`, `visible: false`.
- Подсветка `<mark>`, сортировка по релевантности, минимум 2 символа.
- Результаты: иконка, `title`, теги, `description`, сниппет (путь не выводится).
- Хлебных крошек на странице поиска нет.

### Обратные ссылки (backlinks)
- Блок «Обратные ссылки» внизу страницы заметки/папки — список заметок, где есть `[[slug]]`.
- Показывается только при `backlinks: true` в frontmatter (по умолчанию скрыт).
- `src/lib/backlinks.ts`: серверный индекс, парсит `[[...]]` (не `![[...]]`), исключает `locked`/`password`/`visible: false`, не считает само-ссылки.
- Счётчик с `min-width` и `padding`.

### Система доступа
- `visible: false`, `locked: true`, `password`, `_`-префикс, `expires`, `publish: false` (для папок → `visible: false`).
- `isVisibleInList` / `isVisibleInChildren` / `filterVisibleTree`; `checkAccess` до рендера; `buildExistingSet()` исключает `locked`/`password` из wiki-links; `getAllTags`/`getNotesByTag`/`buildCollectionNav`/`searchNotes`/`getBacklinks` исключают `locked`/`password` (и `visible: false` для поиска/бэклинков).

### Темы
- Светлая/тёмная (`:root[data-theme]`), первый вход — по системной, `localStorage`.
- Кнопка в шапке сайдбара (`Sun`/`Moon`), `ThemeScript` через `useServerInsertedHTML` (без FOUC), синхронизация через `storage`/`themechange`.

### UI
- 404, стилизация Markdown, кастомный скроллбар, `overflow-y: scroll` на `html`.
- SVG-иконки `lucide-react` (именованные импорты), выравнивание `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя скрывается при отсутствии скролла; на мобилке — только иконки-стрелки, кнопки шире.
- Активная навигация: цвет + фон + рамка (без `font-weight`, чтобы не дёргалась).
- `user-select: none` на UI-хроме; `user-select: text` на `.note__content` и полях ввода.
- В `_base.scss`: `img, video, audio { user-select: none; }`; `-webkit-tap-highlight-color: transparent`.
- Стили разбиты на партиалы в `src/styles/`.

### Git LFS
- `.gitattributes` отслеживает только `content/**/*` (изображения, видео, аудио, PDF).
- Новые медиафайлы в `content/` автоматически идут через LFS. Старые (если были закоммичены до LFS) остаются в истории, пока не выполнена миграция (`git lfs migrate import --include="content/**" --everything`, с force-push).
- Все, кто клонирует репозиторий, должны иметь установленный `git-lfs`.

## Что пока НЕ реализовано
- Граф связей.
- `password`-доступ для SSG (при `next build` страницы с `password` требуют динамики).
- Проверка `password` для медиа — только у папок-предков.
- `layout` (типы раскладки book/slides/note).
- Прогресс чтения, TOC, фокус-режим, избранное, размер шрифта (обсуждались, не делали).
- Кэширование `getTree`/индексов, исключение `locked`/`password`/`expires` из `generateStaticParams`, `updated: git`, исключение `visible: false` из тегов.

## Запуск
- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости
dependencies: next, react, react-dom, gray-matter, unified, remark-parse, remark-gfm, remark-rehype, rehype-raw, rehype-highlight, rehype-slug, rehype-autolink-headings, rehype-stringify, unist-util-visit, lucide-react, lucide-static.
devDependencies: typescript, @types/node, @types/react, @types/react-dom, sass.

## Известные особенности
- `findNode`/`getTree` пересобирают дерево без кэша; `getBreadcrumbs` вызывает `findNode` на сегмент.
- `generateStaticParams` не исключает `locked`/`password`/`expires` — отдадут 404.
- `updated: true` использует `mtime` (при чистом клоне/докере одинаковое время).
- Google Drive без расширения → `<iframe>`.
- Клиентские компоненты не импортируют значения из `src/lib/tree.ts` (`fs`) — только `import type` / `filterVisibleTree`.
- `Sidebar` открыт по умолчанию только ≥ 1100px.
- `scrollLock` при открытом выезжающем сайдбаре/лайтбоксе.
- `NoteNavigation` — клиентский (`ResizeObserver`).
- В `_header.scss` правило 641–1180px синхронизировано с `PINNED_MIN_WIDTH`.
- `searchNotes` использует `notes.ts` (`fs`) — серверный; `SearchInput`/`TagFilter` — клиентские.
- `callouts.ts` использует `lucide-static` (SVG-строки) — серверный.
- `backlinks.ts` использует `getAllNotes()` + `fs` — серверный.
- `CodeCopy` — клиентский, добавляет кнопки в `pre > code` после рендера (через `useEffect`).
- `NoteActions` — клиентский; «Скачать PDF» вызывает `window.print()`.