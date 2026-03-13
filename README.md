# Учет — простой CRM (мини) `nuryev.wasmer.app`

Коротко: маленький проект для хранения сделок и контактов в `data.json`.

Что есть
- `index.php` — фронтенд + подключение к `script.js`.
- `script.js` — логика интерфейса, CRUD через `api.php` и кнопка экспорта `data.json`.
- `api.php` — простой файловый REST-like API (читает/пишет `data.json`).
- `data.json` — файл данных.
- `style.css` — стили.

Как запустить локально
1. Убедитесь, что установлен XAMPP и Apache запущен, или используйте встроенный PHP-сервер.

Вариант A — встроенный PHP-сервер (быстро):
```powershell
cd 'C:\Users\blood\Desktop\pets\учётпросто(php)'
& 'C:\xampp\php\php.exe' -S localhost:8000 -t .
```
Откройте в браузере: `http://localhost:8000/index.php`

Вариант B — через XAMPP/Apache:
- Скопируйте папку проекта в `C:\xampp\htdocs\yourfolder` и откройте `http://localhost/yourfolder/index.php`.

Новая возможность — экспорт
- На странице есть кнопка "Сохранить в виде JSON" — скачивает текущий `data.json`.

Памятка безопасности
- Этот проект хранит данные в простом JSON-файле и не предназначен для продакшен-использования.
