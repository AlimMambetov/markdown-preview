# Markdown Preview (Obsidian Site)

Next.js-сайт, который читает Markdown-заметки из vault Obsidian (`content/`) и отображает их как статический сайт: вложенные папки, wiki-links, медиа (изображения, видео, аудио, PDF), callouts, опции frontmatter, коллекции, теги, поиск, темы, сайдбар с деревом, широкий режим и систему доступа.

## Стек

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- SCSS (партиалы в `src/styles/`, точка входа — `src/app/globals.scss`)
- unified / remark / rehype — парсинг Markdown → HTML
- gray-matter — frontmatter (YAML)
- rehype-raw — пропуск сырого HTML (video/audio/iframe/callouts)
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
  - `layout.tsx` — ThemeScript + WideScript + Sidebar + SiteHeader + PageTransition + ImageLightbox
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/components/`
  - `Breadcrumbs.tsx`, `ImageLightbox.tsx`, `NodeList.tsx`, `NoteNavigation.tsx`, `PageTransition.tsx`, `SearchInput.tsx`, `Sidebar.tsx`, `SidebarTree.tsx`, `SiteHeader.tsx`, `TagFilter.tsx`, `ThemeScript.tsx`, `ThemeToggle.tsx`, `WideToggle.tsx`, `WideScript.tsx`
- `src/lib/`
  - `access.ts`, `assets.ts`, `callouts.ts`, `collectionNav.ts`, `cover.ts`, `date.ts`, `markdown.ts`, `nav.ts`, `notes.ts`, `scrollLock.ts`, `search.ts`, `tags.ts`, `theme.ts`, `tree.ts`, `wideMode.ts`, `wikilinks.ts`
- `src/styles/`
  - `_variables.scss`, `_base.scss`, `_header.scss`, `_breadcrumbs.scss`, `_node-list.scss`, `_note.scss`, `_wikilinks.scss`, `_not-found.scss`, `_lightbox.scss`, `_media.scss`, `_note-nav.scss`, `_sidebar.scss`, `_tags.scss`, `_search.scss`, `_callouts.scss`, `_transition.scss`
- `public/` — статика
- `next.config.ts`, `package.json`, `tsconfig.json`, `.gitattributes`

## Возможности

### Контент и роутинг
- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` — корневые папки и файлы; `/folder` — содержимое папки; `index.md` рендерится как описание папки (`title`, `tags`, `description`, `order`, `pinned`, `color`, `cover`, `collection`).
- Вложенность любой глубины; `generateStaticParams` (SSG); хлебные крошки; плавная смена страниц (fade, `prefers-reduced-motion`).

### Markdown
Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkAssets → remark-gfm → remarkWikiLinks → remarkCallouts → remark-rehype → rehype-raw → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

Поддерживается GFM (таблицы, чекбоксы, зачёркивание, сноски, автоссылки), заголовки с `id`, якорные ссылки, сырой HTML, callouts.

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
- Верхняя шапка: «Главная», «Подборки», «Теги», «Поиск» (иконки lucide), ширина синхронизирована с `.container` (820 / 1100 при `wide`), активный пункт — цвет `--accent` + фон `--bg-soft` + рамка `--border`.
- Нижний мобильный бар: «Меню», «Главная», «Подборки», «Теги», «Поиск»; активный пункт — цвет + фон + рамка.
- Кнопка темы — в шапке сайдбара.
- В `_header.scss` медиа-правило 641–1180px (`padding-left: 4rem; padding-top: 1.3rem`) для выравнивания шапки при незакреплённом сайдбаре.

### Опции frontmatter

| Поле | Где | Что делает |
|---|---|---|
| `title` | файл / `index.md` | Заголовок |
| `description` | файл / `index.md` | Описание |
| `author` | файл | Автор(ы): строка или массив |
| `tags` | файл | Теги (массив или строка через запятую); кликабельны → `/tags/[tag]` |
| `date` | файл | Дата `YYYY.MM.DD` |
| `time` | файл | Время `HH:mm` |
| `updated` | файл | `true` → `mtime` (`YYYY.MM.DD HH:mm`), `false`/нет — скрыто, строка — нормализуется |
| `order` | файл / `index.md` | Сортировка + бейдж `№n` |
| `pinned` | файл / `index.md` | Вверх списка |
| `color` | файл / `index.md` | `--accent` на карточке/странице |
| `cover` | файл / `index.md` | Строка или массив `[десктоп, мобилка]`; миниатюра в списке (84×48), баннер на странице (220px / 160px mobile) |
| `visible` | файл / папка | `false` — скрыт в списках/дереве/поиске, URL доступен |
| `locked` | файл / папка | `true` — 404 везде, наследуется, не в wiki-links/поиске/тегах |
| `password` | файл | `?password=...`; пробрасывается в медиа; у папок игнорируется |
| `expires` | файл | 404 после даты |
| `collection` | файл / `index.md` | Подборка; авто-`prev`/`next` по `order` |
| `prev` / `next` | файл | `slug` или `[[slug\|alias]]` |
| `publish` | файл | `false` — исключает из `getAllNotes()` |

