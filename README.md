# Markdown Preview (Obsidian Site)

Next.js-сайт, который читает Markdown-заметки из vault Obsidian (`content/`) и отображает их как статический сайт с поддержкой вложенных папок, wiki-links, медиа (изображения, видео, аудио, PDF), тем, лайтбокса и системы доступа.

## Стек

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- SCSS (без Tailwind)
- unified / remark / rehype — парсинг Markdown → HTML
- gray-matter — frontmatter (YAML)

## Структура проекта

- `content/` — vault Obsidian, единственный источник контента
  - `_assets/` — вложения по умолчанию (скрыта из списков из-за `_`)
  - `folder/`
    - `deep/`
      - `index.md`
      - `note3.md`
      - медиа (`image-deep.png`, `video-deep.mp4`, `audio-deep.mp3`, PDF при наличии)
    - `note2.md`
    - медиа (`image-folder.png`, `video-folder.mp4`, `audio-folder.mp3`)
  - `test.md`, `links.md`, медиа и PDF в корне
- `src/app/`
  - `[...slug]/page.tsx` — catch-all: файлы и папки
  - `api/assets/[...path]/route.ts` — раздача локальных медиа и PDF из `content/`
  - `globals.scss` — все стили
  - `layout.tsx` — корневой layout + шапка + лайтбокс
  - `not-found.tsx` — 404
  - `page.tsx` — главная (корневое дерево)
- `src/components/`
  - `Breadcrumbs.tsx` — хлебные крошки
  - `ImageLightbox.tsx` — полноэкранный просмотр изображений с зумом
  - `NodeList.tsx` — список файлов/папок
  - `ThemeScript.tsx` — инлайн-скрипт темы (без FOUC)
  - `ThemeToggle.tsx` — кнопка смены темы
- `src/lib/`
  - `access.ts` — проверка `locked` / `code`
  - `assets.ts` — индекс медиа + remark-плагин `![[...]]`
  - `markdown.ts` — unified-пайплайн + препроцессинг внешних embed
  - `notes.ts` — чтение одной заметки / всех заметок
  - `theme.ts` — light/dark + localStorage
  - `tree.ts` — дерево папок/файлов + флаги доступа
  - `wikilinks.ts` — remark-плагин `[[wiki-links]]`
- `public/` — статика
- `next.config.ts`, `package.json`, `tsconfig.json`

## Возможности

### Контент и роутинг

- Чтение всех `.md` из `content/` (скрытые `.`-файлы и папки игнорируются).
- Главная `/` показывает корневые папки и файлы.
- `/folder` — содержимое папки: подпапки + файлы.
- Если в папке есть `index.md` — его содержимое рендерится как описание папки, `title` и `tags` из frontmatter используются для заголовка/тегов папки и хлебных крошек.
- `index.md` не показывается отдельным пунктом в списке содержимого папки.
- Если `index.md` нет — заголовок папки = имя папки.
- `/folder/note` — страница заметки.
- Вложенность любой глубины (`/folder/deep/note3`).
- `generateStaticParams` генерирует все файлы и папки на этапе сборки (SSG).
- Хлебные крошки на всех страницах (файл и папка).

### Markdown

Пайплайн: md → preprocessExternalEmbeds → remark-parse → remarkAssets → remark-gfm → remarkWikiLinks → remark-rehype → rehype-raw → rehype-slug → rehype-autolink-headings → rehype-stringify → html.

Поддерживается:

- GFM: таблицы, чекбоксы, зачёркивание, сноски, автоссылки
- Заголовки с `id` (rehype-slug) — совместимо с GitHub
- Якорные ссылки у заголовков (появляются при ховере, `.heading-anchor`)
- Frontmatter: `title`, `tags`, `date` (опционально), `visible`, `locked`, `code`
- Сырой HTML (через `rehype-raw`)

### Wiki-links

- `[[test]]` → `/test`
- `[[folder/note2]]` → `/folder/note2`
- `[[folder/note2|красивое имя]]` — алиас
- `[[test#Заголовок]]` — якорь на заголовок
- `[[test#Заголовок|алиас]]` — комбинация
- Существующие ссылки — синие, несуществующие — красные с `✎` (`.wikilink--missing`)
- `[[...]]` внутри `![[...]]` не конфликтует (negative lookbehind `(?<!!)` в regex)

### Медиа и вложения

Синтаксис `![[...]]` для изображений, видео, аудио и PDF:

- `![[image.png]]` — картинка
- `![[image.png|200]]` — ширина 200
- `![[image.png|200x100]]` — ширина × высота
- `![[video.mp4]]` — `<video controls>`
- `![[video.mp4|480]]` — ширина 480
- `![[audio.mp3]]` — `<audio controls>`
- `![[doc.pdf]]` — `<iframe class="pdf-embed">` (нативный просмотрщик браузера: страницы, зум, поиск)
- `![[https://...]]` — внешний URL (тип определяется по расширению; для Drive без расширения — iframe `/preview?embedded=true`)
- `![[https://drive.google.com/file/d/ID/view]]` — Google Drive:
  - без расширения в URL → `<iframe src="https://drive.google.com/file/d/ID/preview?embedded=true">` (универсальный плеер Drive)
  - с расширением → прямой поток через `lh3` (картинки), `drive.usercontent.google.com` (видео/аудио), `/preview` (PDF)
