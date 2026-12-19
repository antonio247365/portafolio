(function () {
    "use strict";

    /* ---------- Calculadora ---------- */
    var display = document.getElementById('calc-display');
    var exprEl = document.getElementById('calc-expr');
    var current = '0', previous = null, operator = null, waiting = false;

    function fmt(n) {
        if (!isFinite(n)) return 'Error';
        var r = Math.round(n * 1e10) / 1e10;
        return String(r);
    }
    function compute(a, b, op) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return b === 0 ? NaN : a / b;
            case '%': return a % b;
        }
        return b;
    }
    function render(expr) {
        display.textContent = current;
        exprEl.textContent = expr || '\u00a0';
    }
    function inputNum(d) {
        if (waiting) { current = (d === '.') ? '0.' : d; waiting = false; }
        else if (d === '.') { if (current.indexOf('.') === -1) current += '.'; }
        else { current = (current === '0') ? d : current + d; }
        if (current.replace(/[-.]/g, '').length > 12) current = current.slice(0, 13);
        render(previous !== null && operator ? fmt(previous) + ' ' + sym(operator) : '');
    }
    function sym(op) { return { '/': '÷', '*': '×', '-': '−', '+': '+', '%': '%' }[op] || op; }
    function inputOp(op) {
        var val = parseFloat(current);
        if (operator && !waiting && previous !== null) {
            var res = compute(previous, val, operator);
            current = fmt(res); previous = isFinite(res) ? res : null;
            if (!isFinite(res)) { operator = null; waiting = true; render(''); return; }
        } else if (previous === null) {
            previous = val;
        }
        operator = op; waiting = true;
        render(fmt(previous) + ' ' + sym(op));
    }
    function equals() {
        if (operator === null || previous === null) return;
        var res = compute(previous, parseFloat(current), operator);
        var expr = fmt(previous) + ' ' + sym(operator) + ' ' + current + ' =';
        current = fmt(res); previous = null; operator = null; waiting = true;
        render(expr);
    }
    function clearAll() { current = '0'; previous = null; operator = null; waiting = false; render(''); }
    function del() {
        if (waiting) return;
        current = current.length > 1 ? current.slice(0, -1) : '0';
        render(previous !== null && operator ? fmt(previous) + ' ' + sym(operator) : '');
    }
    document.getElementById('calc-grid').addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.num !== undefined) inputNum(b.dataset.num);
        else if (b.dataset.op) inputOp(b.dataset.op);
        else if (b.dataset.act === 'clear') clearAll();
        else if (b.dataset.act === 'del') del();
        else if (b.dataset.act === 'eq') equals();
    });

    /* ---------- Lista de tareas ---------- */
    var form = document.getElementById('todo-form');
    var input = document.getElementById('todo-input');
    var list = document.getElementById('todo-list');
    var emptyMsg = document.getElementById('todo-empty');
    var countEl = document.getElementById('todo-count');
    var tasks = [
        { text: 'Estudiar un tema nuevo de CSS', done: true },
        { text: 'Armar un ejercicio de práctica', done: false }
    ];
    function renderTasks() {
        list.innerHTML = '';
        tasks.forEach(function (t, idx) {
            var li = document.createElement('li');
            if (t.done) li.className = 'done';
            var span = document.createElement('span');
            span.textContent = t.text;
            var btnDone = document.createElement('button');
            btnDone.type = 'button'; btnDone.className = 'mini';
            btnDone.textContent = t.done ? '↩' : '✓';
            btnDone.setAttribute('aria-label', t.done ? 'Marcar como pendiente' : 'Marcar como hecha');
            btnDone.addEventListener('click', function () { tasks[idx].done = !tasks[idx].done; renderTasks(); });
            var btnDel = document.createElement('button');
            btnDel.type = 'button'; btnDel.className = 'mini';
            btnDel.textContent = '✕';
            btnDel.setAttribute('aria-label', 'Eliminar tarea');
            btnDel.addEventListener('click', function () { tasks.splice(idx, 1); renderTasks(); });
            li.appendChild(span); li.appendChild(btnDone); li.appendChild(btnDel);
            list.appendChild(li);
        });
        emptyMsg.style.display = tasks.length ? 'none' : 'block';
        var done = tasks.filter(function (t) { return t.done; }).length;
        countEl.textContent = tasks.length ? (done + ' de ' + tasks.length + ' tareas hechas') : '';
    }
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var text = input.value.trim();
        if (!text) return;
        tasks.push({ text: text, done: false });
        input.value = '';
        renderTasks();
        input.focus();
    });
    renderTasks();

    /* ---------- Vista responsiva ---------- */
    var shell = document.getElementById('preview-shell');
    var btnD = document.getElementById('pv-desktop');
    var btnM = document.getElementById('pv-mobile');
    function setPreview(mobile) {
        shell.classList.toggle('mobile', mobile);
        btnD.setAttribute('aria-pressed', String(!mobile));
        btnM.setAttribute('aria-pressed', String(mobile));
        var row = shell.querySelector('.pv-row');
        row.style.flexDirection = mobile ? 'column' : 'row';
    }
    btnD.addEventListener('click', function () { setPreview(false); });
    btnM.addEventListener('click', function () { setPreview(true); });

    /* ---------- Generador de mensaje ---------- */
    var fEmpresa = document.getElementById('f-empresa');
    var fPuesto = document.getElementById('f-puesto');
    var pitch = document.getElementById('pitch-text');
    var copyOk = document.getElementById('copy-ok');

    function buildPitch() {
        var empresa = fEmpresa.value.trim();
        var puesto = fPuesto.value.trim() || 'Desarrollador Frontend Jr.';
        var saludo = empresa ? ('Hola, equipo de ' + empresa + ':') : 'Hola:';
        pitch.value =
            saludo + '\n\n' +
            'Soy Antonio, desarrollador frontend, y me interesa postularme al puesto de ' + puesto + ' en modalidad remota.\n\n' +
            'Construyo páginas web y tiendas en línea con HTML, CSS y JavaScript. Mi portafolio tiene proyectos publicados y en vivo: Joyería Artic (tienda con carrito y pedido por WhatsApp), Café Bruma (página responsiva para una cafetería), una app del clima con notas y pronóstico de 7 días, y un visor 3D, además de demos interactivas que puedes probar.\n\n' +
            'Busco una oportunidad remota haciendo páginas web y tiendas en línea, y aportar desde el primer día con proyectos ya publicados y funcionando. Quedo atento a tus comentarios y con gusto comparto mi portafolio.\n\n' +
            'Gracias por tu tiempo.\nAntonio';
    }
    fEmpresa.addEventListener('input', buildPitch);
    fPuesto.addEventListener('input', buildPitch);
    buildPitch();

    document.getElementById('btn-copy').addEventListener('click', function () {
        pitch.removeAttribute('readonly');
        pitch.select();
        pitch.setAttribute('readonly', '');
        function ok() { copyOk.textContent = '✓ Mensaje copiado. ¡A enviarlo!'; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pitch.value).then(ok, function () {
                document.execCommand('copy'); ok();
            });
        } else {
            document.execCommand('copy'); ok();
        }
        setTimeout(function () { copyOk.textContent = ''; }, 4000);
    });
})();