### Широкий режим (wide)
- Кнопка в шапке сайдбара (≥ 1100px), состояние в `localStorage` (`wide-mode`), `WideScript` без FOUC.
- `html[data-wide="true"] .container { max-width: 1100px }` (≥ 1100px), `transition: max-width 0.3s ease`; шапка синхронизирована.

### Коллекции
- `/collections`, `/collections/[name]`; бейдж кликабельный; авто-`prev`/`next` по `order` (ручные приоритетнее; `locked`/`password` исключены).

### Теги
- `/tags` — облако тегов + фильтр (`TagFilter`, клиентский); `/tags/[tag]` — заметки по тегу; теги кликабельны в шапке заметки и списках.

### Поиск
- Иконка `Search` в шапке/нижнем баре → `/search`.
- Поле с debounce 200ms (`SearchInput`, `router.replace`), серверный поиск по `title`, `tags`, `description`, содержимому (без frontmatter).
- Исключаются `locked`, `password`, `visible: false`.
- Подсветка `<mark>`, сортировка по релевантности, минимум 2 символа.
- Результаты: иконка, `title`, теги, `description`, сниппет (путь не выводится).

### Система доступа
- `visible: false`, `locked: true`, `password`, `_`-префикс, `expires`.
- `isVisibleInList` / `isVisibleInChildren` / `filterVisibleTree`; `checkAccess` до рендера; `buildExistingSet()` исключает `locked`/`password` из wiki-links; `getAllTags`/`getNotesByTag`/`buildCollectionNav`/`searchNotes` исключают `locked`/`password` (и `visible: false` для поиска).

### Темы
- Светлая/тёмная (`:root[data-theme]`), первый вход — по системной, `localStorage`.
- Кнопка в шапке сайдбара (`Sun`/`Moon`), `ThemeScript` через `useServerInsertedHTML` (без FOUC), синхронизация через `storage`/`themechange`.

### UI
- 404, стилизация Markdown, кастомный скроллбар, `overflow-y: scroll` на `html`.
- SVG-иконки `lucide-react` (именованные импорты), выравнивание `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя скрывается при отсутствии скролла; на мобилке — только иконки-стрелки, кнопки шире.
- Активная навигация: цвет + фон + рамка (без `font-weight`, чтобы не дёргалась).
- `user-select: none` на UI-хроме (шапка, сайдбар, дерево, хлебные крошки, бейджи, теги, callout-заголовки, кнопки); `user-select: text` на `.note__content` и полях ввода.
- `-webkit-tap-highlight-color: transparent` (нет синей подсветки при тапе на мобилке).
- Стили разбиты на партиалы в `src/styles/`.

### Git LFS
- `.gitattributes` отслеживает только `content/**/*` (изображения, видео, аудио, PDF).
- Новые медиафайлы в `content/` автоматически идут через LFS. Старые (если были закоммичены до LFS) остаются в истории, пока не выполнена миграция (`git lfs migrate import --include="content/**" --everything`, с force-push).
- Все, кто клонирует репозиторий, должны иметь установленный `git-lfs`.

## Что пока НЕ реализовано
- Backlinks (обратные ссылки), граф связей, подсветка кода.
- `password`-доступ для SSG (при `next build` страницы с `password` требуют динамики).
- Проверка `password` для медиа — только у папок-предков.
- `layout` (типы раскладки book/slides/note).

## Запуск
- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости
dependencies: next, react, react-dom, gray-matter, unified, remark-parse, remark-gfm, remark-rehype, rehype-raw, rehype-slug, rehype-autolink-headings, rehype-stringify, unist-util-visit, lucide-react, lucide-static.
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
- `callouts.ts` использует `lucide-static` (SVG-строки) — серверный; цвета через CSS-переменные, адаптированы для тёмной темы.