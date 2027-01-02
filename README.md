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
- next-view-transitions — плавные переходы между страницами (View Transitions API)
- sass — компиляция SCSS
- Git LFS — медиа в `content/`

## Структура проекта

Подробное дерево файлов и назначение модулей — в [`STRUCTURE.md`](./STRUCTURE.md).

Кратко:

- `content/` — vault Obsidian: заметки, папки, `_assets/`, `book/` (пример книги), `test.md`.
- `public/` — статика (`icon.svg` — favicon).
- `src/app/` — App Router: страницы, API-роуты, `layout.tsx`, `globals.scss`.
- `src/components/` — UI, разбит на папки (`actions`, `controls`, `favorites`, `lists`, `navigation`, `note`, `sidebar`, `ui`), в каждой `index.ts`.
- `src/hooks/` — `useStorageValue`, `useFavorites`.
- `src/scripts/` — `ThemeScript`, `WideScript` (ранняя установка темы/wide без FOUC).
- `src/lib/` — серверная и общая логика: `notes`, `tree`, `markdown`, `assets`, `collectionNav`, `backlinks`, `search`, `tags`, `access`, `cover`, `external`, `frontmatter`, `visibility`, `favorites`, `sidebarTreeState`, `theme`, `wideMode`, `date`, `cache`, `nav`, `scrollLock`, `callouts`, `wikilinks`.
- `src/config/site.ts` — конфиг сайта (читает `site.json`), `PINNED_MIN`, `WIDE_MIN`.
- `src/styles/` — SCSS-партиалы, точка входа — `src/app/globals.scss`.
- `site.json` — главный конфиг проекта в корне (title, description, lang, дефолты, прелоадер, заголовок главной).
- `OPTIONS.md` — опции frontmatter; `STRUCTURE.md` — подробная структура.

## Конфигурация сайта (`site.json`)

В корне проекта лежит `site.json` — его правим при настройке под новый проект:

```json
{
  "title": "Markdown Preview",
  "description": "Obsidian notes preview",
  "lang": "ru",
  "defaults": {
    "theme": "system",
    "wide": false,
    "sidebarOpen": true,
    "treeFoldersOpen": false
  },
  "preloader": {
    "minShow": 400,
    "fade": 200
  },
  "home": {
    "title": "Заметки"
  }
}
```

- `title`, `description` — идут в `metadata` (`layout.tsx`).
- `lang` — `<html lang>`.
- `defaults.theme` — `"system" | "light" | "dark"`: что применять при первом входе (если в `localStorage` пусто).
- `defaults.wide` — включать ли wide-режим по умолчанию (если в `localStorage` пусто и ширина ≥ `WIDE_MIN`).
- `defaults.sidebarOpen` — открыт ли сайдбар по умолчанию на широком экране.
- `defaults.treeFoldersOpen` — раскрыты ли папки дерева по умолчанию (сейчас `false` — все свёрнуты).
- `preloader.minShow`, `preloader.fade` — тайминги прелоадера (мс).
- `home.title` — заголовок на главной странице.

Ширины (`content: 820`, `wide: 1100`, `sidebar: 280`) и брейкпоинты (`640/1100/1380`) зафиксированы в коде (`src/config/site.ts` и `src/styles/_variables.scss`) — в `site.json` их нет.

Favicon (`public/icon.svg`) подключается через `metadata.icons` в `layout.tsx`.

## Возможности

### Контент и роутинг

- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` — корневые папки и файлы; `/folder` — содержимое папки; `index.md` рендерится как описание папки.
- Вложенность любой глубины; `generateStaticParams` (SSG, исключает `locked`/`password`/`expires`); хлебные крошки; плавная смена страниц (View Transitions API через `next-view-transitions`; сайдбар/мобильное меню исключены из анимации).
- Полноэкранный прелоадер при каждой загрузке сайта (`AppPreloader`, тайминги из `site.json`).

### Markdown

Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkBreaks → remarkAssets → remark-gfm → remarkQuoteSource → remarkCallouts → remarkWikiLinks → remark-rehype → rehype-raw → rehypeQuoteSource → rehype-highlight → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

GFM, заголовки с `id`, якорные ссылки, сырой HTML, callouts, подсветка кода.

Длинные ссылки и слова в абзацах/списках/таблицах переносятся (`overflow-wrap: anywhere`), не обрезаются.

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
- GitHub Releases (`github.com/.../releases/download/...`) проксируются через `/api/release-proxy/[token]` (base64url-токен), поддерживают `Range` и корректный MIME.
- `![[nonexistent.png]]` → *[вложение не найдено: ...]*
- Поиск локальных файлов: явный путь → относительно заметки (`_assets`/`_resources` предков) → глобальный индекс.
- Раздача через `/api/assets/[...path]`: MIME, path traversal protection, проверка `locked` у папок-предков.

### Callouts

- Типы: `note`, `info`, `tip`, `success`, `question`, `warning`, `failure`, `danger`, `bug`, `example`, `quote`, `abstract`, `todo`, `faq`, `important`.
- Синтаксис: `> [!type]`, `> [!type] Заголовок`, `> [!type]-` (свёрнут), `> [!type]+` (развёрнут).
- Рендер: `<div class="callout callout--type">` (или `<details>` для свёрнутых), SVG-иконка (`lucide-static`), стрелка `ChevronRight` в `<summary>`.
- Иконка `note` — `StickyNote` (отличается от `info`).
- Источник через `--` / `—` / `–` работает во **всех типах callouts** и в обычной цитате: последний абзац становится `footer.note__quote-source` (мелкий, справа, курсив).
- В `callout__body` увеличен верхний отступ; у `.note__quote-source` внутри callout уменьшены отступы сверху/снизу.
- В тёмной теме тело callout — `#e6e9ef`; источник и стрелка (`__chevron-wrap`) светлее (`#b7c0ce`).
- Цвета по типам через CSS-переменные, адаптированы для тёмной темы.

### Лайтбокс

- Клик по картинке → полноэкранный оверлей; зум (колесо/кнопки/клавиши/pinch), перетаскивание (мышь/тач), закрытие (фон/`✕`/Esc), `lockScroll`.
- Картинка изначально вписана в экран (`max-width: 100%; max-height: 100%; object-fit: contain`), зум идёт через `transform` от вписанного размера.
- Анимация: фон (`lightbox`) плавно проявляется/гаснет (`opacity`), картинка (обёртка `.lightbox__img-wrap`) появляется со `scale(0.82) → 1` и `opacity 0 → 1` (`0.45s`, задержка `0.08s`), при закрытии — `opacity: 0`, `scale(0.9)`.
- Кнопка закрытия — иконка `X` из `lucide-react`.

### Сайдбар и навигация

- Дерево папок/файлов слева, анимация раскрытия (`grid-template-rows`).
- **≥ 1100px (`PINNED_MIN`)**: сайдбар закреплён слева, контент сдвигается (`html[data-sidebar-pinned] .layout-shell { margin-left: 280px }`); при загрузке открыт по умолчанию (если `defaults.sidebarOpen`); оверлея нет, скролл не блокируется.
- **< 1100px**: сайдбар выезжающий с оверлеем; закрытие — `✕`, клик по оверлею/ссылке, свайп влево (Esc не закрывает).
- **≤ 640px**: открытие из нижнего бара («Меню»), панель на весь экран.
- В шапке сайдбара: слева — тема и wide, по центру «Дерево», справа `✕` (иконка `X`).
- Сверху дерева — секция «Избранное» со счётчиком и ссылкой на `/favorites`.
- В дереве скрыты `visible: false`, `locked`, `_`; `password`-файлы видны с иконкой замка; у избранных — звёздочка.
- **`index.md` не показываются в дереве** (ни в корне, ни внутри папок).
- Состояние раскрытия папок сохраняется в `localStorage` (`sidebar-tree-open`); по умолчанию все папки свёрнуты (`defaults.treeFoldersOpen: false`).
- Шрифт дерева `0.95rem`; при длинном названии срабатывает `sidebar-tree__link--long` (`0.86rem`) / `--very-long` (`0.78rem`) через `ResizeObserver`.
- Верхняя шапка: «Главная», «Подборки», «Теги», «Поиск», «Избранное» (иконки lucide), ширина синхронизирована с `.container` (820 / 1100 при wide).
- Активная ссылка: цвет `--accent`; подчёркивание рисует один плавно переезжающий индикатор (`.site-header__indicator`).
- Нижний мобильный бар: активный пункт подчёркивает плавно переезжающий индикатор (`.mobile-nav__indicator`), а не мгновенная `border-top-color`.
- Hover-эффекты обёрнуты в `@media (hover: hover) and (pointer: fine)` — не залипают на тач-устройствах.

