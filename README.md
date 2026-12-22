<div align="center">

# CYBERSTART

### Твоя стартовая страница в стиле киберпанк: поиск, папки, погода, курсы валют и музыка в одном окне

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0b0d14)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![GitHub](https://img.shields.io/badge/EnkiStack%2FCyberOs-7C4DFF?logo=github&logoColor=white)](https://github.com/EnkiStack/CyberOs)

</div>

---

<div align="center">

![CyberStart — главный экран](docs/preview.png)

</div>

---

## Что внутри

| Возможность | Описание |
| --- | --- |
| **Умный поиск** | Веб (Google / DuckDuckGo / Yandex), YouTube, **VK Видео** для фильмов, аниме и сериалов, Яндекс Картинки и ChatGPT. Отправка по `Enter` или кнопкой, иконки открывают сервисы напрямую |
| **Папки и ссылки** | Дерево папок, создание и удаление элементов, быстрый переход, экспорт и импорт настроек в JSON |
| **Погода** | Город по выбору через Open-Meteo: температура, ощущается, минимум/максимум, влажность и ветер, SVG-иконка под условия, кэш и автообновление |
| **Курс валют** | USD → EUR / RUB / UAH / KZT через open.er-api.com, дата обновления и офлайн-кэш последних значений |
| **Музыкальный плеер** | Встроенные треки + загрузка собственных аудиофайлов, переключение, play/pause, состояние сохраняется в браузере |
| **Обои и персонализация** | 4 цветовых пресета, загрузка собственного фото, яркость, размер шрифта, имя пользователя, кнопка «Сделать главной страницей» |
| **Адаптивный интерфейс** | Гибкая сетка под любой экран; на планшетах и телефонах панели складываются в одну колонку с закреплённой навигацией |

## Быстрый старт

```bash
git clone https://github.com/EnkiStack/CyberOs.git
cd CyberOs/frontend
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно `http://localhost:5173`).

### Скрипты

| Команда | Действие |
| --- | --- |
| `npm run dev` | Запуск dev-сервера с горячей перезагрузкой |
| `npm run build` | Сборка production-версии в `frontend/dist` |
| `npm run preview` | Предпросмотр собранной версии |
| `npx tsc --noEmit` | Проверка типов |
| `npm run test` | Запуск тестов (Vitest) |

> Готовый статический сайт для GitHub Pages лежит в папке `docs`.

## Структура проекта

```text
CyberStart/
├── docs/                     # Статика для GitHub Pages и превью
├── frontend/
│   ├── public/               # Обои, шрифты, звуки, иконки
│   └── src/
│       ├── components/
│       │   ├── Search.tsx    # Все строки поиска и SVG-иконки
│       │   ├── Widgets.tsx   # Погода и курс валют
│       │   ├── Music.tsx     # Аудиоплеер
│       │   ├── Folders.tsx   # Дерево папок и ссылок
│       │   ├── Clock.tsx     # Часы
│       │   ├── Footer.tsx    # Ссылки на профили
│       │   ├── Notification.tsx
│       │   └── BootScreen.tsx
│       ├── App.tsx           # Состояние, настройки, импорт/экспорт
│       ├── App.css           # Стили и адаптивная сетка
│       └── index.css         # Базовые стили
└── README.md
```

## Стек

React 19 · TypeScript · Vite · CSS · Open-Meteo API · ExchangeRate-API

Данные погоды и курсов валют загружаются без API-ключей; выбранный город, курсы и настройки кэшируются в `localStorage`.

---

<div align="center">

Сделано [EnkiStack](https://github.com/EnkiStack) · **[Открыть репозиторий](https://github.com/EnkiStack/CyberOs)**

</div>
