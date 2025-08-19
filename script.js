// Frontend CRUD interacting with api.php
let state = { entity: 'deals', list: [], current: null, contactsMap: {} };

const menuItems = document.querySelectorAll('.menu-item');
const listEl = document.getElementById('list-items');
const detailEl = document.getElementById('detail-content');
const createBtn = document.getElementById('create-btn');
const exportBtn = document.getElementById('export-btn');

function setEntity(e) {
    state.entity = e;
    menuItems.forEach(m => m.classList.toggle('selected', m.dataset.entity === e));
    loadList();
    clearDetail();
}

menuItems.forEach(m => m.addEventListener('click', () => setEntity(m.dataset.entity)));

createBtn.addEventListener('click', () => openEditor({}));

function api(action, params) {
    const url = `api.php?action=${encodeURIComponent(action)}${params ? '&' + new URLSearchParams(params).toString() : ''}`;
    return fetch(url).then(r => r.json());
}

function apiPost(obj) {
    return fetch('api.php?action=save', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(obj)}).then(r=>r.json());
}

function loadList() {
    api('list', {entity: state.entity}).then(list => {
        state.list = list;
        renderList();
        // build contacts map for easy lookup
        if (state.entity === 'deals') fetchContactsMap();
    });
}

function fetchContactsMap() {
    api('list', {entity: 'contacts'}).then(list => {
        state.contactsMap = {};
        list.forEach(c => state.contactsMap[c.id] = c);
        renderList();
    });
}

function renderList() {
    listEl.innerHTML = '';
    state.list.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item list-item';
        row.innerHTML = `<div class="left">${item.name || (item.first+' '+(item.last||'')) || 'Без имени'}</div><div class="right">id: ${item.id}</div>`;
        row.addEventListener('click', () => loadDetail(item.id));
        listEl.appendChild(row);
    });
}

function loadDetail(id) {
    api('get', {entity: state.entity, id}).then(item => {
        state.current = item;
        renderDetail();
    });
}

function clearDetail() { detailEl.innerHTML = '<em>Выберите элемент списка или создайте новый</em>'; state.current = null; }

function renderDetail() {
    if (!state.current) { clearDetail(); return; }
    const it = state.current;
    const form = document.createElement('div');
    form.className = 'detail-card';
    const fields = [];
    if (state.entity === 'deals') {
        fields.push(['Наименование','name', it.name || '']);
        fields.push(['Сумма','amount', it.amount || '']);
        // contacts: multiple
        const contactsHtml = (it.contacts||[]).map(id => {
            const c = state.contactsMap[id];
            return `<div class="link">${c ? (c.first+' '+(c.last||'')) : 'id:'+id} <button data-id="${id}" class="unlink">×</button></div>`;
        }).join('');
        fields.push(['Контакты','contacts', contactsHtml]);
    } else {
        fields.push(['Имя','first', it.first || '']);
        fields.push(['Фамилия','last', it.last || '']);
        const dealsHtml = (it.deals||[]).map(id => `<div class="link">id:${id} <button data-id="${id}" class="unlink">×</button></div>`).join('');
        fields.push(['Сделки','deals', dealsHtml]);
    }

    form.innerHTML = `
        <div class="row"><strong>id ${it.id || '(new)'}</strong></div>
        <div class="fields"></div>
        <div class="actions">
            <button id="save-btn">Сохранить</button>
            <button id="edit-btn">Редактировать</button>
            <button id="del-btn">Удалить</button>
        </div>
    `;

    const fieldsContainer = form.querySelector('.fields');
    fields.forEach(([label, key, value]) => {
        const row = document.createElement('div');
        row.className = 'field-row';
        row.innerHTML = `<div class="label">${label}</div><div class="value" data-key="${key}">${value}</div>`;
        fieldsContainer.appendChild(row);
    });

    // add link for selecting related entities
    const lastRow = document.createElement('div');
    lastRow.style.marginTop = '10px';
    lastRow.innerHTML = `<button id="choose-related">Выбрать ${state.entity==='deals' ? 'контакты' : 'сделки'}</button>`;
    fieldsContainer.appendChild(lastRow);

    detailEl.innerHTML = '';
    detailEl.appendChild(form);

    form.querySelector('#edit-btn').addEventListener('click', () => openEditor(it));
    form.querySelector('#save-btn').addEventListener('click', () => saveFromView());
    form.querySelector('#del-btn').addEventListener('click', () => deleteItem(it.id));
    form.querySelector('#choose-related').addEventListener('click', () => openChooser(it));

    // unlink buttons
    form.querySelectorAll('.unlink').forEach(btn => btn.addEventListener('click', (e)=>{
        const id = parseInt(btn.dataset.id);
        if (state.entity === 'deals') {
            it.contacts = (it.contacts||[]).filter(x=>x!==id);
        } else {
            it.deals = (it.deals||[]).filter(x=>x!==id);
        }
        renderDetail();
    }));
}