- `![[nonexistent.png]]` → текст *[вложение не найдено: ...]*

Поиск локальных файлов (по приоритету):

1. Явный путь с `/` — от корня `content/` (`folder/deep/image.png`)
2. Относительно текущей заметки: папка заметки → `_assets`/`_resources` в ней → вверх по предкам → корневые `_assets`/`_resources`
3. Глобальный индекс по имени файла (`image.png` найдётся в любой папке)

Локальные медиа раздаются через Route Handler `/api/assets/[...path]`:

- читает файл из `content/` напрямую (без копирования в `public/`)
- MIME для картинок, видео, аудио, PDF
- защита от path traversal
- проверка `locked` у папок-предков (404, если заблокировано)
- проброс `?code=` для защищённых страниц (добавляется к URL медиа на странице)

### Лайтбокс для изображений

- Клик по любой картинке в контенте открывает полноэкранный оверлей.
- Зум: колесо мыши, кнопки `−`/`+`, клавиши `-`/`+`.
- Перетаскивание: зажать ЛКМ и тащить.
- Закрытие: клик по фону, кнопка `✕`, `Esc`.
- Скролл страницы блокируется, пока открыт лайтбокс.
- Работает для локальных, внешних и Google Drive изображений.

### Система доступа

Флаги задаются во frontmatter `.md`-файла или `index.md` папки:

| Флаг | Где работает | Поведение |
|---|---|---|
| `visible: false` | файлы и папки | Скрыт в списках, но доступен по прямому URL |
| `locked: true` | файлы и папки | Полный запрет: 404 везде, наследуется на детей, не считается существующим в wiki-links, медиа из locked-папок не отдаются |
| `code: "..."` | только файлы | Без `?code=...` — 404. С совпавшим кодом — 200; код пробрасывается в URL медиа |
| `_`-префикс | файлы и папки | Скрыт в списках (как `visible: false`), но доступен по URL |

Правила:

- `locked` сильнее всего, наследуется на всё содержимое папки.
- `code` у папок игнорируется (только файлы).
- `visible` и `_` наследуются: если папка скрыта, её дети тоже не видны в списках снаружи, но при открытии папки по URL — видны (если не имеют своих флагов).
- Если у ребёнка явно `visible: false` или `_` — он скрыт даже внутри открытой папки.
- `isVisibleInList` — фильтр для главной (скрывает visible=false, locked, code, _).
- `isVisibleInChildren` — фильтр для содержимого папки (скрывает locked, ownVisible=false, _).
- `checkAccess(node, code)` вызывается до рендера в `[...slug]/page.tsx`.
- `buildExistingSet()` в `markdown.ts` исключает `locked` и `code`-файлы из wiki-links (они считаются несуществующими).

### Темы

- Светлая / тёмная тема (CSS-переменные в `:root[data-theme="light"|"dark"]`).
- При первом входе тема определяется по системной настройке и сохраняется в `localStorage`.
- Кнопка переключения в шапке (`ThemeToggle`) — циклит `light ↔ dark`.
- Инлайн-скрипт инициализации (`ThemeScript`) вставляется через `useServerInsertedHTML` — без FOUC и без предупреждения React 19 о `<script>` в компонентах.

### UI

- 404-страница (`not-found.tsx`) с кнопкой «Вернуться на главную».
- Стилизация Markdown: заголовки, таблицы, код, blockquote, списки, чекбоксы, медиа.
- Светлая/тёмная палитра через CSS-переменные.
- Хлебные крошки, список узлов, теги.

## Что пока НЕ реализовано

- Callouts: `> [!note]`, `> [!warning]` и т.д.
- Страницы тегов `/tags/[tag]`.
- Обратные ссылки (backlinks).
- Поиск.
- Граф связей.
- Подсветка кода (сейчас просто блок с фоном).
- `code`-доступ для SSG: при `next build` страницы с `code` требуют динамического рендера — нужно решить отдельно (force-dynamic / отдельный роут / ISR).
- Проверка `code` для локальных медиа в API-роуте (сейчас проверяется только `locked` у папок-предков; `code` пробрасывается в URL, но API-роут его не валидирует).

## Запуск

- `npm install` — установка зависимостей
- `npm run dev` — дев-сервер на http://localhost:3000
- `npm run build` — продакшн-сборка
- `npm run start` — запуск продакшн-сборки

## Зависимости

dependencies:

- next, react, react-dom
- gray-matter
- unified, remark-parse, remark-gfm, remark-rehype
- rehype-raw, rehype-slug, rehype-autolink-headings, rehype-stringify
- unist-util-visit

devDependencies:

- typescript, @types/node, @types/react, @types/react-dom
- sass

## Известные особенности / ограничения

- `findNode` и `getTree` пересобирают дерево при каждом вызове (без кэша). Для небольшого vault ок; при росте — мемоизировать.
- `getBreadcrumbs` вызывает `findNode` на каждый сегмент пути.
- `generateStaticParams` не исключает `locked`-узлы — они сгенерируются, но отдадут 404 при запросе.
- `code` в `generateStaticParams` не участвует — при билде страницы с кодом будут статическими без кода; в dev работает, для prod нужно доработать.
- Google Drive без расширения в URL всегда рендерится как `<iframe>` (универсально для видео/аудио/картинок/PDF). Для прямых `<video>`/`<audio>` с Drive нужен URL с расширением.