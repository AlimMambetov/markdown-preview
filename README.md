# Markdown Preview (Obsidian Site)

Next.js-сайт, который читает Markdown-заметки из vault Obsidian (`content/`) и отображает их как статический сайт: вложенные папки, wiki-links, медиа (изображения, видео, аудио, PDF), опции frontmatter, коллекции, теги, темы, сайдбар с деревом, широкий режим и систему доступа.

## Стек

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- SCSS (партиалы в `src/styles/`, точка входа — `src/app/globals.scss`)
- unified / remark / rehype — парсинг Markdown → HTML
- gray-matter — frontmatter (YAML)
- rehype-raw — пропуск сырого HTML (video/audio/iframe)
- lucide-react — SVG-иконки (вместо эмодзи)
- sass — компиляция SCSS

## Структура проекта

- `content/` — vault Obsidian, единственный источник контента
  - `_assets/` — вложения по умолчанию (скрыта из списков и дерева из-за `_`)
  - `folder/` — пример вложенной папки
    - `deep/` — папка 2-го уровня (`index.md`, `note3.md`, медиа)
    - `note2.md`, медиа
  - `book/` — пример папки для prev/next + collection (`first.md`, `second.md`, `last.md`)
  - `test.md`, `links.md`, медиа и PDF в корне