function openChooser(it) {
    // open simple chooser modal — reuse list area
    const chooser = document.createElement('div');
    chooser.className = 'chooser';
    const target = state.entity === 'deals' ? 'contacts' : 'deals';
    api('list', {entity: target}).then(list => {
        chooser.innerHTML = `<h3>Выберите ${target}</h3><div class="chooser-list"></div><div style="margin-top:10px"><button id="apply-chooser">Применить</button><button id="close-chooser">Закрыть</button></div>`;
        const listc = chooser.querySelector('.chooser-list');
        list.forEach(x => {
            const row = document.createElement('div');
            row.className='item';
            row.innerHTML = `<label><input type="checkbox" value="${x.id}" ${((state.entity==='deals'?(it.contacts||[]):(it.deals||[]))).includes(x.id)?'checked':''}/> ${x.name||x.first+' '+(x.last||'')}</label>`;
            listc.appendChild(row);
        });
        document.body.appendChild(chooser);
        chooser.querySelector('#close-chooser').addEventListener('click', ()=>chooser.remove());
        chooser.querySelector('#apply-chooser').addEventListener('click', ()=>{
            const ids = Array.from(chooser.querySelectorAll('input[type=checkbox]:checked')).map(i=>parseInt(i.value));
            if (state.entity === 'deals') it.contacts = ids; else it.deals = ids;
            chooser.remove();
            renderDetail();
        });
    });
}

function openEditor(item) {
    const editor = document.createElement('div');
    editor.className = 'editor';
    const isDeal = state.entity === 'deals';
    editor.innerHTML = `
        <h3>Редактор</h3>
        <div class="form-row"><label>${isDeal? 'Наименование*':'Имя*'}</label><input name="name" value="${isDeal? (item.name||'') : (item.first||'')}"/></div>
        <div class="form-row"><label>${isDeal? 'Сумма':'Фамилия'}</label><input name="second" value="${isDeal? (item.amount||'') : (item.last||'')}"/></div>
        <div style="margin-top:8px"><button id="save-edit">Сохранить</button> <button id="cancel-edit">Отмена</button></div>
    `;
    document.body.appendChild(editor);
    editor.querySelector('#cancel-edit').addEventListener('click', ()=>editor.remove());
    editor.querySelector('#save-edit').addEventListener('click', ()=>{
        const name = editor.querySelector('input[name=name]').value.trim();
        const second = editor.querySelector('input[name=second]').value.trim();
        const payload = { entity: state.entity, item: {} };
        if (item.id) payload.item.id = item.id;
        if (isDeal) { payload.item.name = name; payload.item.amount = second? parseFloat(second):0; payload.item.contacts = item.contacts || []; }
        else { payload.item.first = name; payload.item.last = second; payload.item.deals = item.deals || []; }
        apiPost(payload).then(r=>{ if (r.error) alert(r.error); else { editor.remove(); loadList(); loadDetail(r.item.id); } });
    });
}

function saveFromView() {
    const it = state.current;
    const payload = { entity: state.entity, item: it };
    apiPost(payload).then(r=>{ if (r.error) alert(r.error); else { loadList(); loadDetail(r.item.id); } });
}

function deleteItem(id) {
    if (!confirm('Удалить?')) return;
    api('delete', {entity: state.entity, id}).then(r=>{ if (r.ok) { loadList(); clearDetail(); } else alert(r.error||'err'); });
}

// init
setEntity('deals');

// export data.json as file
if (exportBtn) exportBtn.addEventListener('click', exportData);

function exportData() {
    fetch('data.json').then(r => {
        if (!r.ok) throw new Error('Не удалось загрузить data.json');
        return r.blob();
    }).then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.json';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }).catch(err => alert(err.message || err));
}
