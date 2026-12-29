# Markdown Preview (Obsidian Site)

Next.js-сайт, который читает Markdown-заметки из vault Obsidian (`content/`) и отображает их как статический сайт: вложенные папки, wiki-links, медиа (изображения, видео, аудио, PDF), callouts, подсветка кода, опции frontmatter, коллекции и книги, избранное, теги, поиск, обратные ссылки, действия с заметкой, темы, сайдбар с деревом, широкий режим и систему доступа.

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
  - `book/` — пример книги: `index.md` (корень, `collection`), `glava-1/`, `glava-2/`, `glava-3/`
  - `features/`, `getting-started/`, `hidden/`, `markdown/`, `media/`, `navigation/`
  - `test.md`, медиа и PDF в корне
- `src/app/`
  - `[...slug]/page.tsx` — catch-all: файлы и папки (с `NoteNavigation` для папок и файлов)
  - `api/assets/[...path]/route.ts` — раздача локальных медиа и PDF
  - `api/note-content/route.ts` — отдаёт HTML защищённой страницы после проверки пароля
  - `api/favorites/route.ts` — резолвит slug'и избранного в метаданные (`title`, `type`, `description`, `password`)
  - `collections/page.tsx`, `collections/[name]/page.tsx` — подборки (книжные — деревом, плоские — списком)
  - `favorites/page.tsx` — список избранного
  - `tags/page.tsx`, `tags/[tag]/page.tsx` — теги
  - `search/page.tsx` — поиск
  - `globals.scss` — точка входа стилей (@use партиалов)
  - `layout.tsx` — ThemeScript + WideScript + AppPreloader + Sidebar + SiteHeader + PageTransition + ImageLightbox + CodeCopy
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/config/`
  - `site.ts` — `SITE` (name, description, lang, contentWidth, wideContentWidth, sidebarWidth), `PINNED_MIN`, `WIDE_MIN`
- `src/components/`
  - `AppPreloader.tsx`, `Backlinks.tsx`, `Breadcrumbs.tsx`, `CodeCopy.tsx`, `FavButton.tsx`, `FavoritesLink.tsx`, `FavoritesSection.tsx`, `FavStar.tsx`, `ImageLightbox.tsx`, `Loader.tsx`, `NodeList.tsx`, `NoteActions.tsx`, `NoteNavigation.tsx`, `PageTransition.tsx`, `PasswordGate.tsx`, `ScrollToTop.tsx`, `SearchInput.tsx`, `Sidebar.tsx`, `SidebarTree.tsx`, `SiteHeader.tsx`, `TagFilter.tsx`, `ThemeScript.tsx`, `ThemeToggle.tsx`, `WideScript.tsx`, `WideToggle.tsx`
- `src/lib/`
  - `access.ts`, `assets.ts`, `backlinks.ts`, `cache.ts`, `callouts.ts`, `collectionNav.ts`, `cover.ts`, `date.ts`, `favorites.ts`, `markdown.ts`, `nav.ts`, `notes.ts`, `scrollLock.ts`, `search.ts`, `tags.ts`, `theme.ts`, `tree.ts`, `useFavorites.ts`, `wideMode.ts`, `wikilinks.ts`
- `src/styles/`
  - `_variables.scss`, `_base.scss`, `_header.scss`, `_breadcrumbs.scss`, `_node-list.scss`, `_note.scss`, `_wikilinks.scss`, `_not-found.scss`, `_lightbox.scss`, `_media.scss`, `_note-nav.scss`, `_sidebar.scss`, `_tags.scss`, `_search.scss`, `_callouts.scss`, `_backlinks.scss`, `_actions.scss`, `_code.scss`, `_password-gate.scss`, `_loader.scss`, `_transition.scss`, `_scrollbar.scss`
- `public/` — статика
- `OPTIONS.md` — справочник по опциям frontmatter и правилам
- `next.config.ts`, `package.json`, `tsconfig.json`, `.gitattributes`

## Возможности

### Контент и роутинг

- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` — корневые папки и файлы; `/folder` — содержимое папки; `index.md` рендерится как описание папки.
- Вложенность любой глубины; `generateStaticParams` (SSG, исключает `locked`/`password`/`expires`); хлебные крошки; плавная смена страниц (fade, `prefers-reduced-motion`).
- Полноэкранный прелоадер при каждой загрузке сайта (`AppPreloader`, ~400 мс + fade 200 мс).

### Markdown

Пайплайн: md → preprocessExternalEmbeds → preprocessEmptyLines → remark-parse → remarkBreaks → remarkAssets → remark-gfm → remarkWikiLinks → remarkCallouts → remark-rehype → rehype-raw → rehype-highlight → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

GFM, заголовки с `id`, якорные ссылки, сырой HTML, callouts, подсветка кода.

### Подсветка кода

- `rehype-highlight` (`detect: true`, `ignoreMissing: true`).
- Классы `.hljs-*`, тема через CSS-переменные (`--code-*`), светлая/тёмная.
- Кнопка «Скопировать» у каждого блока (`CodeCopy`): видна при ховере (desktop), всегда (mobile); иконка меняется на галочку на 1.5с; скрывается в печати.

