---
title: Опции frontmatter
description: "Все поля, которые можно задать в начале .md"
tags: [start, frontmatter]
---

Frontmatter — блок YAML в начале файла между `---`. Пример:

    ---
    title: Вторая глава
    description: Краткое описание
    author: [Иван Петров, Мария Иванова]
    tags: [book, chapter]
    date: 2026-12-19
    time: 14:30
    updated: true
    order: 2
    collection: "Книга"
    prev: "[[book/first]]"
    next: "[[book/last|Последняя глава]]"
    cover: ["image-as.jpg", "image-mobile-as.jpg"]
    backlinks: true
    color: "#0969da"
    ---

## Основные поля

- `title` — заголовок
- `description` — описание
- `author` — автор(ы)
- `tags` — теги
- `date` / `time` / `updated` — даты
- `order` / `pinned` — сортировка
- `color` — акцентный цвет
- `cover` — обложка
- `collection` — подборка
- `prev` / `next` — навигация
- `backlinks` — показать обратные ссылки
- `visible` / `locked` / `password` / `expires` — доступ

> Полный справочник — в `OPTIONS.md` в корне проекта.

См. также: [[getting-started/access|Доступ к страницам]].