### Широкий режим (wide)

- Доступен при `width ≥ 1380px` (`WIDE_MIN = wide + sidebar`). Кнопка в шапке сайдбара; при меньшей ширине скрыта, `data-wide` принудительно `false`.
- Состояние в `localStorage` (`wide-mode`), `WideScript` без FOUC; при пустом `localStorage` — `defaults.wide` из `site.json`.
- `html[data-wide="true"] .container { max-width: 1100px }`, `transition: max-width 0.3s ease`; шапка синхронизирована.

### Действия с заметкой

- Панель иконок в шапке заметки (desktop) / кнопка с иконкой `Settings2` → bottom sheet (mobile).
- Действия: **В избранное** (звёздочка), **Поделиться**, **Копировать ссылку** (тост), **Скопировать Markdown** (`/api/note-raw`, без frontmatter), **Скачать PDF** (`window.print()`).
- Bottom sheet рендерится через портал (`document.body`), плавно открывается/закрывается, закрывается свайпом вниз (с текущей позиции пальца), по фону, `✕`, Esc; при открытом sheet скролл страницы заблокирован (`lockScroll`/`unlockScroll`).
- Тост (fixed, авто-скрытие 2с), цвета через `--toast-bg`/`--toast-text`/`--toast-border`.
- Плавающая кнопка **«Наверх»** (`ScrollToTop`, `scrollY > 300`).
- `@media print` скрывает UI.

### Избранное (локально)