### Wiki-links

- `[[test]]`, `[[folder/note2]]`, алиасы `[[...|alias]]`, якоря `[[test#Заголовок]]`.
- `locked` — красная (не существует); `password` — синяя с иконкой замка перед текстом (`.wikilink--password`).
- `![[...]]` не конфликтует с `[[...]]` (`(?<!!)`).

### Медиа и вложения

- `![[image.png]]`, `![[image.png|200]]`, `![[image.png|200x100]]`, `wrap-left`/`wrap-right`, `gap-N`.
- `![[video.mp4]]`, `![[video.mp4|480]]`, `![[audio.mp3]]`, `![[doc.pdf]]` (iframe).
- Внешние URL и Google Drive (картинки → `lh3`, PDF → `/preview`, видео/аудио → `drive.usercontent.google.com`).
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
- Сверху дерева — секция «Избранное» со счётчиком и ссылкой на `/favorites`.
- В дереве скрыты `visible: false`, `locked`, `_`; `password`-файлы видны с иконкой замка; у избранных — звёздочка.
- Верхняя шапка: «Главная», «Подборки», «Теги», «Поиск», «Избранное» (иконки lucide), ширина синхронизирована с `.container` (820 / 1100 при wide).
- Активная ссылка: цвет `--accent` + фон `--bg-soft` + рамка `--border`; при наведении — только цвет.
- Состояние раскрытия папок в дереве сохраняется в `localStorage` (`sidebar-tree-open`); по умолчанию раскрыты папки верхнего уровня, вложенные свёрнуты.

### Широкий режим (wide)

- Доступен при `width ≥ 1380px` (`WIDE_MIN = wideContentWidth + sidebarWidth`). Кнопка в шапке сайдбара; при меньшей ширине скрыта, `data-wide` принудительно `false`.
- Состояние в `localStorage` (`wide-mode`), `WideScript` без FOUC.
- `html[data-wide="true"] .container { max-width: 1100px }`, `transition: max-width 0.3s ease`; шапка синхронизирована.

### Действия с заметкой

- Панель иконок в шапке заметки (desktop) / кнопка «…» → bottom sheet (mobile).
- Действия: **В избранное** (звёздочка), **Поделиться**, **Копировать ссылку** (тост), **Скачать PDF** (`window.print()`).
- Тост (fixed, авто-скрытие 2с).
- Плавающая кнопка **«Наверх»** (`ScrollToTop`, `scrollY > 300`).
- `@media print` скрывает UI.

### Избранное (локально)

