---
title: Навигация prev/next
description: "Кнопки Предыдущая/Следующая и order"
order: 2
tags: [navigation, prev-next]
collection: "Навигация"
---

Кнопки «‹ Предыдущая» / «Следующая ›» появляются в шапке и футере заметки, если заданы `prev` / `next` или заметка входит в `collection` с `order`.

- `prev` / `next` — slug или `[[slug|alias]]`
- `order` — сортировка (меньше — выше), бейдж `№n`
- Авто-цепочка внутри `collection` по `order` (ручные `prev`/`next` приоритетнее)

Пример: см. папку [[book/index|Книга]].