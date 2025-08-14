const data = {
    "Тема 1": ["Подтема 1.1", "Подтема 1.2", "Подтема 1.3"],
    "Тема 2": ["Подтема 2.1", "Подтема 2.2", "Подтема 2.3"]
};

let selectedTheme = null;
let selectedSubtheme = null;

const themesContainer = document.getElementById("themes");
const subthemesContainer = document.getElementById("subthemes");
const contentContainer = document.getElementById("content");

function renderThemes() {
    Object.keys(data).forEach(theme => {
        const div = document.createElement("div");
        div.classList.add("item");
        div.textContent = theme;
        div.onclick = () => selectTheme(theme);
        themesContainer.appendChild(div);
    });
}

function renderSubthemes(theme) {
    subthemesContainer.querySelectorAll(".item").forEach(e => e.remove());
    data[theme].forEach(subtheme => {
        const div = document.createElement("div");
        div.classList.add("item");
        div.textContent = subtheme;
        div.onclick = () => selectSubtheme(subtheme);
        subthemesContainer.appendChild(div);
    });
}

function selectTheme(theme) {
    selectedTheme = theme;
    selectedSubtheme = data[theme][0];
    updateSelection();
    renderSubthemes(theme);
    updateSelection();
    updateContent();
}

function selectSubtheme(subtheme) {
    selectedSubtheme = subtheme;
    updateSelection();
    updateContent();
}

function updateSelection() {
    document.querySelectorAll(".item").forEach(item => {
        item.classList.remove("selected");
        if (item.textContent === selectedTheme || item.textContent === selectedSubtheme) {
            item.classList.add("selected");
        }
    });
}

function updateContent() {
    contentContainer.textContent = `Некий текст, привязанный к ${selectedSubtheme}`;
}

// Инициализация
renderThemes();
selectTheme(Object.keys(data)[0]);