- Хранится в `localStorage` (`favs` — массив slug'ов), событие `favchange`, синхронизация между вкладками через `storage`.
- Звёздочка-переключатель: в `NoteActions` (desktop — иконка, mobile — пункт bottom sheet), в карточках `NodeList` (клиентский островок `FavStar`), в `SidebarTree` у отмеченных.
- Секция «Избранное» в сайдбаре (`FavoritesSection`), пункт «Избранное» в `SiteHeader` (desktop) — со счётчиками.
- Страница `/favorites` — клиентская: список избранного (title, description, замок для password), кнопка «Очистить»; данные через `/api/favorites?slugs=...` (пропускает `locked`/`visible: false`).
- Избранным может быть файл и папка (глава). `password`-заметки показываются с замком.
- В будущем: «закладки» как сохранённая позиция/прогресс чтения — отдельная сущность.

### Коллекции и книги

- `collection` наследуется вниз по папкам: ближайший явный `collection` побеждает.
- `index.md` получает `collection` только если оно задано явно на нём (унаследованное не применяется).
- **Книжная коллекция** — есть папка, в её `index.md` явно указан `collection` (корень книги, `isCollectionRoot`).
- **Плоская коллекция** — `collection` стоит на отдельных файлах, корня нет.
- Навигация `prev`/`next`:
  - книжная: главы связаны между собой, темы внутри главы — между собой; корень книги ведёт на первую главу; `password`-темы остаются в цепочке (с замком), `locked`/`visible:false` исключаются;
  - плоская: все заметки по `order` → `title`, `password` исключаются;
  - ручные `prev`/`next` всегда сильнее авто-навигации.
- `/collections` — список подборок с количеством заметок.
- `/collections/[name]`: книжная — дерево корневой папки через `NodeList` (главы); плоская — плоский список заметок.
- Бейдж в списках кликабельный; в шапке заметки/папки — «Подборка: Название».

### Теги

- `/tags` — облако тегов + фильтр (`TagFilter`); `/tags/[tag]` — заметки по тегу; теги кликабельны в шапке заметки/папки и списках.
- `locked`/`visible: false` исключены; `password`-заметки видны с замком.

### Поиск

- `/search?q=...` — серверный поиск по `title`, `tags`, `description`, `author`, содержимому (без frontmatter).
- Исключаются `locked`, `password`, `visible: false`.
- Подсветка `<mark>`, сортировка по релевантности, минимум 2 символа.
- Результаты: иконка, `title`, теги, `description`, сниппет.

### Обратные ссылки (backlinks)

- Блок «Обратные ссылки» внизу страницы заметки/папки — список заметок, где есть `[[slug]]`.
- Показывается только при `backlinks: true` (по умолчанию скрыт).
- Исключаются `locked`/`visible: false`; само-ссылки не считаются.
- `password`-файлы как источник исключаются; как цель — могут быть.

### Темы

- Светлая/тёмная (`:root[data-theme]`), первый вход — по системной, `localStorage`.
- Кнопка в шапке сайдбара (`Sun`/`Moon`), `ThemeScript` через `useServerInsertedHTML` (без FOUC), синхронизация через `storage`/`themechange`.

### UI

- 404, стилизация Markdown, кастомный скроллбар, `overflow-y: scroll` на `html`.
- SVG-иконки `lucide-react`, выравнивание `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя скрывается при отсутствии скролла; на мобилке — только иконки-стрелки.
- `user-select: none` на UI-хроме; `user-select: text` на `.note__content` и полях ввода.
- В `_base.scss`: `img, video, audio { user-select: none; }`; `-webkit-tap-highlight-color: transparent`.
- Счётчик «эл.» у папок — только видимые (без `index.md`, `visible: false`, `locked`, `password`, `_`).
- Стили разбиты на партиалы в `src/styles/`.

### Производительность

- `memoize` (в `src/lib/cache.ts`): `getAllNotes`, `buildCollectionNav`, `buildImageIndex` кэшируются в prod, в dev — без кэша.
- `generateStaticParams` исключает `locked`/`password`/`expires`.

### Git LFS

- `.gitattributes` отслеживает только `content/**/*` (изображения, видео, аудио, PDF).
- Новые медиафайлы в `content/` автоматически идут через LFS.
- Все, кто клонирует репозиторий, должны иметь установленный `git-lfs`.

## Что пока НЕ реализовано

- Граф связей.
- `layout` (типы раскладки book/slides/note).
- Прогресс чтения, TOC, фокус-режим, размер шрифта.
- `updated: git` (настоящее время из git вместо `mtime`).
- Закладки как сохранённая позиция/прогресс чтения (сейчас избранное — единая сущность).

## Запуск

- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости

dependencies: next, react, react-dom, gray-matter, unified, remark-parse, remark-gfm, remark-rehype, rehype-raw, rehype-highlight, rehype-slug, rehype-autolink-headings, rehype-stringify, unist-util-visit, lucide-react, lucide-static.
devDependencies: typescript, @types/node, @types/react, @types/react-dom, sass.

## Известные особенности

- `getTree` не мемоизирована (пересобирается при каждом вызове); `getAllNotes`, `buildCollectionNav`, `buildImageIndex` — мемоизированы.
- `getBreadcrumbs` вызывает `findNode` на сегмент пути.
- `updated: true` использует `mtime` (при чистом клоне/докере одинаковое время).
- Клиентские компоненты не импортируют значения из `src/lib/tree.ts` (`fs`) — только `import type` / `filterVisibleTree`.
- `Sidebar` закреплён при `width ≥ PINNED_MIN` (1100); при загрузке открыт по умолчанию на широком экране.
- `scrollLock` при открытом выезжающем сайдбаре/лайтбоксе.
- `NoteNavigation` — клиентский (`ResizeObserver`).
- В `_header.scss` медиа-правило `641–1099px` синхронизировано с `PINNED_MIN`; wide-правило — с `WIDE_MIN` (1380).
- `searchNotes` использует `notes.ts` (`fs`) — серверный; `SearchInput`/`TagFilter` — клиентские.
- `callouts.ts` использует `lucide-static` (SVG-строки) — серверный.
- `backlinks.ts` использует `getAllNotes()` + `fs` — серверный.
- `CodeCopy` — клиентский, добавляет кнопки в `pre > code` после рендера.
- `NoteActions` — клиентский; «Скачать PDF» вызывает `window.print()`.
- `PasswordGate` — клиентский; `sessionStorage` (`pw:<slug>`); контент грузит через `/api/note-content`; после разблокировки рендерит полную страницу.
- `password` в `index.md` папки игнорируется (только файлы).
- `AppPreloader` — полноэкранный лоадер при каждой загрузке (~400 мс + fade 200 мс).
- Избранное читается только на клиенте (localStorage), синхронизация через `favchange`/`storage`; SSR-рендер звёздочек — нейтральный (`mounted`-паттерн).
- `/api/favorites` резолвит slug'и через `findNode` и пропускает `locked`/`visible: false`.
- `FavStar` — клиентский островок, чтобы `NodeList` оставался серверным.
- `SidebarTree` хранит раскрытие папок в `localStorage` (`sidebar-tree-open`) через `src/lib/sidebarTreeState.ts`; после гидрации применяется сохранённое состояние.