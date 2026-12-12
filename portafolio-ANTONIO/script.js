(function () {
    "use strict";

    /* ============================================================
       CALCULADORA
       Nota: evaluación secuencial (izq→der), sin precedencia.
       ============================================================ */
    var display = document.getElementById('calc-display');
    var exprEl = document.getElementById('calc-expr');
    var calcGrid = document.getElementById('calc-grid');

    if (display && exprEl && calcGrid) {
        var current = '0', previous = null, operator = null, waiting = false;
        var hasError = false;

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
        function sym(op) {
            return { '/': '÷', '*': '×', '-': '−', '+': '+', '%': '%' }[op] || op;
        }
        function render(expr) {
            display.textContent = current;
            exprEl.textContent = expr || '\u00a0';
        }
        function inputNum(d) {
            if (hasError) { clearAll(); }
            if (waiting) { current = (d === '.') ? '0.' : d; waiting = false; }
            else if (d === '.') { if (current.indexOf('.') === -1) current += '.'; }
            else { current = (current === '0') ? d : current + d; }
            var clean = current.replace(/[-.]/g, '');
            if (clean.length > 12) { current = current.slice(0, -1); }
            render(previous !== null && operator ? fmt(previous) + ' ' + sym(operator) : '');
        }
        function inputOp(op) {
            if (hasError) return;
            var val = parseFloat(current);
            if (operator && !waiting && previous !== null) {
                var res = compute(previous, val, operator);
                if (!isFinite(res)) {
                    current = 'Error'; hasError = true;
                    previous = null; operator = null; waiting = true;
                    render('');
                    return;
                }
                current = fmt(res); previous = res;
            } else if (previous === null) {
                previous = val;
            }
            operator = op; waiting = true;
            render(fmt(previous) + ' ' + sym(op));
        }
        function equals() {
            if (hasError || operator === null || previous === null) return;
            var res = compute(previous, parseFloat(current), operator);
            var expr = fmt(previous) + ' ' + sym(operator) + ' ' + current + ' =';
            if (!isFinite(res)) {
                current = 'Error'; hasError = true;
                previous = null; operator = null; waiting = true;
                render(expr);
                return;
            }
            current = fmt(res); previous = null; operator = null; waiting = true;
            render(expr);
        }
        function clearAll() {
            current = '0'; previous = null; operator = null;
            waiting = false; hasError = false;
            render('');
        }
        function del() {
            if (waiting || hasError) return;
            current = current.length > 1 ? current.slice(0, -1) : '0';
            render(previous !== null && operator ? fmt(previous) + ' ' + sym(operator) : '');
        }

        calcGrid.addEventListener('click', function (e) {
            var b = e.target.closest('button'); if (!b) return;
            if (b.dataset.num !== undefined) inputNum(b.dataset.num);
            else if (b.dataset.op) inputOp(b.dataset.op);
            else if (b.dataset.act === 'clear') clearAll();
            else if (b.dataset.act === 'del') del();
            else if (b.dataset.act === 'eq') equals();
        });
    }

    /* ============================================================
       LISTA DE TAREAS
       ============================================================ */
    var form = document.getElementById('todo-form');
    var input = document.getElementById('todo-input');
    var list = document.getElementById('todo-list');
    var emptyMsg = document.getElementById('todo-empty');
    var countEl = document.getElementById('todo-count');

    if (form && input && list && emptyMsg && countEl) {
        var nextId = 3;
        var tasks = [
            { id: 1, text: 'Estudiar un tema nuevo de CSS', done: true },
            { id: 2, text: 'Armar un ejercicio de práctica', done: false }
        ];

        function renderTasks() {
            list.innerHTML = '';
            tasks.forEach(function (t) {
                var li = document.createElement('li');
                if (t.done) li.className = 'done';

                var span = document.createElement('span');
                span.textContent = t.text;

                var btnDone = document.createElement('button');
                btnDone.type = 'button';
                btnDone.className = 'mini';
                btnDone.textContent = t.done ? '↩' : '✓';
                btnDone.setAttribute('aria-label', t.done ? 'Marcar como pendiente' : 'Marcar como hecha');
                btnDone.addEventListener('click', function () {
                    t.done = !t.done;
                    renderTasks();
                });

                var btnDel = document.createElement('button');
                btnDel.type = 'button';
                btnDel.className = 'mini';
                btnDel.textContent = '✕';
                btnDel.setAttribute('aria-label', 'Eliminar tarea');
                btnDel.addEventListener('click', function () {
                    tasks = tasks.filter(function (x) { return x.id !== t.id; });
                    renderTasks();
                });

                li.appendChild(span);
                li.appendChild(btnDone);
                li.appendChild(btnDel);
                list.appendChild(li);
            });

            emptyMsg.style.display = tasks.length ? 'none' : 'block';
            var done = tasks.filter(function (t) { return t.done; }).length;
            countEl.textContent = tasks.length
                ? (done + ' de ' + tasks.length + ' tareas hechas')
                : '';
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = input.value.trim();
            if (!text) return;
            tasks.push({ id: nextId++, text: text, done: false });
            input.value = '';
            renderTasks();
            input.focus();
        });

        renderTasks();
    }

    /* ============================================================
       VISTA RESPONSIVA
       ============================================================ */
    var shell = document.getElementById('preview-shell');
    var btnD = document.getElementById('pv-desktop');
    var btnM = document.getElementById('pv-mobile');

    if (shell && btnD && btnM) {
        var row = shell.querySelector('.pv-row');

        function setPreview(mobile) {
            shell.classList.toggle('mobile', mobile);
            btnD.setAttribute('aria-pressed', String(!mobile));
            btnM.setAttribute('aria-pressed', String(mobile));
            if (row) row.classList.toggle('column', mobile);
        }

        btnD.addEventListener('click', function () { setPreview(false); });
        btnM.addEventListener('click', function () { setPreview(true); });
    }

    /* ============================================================
       GENERADOR DE MENSAJE
       ============================================================ */
    var fEmpresa = document.getElementById('f-empresa');
    var fPuesto = document.getElementById('f-puesto');
    var pitch = document.getElementById('pitch-text');
    var copyOk = document.getElementById('copy-ok');
    var btnCopy = document.getElementById('btn-copy');

    if (fEmpresa && fPuesto && pitch && copyOk && btnCopy) {
        function buildPitch() {
            var empresa = fEmpresa.value.trim();
            var puesto = fPuesto.value.trim() || 'Desarrollador Frontend Jr.';
            var saludo = empresa ? ('Hola, equipo de ' + empresa + ':') : 'Hola:';
            pitch.value =
                saludo + '\n\n' +
                'Soy Antonio, desarrollador frontend en formación, y me interesa postularme al puesto de ' +
                puesto + ' en modalidad remota.\n\n' +
                'Estoy estudiando HTML, CSS y JavaScript, y armé un portafolio con 5 proyectos: ' +
                'Joyería Flama (tienda con carrito y pedido por WhatsApp), Café Bruma (landing responsiva ' +
                'para una cafetería) y una app del clima con notas guardadas y pronóstico de 7 días, ' +
                'además de demos interactivas que puedes probar en vivo.\n\n' +
                'Busco mi primera oportunidad para seguir aprendiendo dentro de un equipo y aportar desde ' +
                'el primer día. Quedo atento a tus comentarios y con gusto comparto mi portafolio.\n\n' +
                'Gracias por tu tiempo.\nAntonio';
        }

        fEmpresa.addEventListener('input', buildPitch);
        fPuesto.addEventListener('input', buildPitch);
        buildPitch();

        btnCopy.addEventListener('click', function () {
            pitch.removeAttribute('readonly');
            pitch.select();
            pitch.setAttribute('readonly', '');

            function ok() {
                copyOk.textContent = '✓ Mensaje copiado. ¡A enviarlo!';
                setTimeout(function () { copyOk.textContent = ''; }, 4000);
            }

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(pitch.value).then(ok, function () {
                    document.execCommand('copy');
                    ok();
                });
            } else {
                document.execCommand('copy');
                ok();
            }
        });
    }

})();