- Хранится в `localStorage` (`favs` — массив slug'ов), событие `favchange`, синхронизация между вкладками через `storage`.
- Звёздочка-переключатель: в `NoteActions` (desktop — иконка, mobile — пункт bottom sheet), в карточках `NodeList` (клиентский островок `FavStar`), в `SidebarTree` у отмеченных.
- Активная звезда — золотая (`--fav-gold`: `#ffc209` в светлой теме, `#f5c542` в тёмной), с плавным переходом цвета/масштаба.
- Секция «Избранное» в сайдбаре (`FavoritesSection`), пункт «Избранное» в `SiteHeader` (desktop) — со счётчиками.
- Страница `/favorites` — клиентская: список избранного (title, description, замок для password), кнопка «Очистить»; данные через `/api/favorites?slugs=...` (пропускает `locked`/`visible: false`).
- «Очистить» открывает кастомный `ConfirmDialog` (портал, backdrop, появление снизу вверх без `scale` — `translateY(28px) → 0` + `opacity`, задержка `0.08s`, красная кнопка без серого бордера при ховере); после подтверждения вызывается `clearFavorites()`.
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
- `/collections/[name]`: книжная — дерево корневой папки через `NodeList` (главы, с фильтром видимости); плоская — плоский список заметок.
- Бейдж в списках кликабельный; в шапке заметки/папки — «Подборка: Название».

### Навигация prev/next и `№`

- Кнопки «‹ Предыдущая» / «Следующая ›» (на мобилке — только иконки-стрелки), `Link` из `next-view-transitions` — переходы с View Transitions.
- `№{order}` показывается в шапке и футере **только если** есть `prev`/`next` или заметка/папка в коллекции (`hasCollection`).
- Если есть и `prev`, и `next` — `№` выводится по центру между ними (`.note-nav__center`); если только одна кнопка — рядом с ней слева.

### Теги

- `/tags` — облако тегов + фильтр (`TagFilter`); `/tags/[tag]` — заметки по тегу; теги кликабельны в шапке заметки/папки и списках.
- `locked`/`visible: false` исключены; `password`-заметки видны с замком.

### Поиск

- `/search?q=...` — серверный поиск по `title`, `tags`, `description`, `author`, содержимому (без frontmatter).
- Исключаются `locked`, `password`, `visible: false`.
- Подсветка `<mark>`, сортировка по релевантности, минимум 2 символа.
- Результаты: иконка, `title`, теги, `description`, сниппет.
- `SearchInput` использует `useRouter` из `next/navigation` (без View Transition), чтобы ввод символов не запускал анимацию перехода; автофокус — через `focus({ preventScroll: true })` после монтирования.

### Обратные ссылки (backlinks)

- Блок «Обратные ссылки» внизу страницы заметки/папки — список заметок, где есть `[[slug]]`.
- Показывается только при `backlinks: true` (по умолчанию скрыт).
- Исключаются `locked`/`visible: false`; само-ссылки не считаются.
- `password`-файлы как источник исключаются; как цель — могут быть.

### Темы

- Светлая/тёмная (`:root[data-theme]`), первый вход — по `defaults.theme` из `site.json` (`system` → системная), дальше — `localStorage`.
- Кнопка в шапке сайдбара (`Sun`/`Moon`), `ThemeScript` через `useServerInsertedHTML` (без FOUC), синхронизация через `storage`/`themechange`.
- Токены `--danger`, `--success`, `--fav-gold`, `--toast-bg`, `--toast-text`, `--toast-border`, `--text-strong` вынесены в `_variables.scss`.
- Светлая тема мягкая: `--bg: #fbfbfa`, `--bg-soft: #f4f5f7`, `--text: #24292f`, `--text-strong: #1f2328`, `--border: #e2e5e9`.
- `blockquote` в контенте: `border-left: 3px solid var(--accent)`, `color: var(--text)`, `background: var(--bg-soft)` — заметно и в тёмной теме.

### Переходы между страницами

- Через `next-view-transitions` (View Transitions API).
- Анимируется только `.page-transition` (`view-transition-name: page-content`) — плавный слайд вверх + fade (`0.45s`, `cubic-bezier(0.22, 1, 0.36, 1)`).
- Сайдбар и мобильное меню зафиксированы (`view-transition-name` + `animation: none`) — не мигают и не «плывут»; шапка попадает в `root` (который не анимируется), поэтому активный пункт меняется сразу.
- `PageTransition` сбрасывает скролл наверх при смене `pathname`.
- `prefers-reduced-motion` отключает анимацию.

### UI

- 404, стилизация Markdown, кастомный скроллбар, `overflow-y: scroll` на `html`, `scrollbar-gutter: stable`.
- SVG-иконки `lucide-react`, выравнивание `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя скрывается при отсутствии скролла; на мобилке — только иконки-стрелки.
- `user-select: none` на UI-хроме; `user-select: text` на `.note__content` и полях ввода.
- В `_base.scss`: `img, video, audio { user-select: none; }`; `-webkit-tap-highlight-color: transparent`.
- Счётчик «эл.» у папок — только видимые (без `index.md`, `visible: false`, `locked`, `password`, `_`).
- Стили разбиты на партиалы в `src/styles/`; hover-эффекты обёрнуты в `@media (hover: hover) and (pointer: fine)`.
- Брейкпоинты (`$bp-mobile`, `$bp-pinned`, `$bp-wide`) вынесены в `_variables.scss`.
- На мобилке `.note__head` не переносится (`flex-wrap: nowrap`), заголовок `flex: 1; min-width: 0`, кнопка действий по центру.
- `ConfirmDialog` — кастомный confirm (портал, `lockScroll`, закрытие по фону/`✕`/Esc, анимация снизу вверх без `scale`).

### Производительность

- `memoize` (в `src/lib/cache.ts`): `getAllNotes`, `buildCollectionNav`, `buildImageIndex`, `buildAssetIndex` кэшируются в prod, в dev — без кэша.
- `generateStaticParams` исключает `locked`/`password`/`expires`.

### Git LFS

- `.gitattributes` отслеживает только `content/**/*` (изображения, видео, аудио, PDF).
- Новые медиафайлы в `content/` автоматически идут через LFS.
- Все, кто клонирует репозиторий, должны иметь установленный `git-lfs`.

### Деплой на Vercel и Git LFS

Медиа в `content/` отслеживаются через Git LFS. По умолчанию Vercel **не вытягивает LFS-объекты** — в деплой попадают текстовые указатели (LFS pointers) вместо картинок/видео, и `/api/assets/...` отдаёт битый файл (`version https://git-lfs.github.com/spec/v1`).

**Решение 1 — включить LFS в настройках Vercel (быстро):**

1. Project → **Settings → Git → Git Large File Storage** → включить.
2. **Передеплоить** проект (Deployments → ⋯ → Redeploy, или `vercel redeploy https://<домен>`) — настройка применяется только к новым деплоям.
3. Проверить: открыть `/api/assets/_assets/1.png` — должна отдаваться картинка, а не LFS-указатель.

**Решение 2 — отключить LFS для `content/` (надёжно):**

1. Убрать правило для `content/**/*` из `.gitattributes`.
2. Выполнить:
   ```bash
   git lfs untrack "content/**"
   git rm --cached -r content/
   git add content/
   git commit -m "fix: store content media as regular files (no LFS)"
   ```
3. Запушить и передеплоить.

Также проверить:

- регистр путей (Vercel на Linux чувствителен к регистру — `Image.jpg` ≠ `image.jpg`);
- `.vercelignore` не должен исключать `content/` и `public/`;
- если используется `next/image` для внешних URL — домены должны быть в `images.remotePatterns`.

## Что пока НЕ реализовано

- Граф связей.
- `layout` (типы раскладки book/slides/note).
- Прогресс чтения, TOC, фокус-режим, размер шрифта.
- `updated: git` (настоящее время из git вместо `mtime`).
- Закладки как сохранённая позиция/прогресс чтения (сейчас избранное — единая сущность).
- `features`-выключатели разделов (пока все возможности включены всегда).
- Восстановление позиции скролла при возврате «назад» (сейчас `PageTransition` сбрасывает скролл наверх).

## Запуск

- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости

dependencies: next, react, react-dom, gray-matter, unified, remark-parse, remark-gfm, remark-rehype, rehype-raw, rehype-highlight, rehype-slug, rehype-autolink-headings, rehype-stringify, unist-util-visit, lucide-react, lucide-static, next-view-transitions.
devDependencies: typescript, @types/node, @types/react, @types/react-dom, sass.

## Известные особенности

- `getTree` не мемоизирована (пересобирается при каждом вызове); `getAllNotes`, `buildCollectionNav`, `buildImageIndex`, `buildAssetIndex` — мемоизированы.
- `getBreadcrumbs` вызывает `findNode` на сегмент пути.
- `updated: true` использует `mtime` (при чистом клоне/докере одинаковое время).
- Клиентские компоненты не импортируют значения из `src/lib/tree.ts` (`fs`) — только `import type` / `filterVisibleTree`.
- `Sidebar` закреплён при `width ≥ PINNED_MIN` (1100); при загрузке открыт по умолчанию на широком экране (если `defaults.sidebarOpen`).
- `scrollLock`: блокирует `html`/`body` через `overflow: hidden` + `touch-action: none` на `body` (без `position: fixed`/`padding-right` — без скачков страницы).
- `NoteNavigation` — клиентский (`ResizeObserver`); `Link` из `next-view-transitions`.
- В `_header.scss` медиа-правило `641–1099px` синхронизировано с `PINNED_MIN`; wide-правило — с `WIDE_MIN` (1380).
- `searchNotes` использует `notes.ts` (`fs`) — серверный; `SearchInput`/`TagFilter` — клиентские.
- `callouts.ts` использует `lucide-static` (SVG-строки) — серверный.
- `backlinks.ts` использует `getAllNotes()` + `fs` — серверный.
- `CodeCopy` — клиентский, добавляет кнопки в `pre > code` после рендера.
- `NoteActions` — клиентский; bottom sheet через портал; «Скачать PDF» вызывает `window.print()`; свайп-закрытие с плавной анимацией.
- `PasswordGate` — клиентский; `sessionStorage` (`pw:<slug>`); контент грузит через `/api/note-content`; после разблокировки рендерит полную страницу; `NoteNavigation` получает `hasCollection={!!data.collection}`.
- `password` в `index.md` папки игнорируется (только файлы).
- `AppPreloader` — полноэкранный лоадер при каждой загрузке (тайминги из `site.json`).
- Избранное читается только на клиенте (localStorage), синхронизация через `favchange`/`storage`; SSR-рендер звёздочек/счётчиков — нейтральный (`mounted`-паттерн в `FavStar`, `FavButton`, `FavoritesLink`, `FavoritesSection`, `SidebarTree`, `FavoritesPage`).
- `/api/favorites` резолвит slug'и через `findNode` и пропускает `locked`/`visible: false`.
- `FavStar` — клиентский островок, чтобы `NodeList` оставался серверным.
- `src/lib/frontmatter.ts` — общие `parseAuthors`, `parseTags`, `parseUpdated`, `readFrontmatter` (используются `notes.ts`, `tree.ts`, `api/assets`).
- `src/lib/visibility.ts` — общие `isPublicNote`/`isPublicNode` (используются `collectionNav`, `tags`, `backlinks`, `search`).
- `src/lib/external.ts` — `proxifyGithubRelease` (оборачивает ссылки GitHub Releases в `/api/release-proxy/<base64url>`); используется в `markdown.ts` и `assets.ts`.
- `api/release-proxy/[token]/route.ts` — принимает base64url-токен с URL GitHub-релиза, следует за редиректом, поддерживает `Range`, выставляет MIME по расширению.
- `api/note-raw/route.ts` — отдаёт тело `.md` без frontmatter (для «Скопировать Markdown»); проверяет `locked`/`password`/`visible`.
- `src/scripts/` — `ThemeScript`/`WideScript` (клиентские инжекторы через `useServerInsertedHTML`), `lib/` остаётся без `"use client"`.
- `src/hooks/` — `useStorageValue` (общая подписка на localStorage + `storage`) и `useFavorites` (Set избранных).
- `src/components/` разбит на папки (`actions`, `controls`, `favorites`, `lists`, `navigation`, `note`, `sidebar`, `ui`) с `index.ts` в каждой.
- `SidebarTree` рендерит сохранённое состояние раскрытия и звёздочки только после `mounted` (избегает hydration mismatch); по умолчанию папки свёрнуты (`defaults.treeFoldersOpen`); `index.md` скрыты в дереве; длинные названия получают `sidebar-tree__link--long` (`0.86rem`) / `--very-long` (`0.78rem`) (уменьшенный шрифт) через `ResizeObserver`.
- `ThemeToggle`/`WideToggle` рендерят нейтральное состояние до `mounted` (избегают hydration mismatch).
- `src/styles/_favorites.scss` — отдельный партиал для избранного; `globals.scss` подключает его.
- `src/styles/_confirm.scss` — партиал для `ConfirmDialog`; `globals.scss` подключает его.
- `src/styles/_transition.scss` — View Transitions API: анимируется только `.page-transition` (`view-transition-name: page-content`), сайдбар/мобильное меню зафиксированы (`view-transition-name` + `animation: none`), `root` не анимируется; шапка в `root` — активный пункт меняется сразу.
- `site.json` в корне — единая точка настройки под новый проект (`src/config/site.ts` читает его через `../../site.json`).
- `html { scrollbar-gutter: stable; }` — нет дёрганья по ширине при появлении/исчезновении скролла.
- `ImageLightbox` на мобилке поддерживает перетаскивание одним пальцем и pinch-to-zoom; картинка изначально вписана в экран, зум — через `transform` от вписанного размера; появление/закрытие анимируется на обёртке `.lightbox__img-wrap` (`scale`/`opacity`), чтобы не конфликтовать с inline `transform` зума.
- `PageTransition` сбрасывает скролл наверх при смене `pathname` (восстановление позиции не реализовано).
- `SiteHeader`: `usePathname` — из `next/navigation`, `Link` — из `next-view-transitions`; активный индикатор — один плавно переезжающий элемент (`.site-header__indicator`); в мобильном баре — аналогичный `.mobile-nav__indicator`.
- Favicon — `public/icon.svg`, подключён через `metadata.icons` в `layout.tsx`.
- Длинные URL/слова переносятся (`overflow-wrap: anywhere` в `_note.scss` для `p`, `li`, `a`, `td`).
- `remarkQuoteSource`/`rehypeQuoteSource` работают для всех callouts и обычных цитат: источник через `--`/`—`/`–` → `footer.note__quote-source`.
- В `callouts.ts` после снятия маркера `[!type]` очищаются ведущие пустые узлы/`break` (`stripLeadingBlanks`), чтобы не было лишнего отступа в начале тела.
- `remarkCallouts` сохраняет параграф с `note__quote-source` при фильтрации (`isQuoteSource`), чтобы источник не терялся.