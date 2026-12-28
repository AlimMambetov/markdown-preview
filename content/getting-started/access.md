---
title: Доступ к страницам
description: visible, locked, password, expires
tags: [start, access]
---

# Доступ

| Флаг | Что делает |
|---|---|
| `visible: false` | скрыт везде, но по URL доступен |
| `locked: true` | 404 везде, наследуется |
| `password: "..."` | форма ввода пароля (только файлы) |
| `expires: 2020-01-01` | 404 после даты |

Примеры: [[hidden/visible-false]], [[hidden/secret]] (пароль: `1234`), [[hidden/locked]] (404).