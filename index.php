<?php
// Простая точка входа — статическая страница, фронтенд общается с api.php
?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <title>Учёт — Сделки и Контакты</title>
    <link rel="stylesheet" href="style.css">
    <meta name="viewport" content="width=device-width,initial-scale=1">
</head>
<body>

<div class="container">
    <div class="column" id="menu">
        <h2>Меню</h2>
        <div class="item menu-item selected" data-entity="deals">Сделки</div>
        <div class="item menu-item" data-entity="contacts">Контакты</div>
    </div>
    <div class="column" id="list">
        <h2>Список</h2>
        <div id="list-items"></div>
        <div style="margin-top:12px">
            <button id="create-btn">Создать</button>
                <button id="export-btn" title="Сохранить текущее data.json">Сохранить в виде JSON</button>
        </div>
    </div>
    <div class="column" id="detail">
        <h2>Содержимое</h2>
        <div id="detail-content"></div>
    </div>
</div>

<script src="script.js"></script>
</body>
</html>