- `src/app/`
  - `[...slug]/page.tsx` — catch-all: файлы и папки
  - `api/assets/[...path]/route.ts` — раздача локальных медиа и PDF из `content/`
  - `collections/page.tsx` — список всех подборок
  - `collections/[name]/page.tsx` — страница подборки
  - `tags/page.tsx` — список тегов
  - `tags/[tag]/page.tsx` — заметки по тегу
  - `globals.scss` — точка входа стилей (@use партиалов)
  - `layout.tsx` — корневой layout: ThemeScript + WideScript + Sidebar + SiteHeader + PageTransition + ImageLightbox
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/components/`
  - `Breadcrumbs.tsx` — хлебные крошки
  - `ImageLightbox.tsx` — полноэкранный просмотр изображений с зумом
  - `NodeList.tsx` — список файлов/папок (обложка, счётчик элементов, бейджи order/collection, pinned-рамка, кликабельные теги)
  - `NoteNavigation.tsx` — кнопки prev/next (адаптивно: сверху скрывается, если нет скролла) + бейдж order
  - `PageTransition.tsx` — плавная смена страниц (fade)
  - `Sidebar.tsx` — выдвижной/закреплённый сайдбар (desktop/tablet/mobile)
  - `SidebarTree.tsx` — рекурсивное дерево папок/файлов с анимацией раскрытия
  - `SiteHeader.tsx` — верхняя шапка (desktop) + нижний мобильный бар
  - `ThemeScript.tsx` — инлайн-скрипт темы (без FOUC)
  - `ThemeToggle.tsx` — кнопка смены темы (в шапке сайдбара)
  - `WideToggle.tsx` — кнопка широкого режима (в шапке сайдбара)
  - `WideScript.tsx` — инлайн-скрипт wide-режима (без FOUC)
- `src/lib/`
  - `access.ts` — проверка `locked` / `password` / `expires`
  - `assets.ts` — индекс медиа + remark-плагин `![[...]]`
  - `collectionNav.ts` — авто-`prev`/`next` внутри коллекции по `order`
  - `cover.ts` — резолвер обложки (строка или массив [десктоп, мобилка])
  - `date.ts` — форматирование дат/времени (`YYYY.MM.DD`, `HH:mm`, `YYYY.MM.DD HH:mm`)
  - `markdown.ts` — unified-пайплайн + препроцессинг внешних embed
  - `nav.ts` — парсер `prev`/`next` (slug или `[[wiki-link|alias]]`)
  - `notes.ts` — чтение одной заметки / всех заметок (метаданные)
  - `scrollLock.ts` — блокировка скролла с компенсацией ширины скроллбара
  - `tags.ts` — список тегов и заметки по тегу
  - `theme.ts` — light/dark + localStorage
  - `tree.ts` — дерево папок/файлов + флаги доступа + `filterVisibleTree`
  - `wideMode.ts` — широкий режим + localStorage + событие
  - `wikilinks.ts` — remark-плагин `[[wiki-links]]`
- `src/styles/`
  - `_variables.scss` — CSS-переменные тем
  - `_base.scss` — сброс, база, `.container`, `.empty`, кастомный скроллбар
  - `_header.scss` — шапка, мобильный нижний бар
  - `_breadcrumbs.scss`
  - `_node-list.scss`
  - `_note.scss` — страница заметки + markdown-контент + обложка
  - `_wikilinks.scss`
  - `_not-found.scss`
  - `_lightbox.scss`
  - `_media.scss` — video/audio/pdf-embed
  - `_note-nav.scss` — prev/next + order
  - `_sidebar.scss` — сайдбар, дерево, кнопки темы и wide
  - `_tags.scss` — облако тегов и ссылки тегов
  - `_transition.scss` — анимация смены страниц
- `public/` — статика
- `next.config.ts`, `package.json`, `tsconfig.json`

## Возможности

### Контент и роутинг

- Чтение всех `.md` из `content/` (скрытые `.`-файлы/папки игнорируются).
- Главная `/` показывает корневые папки и файлы.
- `/folder` — содержимое папки: подпапки + файлы.
- Если в папке есть `index.md` — его содержимое рендерится как описание папки, `title`, `tags`, `description`, `order`, `pinned`, `color`, `cover`, `collection` из frontmatter используются для папки и хлебных крошек.
- `index.md` не показывается отдельным пунктом в списке содержимого папки.
- `/folder/note` — страница заметки.
- Вложенность любой глубины; `generateStaticParams` (SSG).
- Хлебные крошки на всех страницах (файл и папка).
- Плавная смена страниц: fade (`PageTransition`), с учётом `prefers-reduced-motion`.

### Markdown

Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkAssets → remark-gfm → remarkWikiLinks → remark-rehype → rehype-raw → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

Поддерживается GFM (таблицы, чекбоксы, зачёркивание, сноски, автоссылки), заголовки с `id` (rehype-slug), якорные ссылки у заголовков, сырой HTML (rehype-raw).

### Wiki-links

- `[[test]]`, `[[folder/note2]]`, алиасы `[[...|alias]]`, якоря `[[test#Заголовок]]`.
- Существующие — синие, несуществующие — красные с `✎` (`.wikilink--missing`).
- `locked` и `password`-файлы считаются несуществующими для wiki-links.
- `[[...]]` внутри `![[...]]` не конфликтует (negative lookbehind `(?<!!)`).

### Медиа и вложения

- `![[image.png]]`, `![[image.png|200]]`, `![[image.png|200x100]]`
- `![[video.mp4]]`, `![[video.mp4|480]]`, `![[audio.mp3]]`
- `![[doc.pdf]]` — `<iframe class="pdf-embed">` (нативный просмотрщик браузера)
- Внешние URL (`![[https://...]]`), Google Drive (без расширения → iframe `/preview?embedded=true`; с расширением → `lh3` / `drive.usercontent.google.com` / `/preview`)
- `![[nonexistent.png]]` → *[вложение не найдено: ...]*
- Поиск локальных файлов: явный путь → относительно текущей заметки (папка заметки, `_assets`/`_resources`, вверх по предкам) → глобальный индекс по имени
- Раздача через `/api/assets/[...path]` (без копирования в `public/`), MIME, path traversal protection, проверка `locked`/`password` у папок-предков, проброс `?password=`

### Лайтбокс для изображений

- Клик по картинке в контенте открывает полноэкранный оверлей.
- Зум: колесо, кнопки `−`/`+`, клавиши `-`/`+`; перетаскивание; закрытие: фон, `✕`, `Esc`; блокировка скролла с компенсацией ширины скроллбара (`scrollLock`).

### Сайдбар и навигация

- Дерево папок/файлов слева (как в Obsidian), раскрытие/сворачивание с анимацией (`grid-template-rows`).
- **Широкий экран (≥ 1100px)**: при загрузке сайдбар открыт по умолчанию; при открытии закреплён слева, контент сдвигается (`html[data-sidebar-pinned] .layout-shell { margin-left: 280px }`); при закрытии показывается кнопка `☰`.
- **Планшет (641–1099px)**: сайдбар выезжает поверх с оверлеем; закрытие: `✕`, Esc, клик по оверлею, клик по ссылке, свайп влево. В `_header.scss` есть медиа-правило для 641–1180px (`padding-left: 4rem; padding-top: 1.3rem`), выравнивающее шапку при незакреплённом сайдбаре.
- **Мобилка (≤ 640px)**: открытие из нижнего бара («Меню»), панель на весь экран, закрытие теми же способами.
- В шапке сайдбара: слева — кнопки темы и широкого режима, по центру «Дерево», справа `✕`.
- В дереве скрыты: `visible: false`, `locked`, `password`, `_`-папки/файлы (`filterVisibleTree` на сервере перед передачей в `Sidebar`).
- Верхняя шапка: «Главная», «Подборки», «Теги» (иконки lucide), `max-width: 1100px`.
- Нижний мобильный бар: «Меню», «Главная», «Подборки», «Теги».
- Кнопка темы — в шапке сайдбара (на всех ширинах).

### Опции frontmatter

| Поле | Где | Что делает |
|---|---|---|
| `title` | файл / `index.md` | Заголовок |
| `description` | файл / `index.md` | Описание под заголовком и в списках |
| `author` | файл | Автор(ы): строка, `Иван, Мария` или массив `[Иван, Мария]` |
| `tags` | файл | Массив тегов, бейджи; кликабельны → `/tags/[tag]` |
| `date` | файл | Дата `YYYY.MM.DD` |
| `time` | файл | Время `HH:mm` |
| `updated` | файл | `true` — дата+время `mtime` (`YYYY.MM.DD HH:mm`), `false`/нет — не выводится, строка — нормализуется |
| `order` | файл / `index.md` | Сортировка (меньше — выше), бейдж `№n` в списке и в шапке/футере заметки |
| `pinned` | файл / `index.md` | `true` — поднимает наверх списка (выше папок и файлов) |
| `color` | файл / `index.md` | Меняет `--accent` на карточке/странице |
| `cover` | файл / `index.md` | Обложка: строка (одна на всё) или массив из 2 строк `[десктоп, мобилка]`. В списках — миниатюра 84×48 (16:9); на странице — баннер 220px (160px на мобилке). Поддерживает локальные файлы, `[[...]]`, внешние URL, Google Drive |
| `visible` | файл / папка | `false` — скрыт в списках/дереве, но доступен по URL |
| `locked` | файл / папка | `true` — полный запрет (404 везде, наследуется, не существует в wiki-links, медиа не отдаются) |
| `password` | **только файл** | Без `?password=...` — 404; с совпавшим — 200; пробрасывается в URL медиа; у папок игнорируется |
| `expires` | файл | Дата, после которой 404 |
| `collection` | файл / `index.md` | Название подборки; бейдж, ссылка, страница `/collections/[name]`. Авто-`prev`/`next` внутри коллекции по `order` (ручные `prev`/`next` приоритетнее) |
| `prev` | файл | `slug` или `[[slug\|alias]]`; кнопка «‹ Предыдущая» |
| `next` | файл | `slug` или `[[slug\|alias]]`; кнопка «Следующая ›» |
| `publish` | файл | `false` — исключает из `getAllNotes()` |

Примечания: `wide` удалён из frontmatter (перенесён в кнопку + localStorage); `theme` удалён; `series` переименован в `collection`; `code` переименован в `password`; `prev`/`next` с `[[...]]` — в кавычках; даты нормализуются в `src/lib/date.ts`; `cover` — строка или список (flow `[...]` или block `- ...`).

### Широкий режим (wide)

- Кнопка в шапке сайдбара (рядом с темой), видна только на экранах ≥ 1100px.
- Состояние в `localStorage` (`wide-mode`), инлайн-скрипт `WideScript` применяет до рендера (без FOUC).
- При включении: `html[data-wide="true"] .container { max-width: 1100px }` (только при ширине ≥ 1100px), с плавным `transition: max-width 0.3s ease`.
- По умолчанию контейнер 820px; шапка всегда `max-width: 1100px`.

### Коллекции (подборки)

- Поле `collection: "Название"` у файла или `index.md` папки.
- `/collections` — список подборок с количеством заметок.
- `/collections/[name]` — заметки подборки по `order`, затем по имени.
- Бейдж в списках кликабельный; в шапке заметки — «Подборка: Название» со ссылкой.
- Авто-`prev`/`next` внутри коллекции по `order` (см. `collectionNav.ts`); `locked`/`password` исключены из цепочки; ручные `prev`/`next` перекрывают авто.

### Теги

- `/tags` — облако тегов с количеством заметок.
- `/tags/[tag]` — все заметки с этим тегом (без `locked`/`password`).
- Теги в шапке заметки и в списках — кликабельные ссылки.
- Пункт «Теги» в верхней шапке и нижнем баре.

### Система доступа

- `visible: false` — скрыт в списках/дереве, доступен по URL.
- `locked: true` — 404 везде, наследуется, сильнее всего.
- `password: "..."` — только файлы; `?password=...`; медиа получают `?password=`; API-роут проверяет пароль у папок-предков.
- `_`-префикс — скрыт в списках/дереве, доступен по URL.
- `expires` — 404 после даты.
- `isVisibleInList` / `isVisibleInChildren` / `filterVisibleTree`; `checkAccess` до рендера; `buildExistingSet()` исключает `locked`/`password` из wiki-links; `getAllTags`/`getNotesByTag`/`buildCollectionNav` исключают `locked`/`password`.

### Темы

- Светлая / тёмная (`:root[data-theme="light"|"dark"]`).
- При первом входе — по системной настройке, сохраняется в `localStorage`.
- Кнопка — в шапке сайдбара (круглая, иконки `Sun`/`Moon`, с анимацией и плавным переходом цветов).
- `ThemeScript` через `useServerInsertedHTML` — без FOUC и предупреждения React 19.
- Синхронизация инстансов через `storage` и `themechange`.

### UI

- 404-страница с кнопкой «Вернуться на главную».
- Стилизация Markdown: заголовки, таблицы, код, blockquote, списки, чекбоксы, медиа.
- Хлебные крошки, список узлов, теги, счётчик элементов у папок, бейджи `order`, `collection`, `pinned`-рамка, обложки.
- Кастомный скроллбар (`::-webkit-scrollbar`, `scrollbar-width/color`), `overflow-y: scroll` на `html` для стабильной ширины.
- Плавная смена страниц (fade) без перемонтирования.
- SVG-иконки `lucide-react` вместо эмодзи (именованные импорты для tree-shaking), выровнены через `inline-flex` + `gap`.
- `NoteNavigation` адаптивен: верхняя навигация скрывается, если скролла нет; на мобилке — только иконки-стрелки без текста, кнопки шире (`min-width: 2.6rem`).
- Стили разбиты на партиалы в `src/styles/`.

## Что пока НЕ реализовано

- Callouts: `> [!note]`, `> [!warning]` и т.д.
- Обратные ссылки (backlinks).
- Поиск.
- Граф связей.
- Подсветка кода (сейчас просто блок с фоном).
- `password`-доступ для SSG: при `next build` страницы с `password` требуют динамического рендера — нужно решить отдельно (force-dynamic / отдельный роут / ISR).
- Проверка `password` для локальных медиа в API-роуте — только для папок-предков (у медиа нет frontmatter).
- `layout` (отдельные типы раскладки: book/slides/note) — отложено.

## Запуск

- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run build`
- `npm run start`

## Зависимости

dependencies:

- next, react, react-dom
- gray-matter
- unified, remark-parse, remark-gfm, remark-rehype
- rehype-raw, rehype-slug, rehype-autolink-headings, rehype-stringify
- unist-util-visit
- lucide-react

devDependencies:

- typescript, @types/node, @types/react, @types/react-dom
- sass

## Известные особенности / ограничения

- `findNode` и `getTree` пересобирают дерево при каждом вызове (без кэша).
- `getBreadcrumbs` вызывает `findNode` на каждый сегмент пути.
- `generateStaticParams` не исключает `locked`/`password`/`expires`-узлы — они сгенерируются, но отдадут 404.
- `updated: true` использует `mtime` файла: при чистом клоне/распаковке/докер-сборке у всех файлов будет одинаковое время. Для стабильности — ручной `updated` или git-время.
- Google Drive без расширения в URL всегда рендерится как `<iframe>`.
- Клиентские компоненты не должны импортировать значения из `src/lib/tree.ts` (там `fs`) — только `import type` или серверную фильтрацию (`filterVisibleTree`).
- `Sidebar` открыт по умолчанию только на экранах ≥ 1100px; на планшете/мобилке — закрыт.
- При открытом выезжающем сайдбаре/лайтбоксе скролл блокируется с компенсацией ширины скроллбара (`scrollLock`).
- `NoteNavigation` — клиентский компонент (использует `ResizeObserver` для проверки наличия скролла).
- В `_header.scss` есть медиа-правило для 641–1180px, синхронизированное с `PINNED_MIN_WIDTH` (1100px) — при изменении порога обновить оба места.