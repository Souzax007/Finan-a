/* =========================================================
   SouzaX Finanças
   Autor: Marcos Souza (SouzaX) · github.com/Souzax007
   © 2026 SouzaX — todos os direitos reservados.
   SPA sem recarregar a página · Lordicon (ícones), LottieFiles (ilustrações), Rive (Teddy)
   ========================================================= */
(function () {
    'use strict';

    /* Assinatura SouzaX no console */
    const SOUZAX_SIGNATURE = Object.freeze({ app: 'SouzaX Finanças', author: 'Marcos Souza (SouzaX)', github: 'https://github.com/Souzax007' });
    console.log('%c SouzaX %c ' + SOUZAX_SIGNATURE.app + ' · feito por ' + SOUZAX_SIGNATURE.author + ' · ' + SOUZAX_SIGNATURE.github,
        'background:linear-gradient(90deg,#FFC21A,#FF6200);color:#0A0A0A;font-weight:700;padding:2px 6px;border-radius:4px',
        'color:#B4B4B4');

    /* Migra as chaves antigas do localStorage para o prefixo souzax: (não perde dados salvos) */
    (function souzaxMigrateStorage() {
        try {
            ['financialData', 'hideValues', 'sidebarCollapsed', 'onboarded', 'userName'].forEach(k => {
                const old = localStorage.getItem(k);
                if (old !== null && localStorage.getItem('souzax:' + k) === null) localStorage.setItem('souzax:' + k, old);
                if (old !== null) localStorage.removeItem(k);
            });
        } catch (e) { /* armazenamento indisponível: segue sem migrar */ }
        try { localStorage.removeItem('assistantOff'); localStorage.removeItem('souzax:assistantOff'); } catch (e) { /* sem armazenamento */ }
    })();

    /* ---------- Recursos animados ----------
       Teddy (Rive) no formulário de lançamento; ícones do Lordicon (SOUZAX_ICONS);
       ilustrações do LottieFiles salvas em assets/lottie (SOUZAX_ART). */
    const SOUZAX_ASSETS = {
        rive: {
            teddy: 'https://public.rive.app/community/runtime-files/2244-4437-animated-login-screen.riv',
            machine: 'Login Machine'
        }
    };
    const SOUZAX_ICONS = {
        home: 'wmwqvixz', chart: 'gqdnbnwt', list: 'lyrrgrsl', piggy: 'yeallgsa', settings: 'lecprnjb',
        search: 'kkvxgpti', bell: 'psnhyobz', plus: 'zrkkrrpl', down: 'rmkahxvq', up: 'ternnbni',
        edit: 'wloilxuq', trash: 'jmkrnisz', check: 'egiwmiit', error: 'krenhavm', confetti: 'lupuorrc',
        calendar: 'abfverha', coin: 'iawrhwdo', cart: 'slkvcfos', suitcase: 'fhtaantg', book: 'kipaqhoz',
        heart: 'rjzlnunf', gift: 'nkmsrxys', category: 'xhebrhsj', share: 'wxhtpnnk', folder: 'fpmskzsv',
        account: 'bhfjfgqz', arrow: 'vduvxizq', clock: 'kbtmbyzy', layers: 'nmguxqka', computer: 'qhgmphtg',
        chat: 'zpxybbhl', equity: 'huwchbks', refresh: 'akuwjdzh'
    };
    // Paleta SouzaX: laranja #FFC21A → #FF9500 → #FF6200, prata #FFFFFF → #B4B4B4, fundo #0A0A0A
    const SOUZAX_COLORS = { fg: '#eeeeee', muted: '#8f8f8f', accent: '#FF9500', amber: '#FFC21A', deep: '#FF6200', silver: '#B4B4B4', success: '#3fcf6b', danger: '#f14d4c', warning: '#FF6200', c1: '#00b1d8', c5: '#ad87ed', dark: '#0A0A0A', surface: '#0f0f10', track: '#1a1a1d', strong: '#FFFFFF' };
    // cores que mudam com o tema (o restante da paleta vale para os dois)
    const SOUZAX_THEME_COLORS = {
        dark:  { fg: '#eeeeee', muted: '#8f8f8f', silver: '#B4B4B4', success: '#3fcf6b', danger: '#f14d4c', surface: '#0f0f10', track: '#1a1a1d', strong: '#FFFFFF' },
        light: { fg: '#141414', muted: '#6b6b6b', silver: '#8a8a8a', success: '#1f9d4c', danger: '#d93a39', surface: '#ffffff', track: '#e6e6e2', strong: '#141414' }
    };
    const SOUZAX_RANK_COLORS = [SOUZAX_COLORS.accent, SOUZAX_COLORS.amber, SOUZAX_COLORS.deep, SOUZAX_COLORS.silver, SOUZAX_COLORS.c1, SOUZAX_COLORS.c5, SOUZAX_COLORS.danger, '#5c8cff', '#7d8590'];

    const SOUZAX_CATEGORIES = {
        salario:     { label: 'Salário',     icon: 'suitcase' },
        freelance:   { label: 'Freelance',   icon: 'computer' },
        alimentacao: { label: 'Alimentação', icon: 'cart' },
        transporte:  { label: 'Transporte',  icon: 'arrow' },
        moradia:     { label: 'Moradia',     icon: 'home' },
        lazer:       { label: 'Lazer',       icon: 'gift' },
        saude:       { label: 'Saúde',       icon: 'heart' },
        educacao:    { label: 'Educação',    icon: 'book' },
        outros:      { label: 'Outros',      icon: 'category' }
    };
    const SOUZAX_INCOME_ORDER = ['salario', 'freelance', 'outros', 'alimentacao', 'transporte', 'moradia', 'lazer', 'saude', 'educacao'];
    const SOUZAX_EXPENSE_ORDER = ['alimentacao', 'transporte', 'moradia', 'lazer', 'saude', 'educacao', 'outros', 'salario', 'freelance'];
    const SOUZAX_INVEST_TYPES = {
        'renda-fixa':     { label: 'Renda Fixa',     icon: 'equity', color: SOUZAX_COLORS.c1 },
        'renda-variavel': { label: 'Renda Variável', icon: 'chart',  color: SOUZAX_COLORS.c5 },
        'fundos':         { label: 'Fundos',         icon: 'layers', color: SOUZAX_COLORS.accent },
        'outros':         { label: 'Outros',         icon: 'coin',   color: SOUZAX_COLORS.amber }
    };
    const SOUZAX_MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    const SOUZAX_MONTHS_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const souzaxReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Estado ---------- */
    const souzaxNow = new Date();
    const souzaxState = {
        data: { transactions: [], investments: [] },
        period: { mode: 'month', month: souzaxNow.getMonth() + 1, year: souzaxNow.getFullYear() },
        route: 'visao-geral',
        txType: 'all', txCat: '', search: '', txLimit: 40,
        trendRange: 6, barRange: 12, barSel: null,
        redraw: null
    };
    const souzaxEntry = { type: 'expense', cat: '', editingId: null };
    const souzaxInvest = { type: 'renda-fixa', editingId: null };
    const souzaxMemo = {};

    /* ---------- Utilitários ---------- */
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const SOUZAX_BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const fmt = v => SOUZAX_BRL.format(v || 0);
    const fmtK = v => {
        const a = Math.abs(v);
        if (a >= 1e6) return (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'M';
        if (a >= 1e3) return (v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'k';
        return String(Math.round(v));
    };
    const pct = v => (v > 0 ? '+' : '') + v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
    const pd = s => { const p = String(s).split('-').map(Number); return { y: p[0], m: p[1], d: p[2] }; };
    const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const todayStr = () => isoDate(new Date());
    const fmtDate = s => { const { y, m, d } = pd(s); return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`; };
    function relDate(s) {
        const t = todayStr();
        if (s === t) return 'hoje';
        const y = new Date(); y.setDate(y.getDate() - 1);
        if (s === isoDate(y)) return 'ontem';
        const diff = Math.round((new Date(t) - new Date(s)) / 864e5);
        if (diff > 0 && diff < 7) return `há ${diff} dias`;
        return fmtDate(s);
    }
    const cat = k => SOUZAX_CATEGORIES[k] || SOUZAX_CATEGORIES.outros;
    const invType = k => SOUZAX_INVEST_TYPES[k] || SOUZAX_INVEST_TYPES.outros;
    const sumType = (arr, type) => arr.reduce((s, t) => s + (t.type === type ? t.amount : 0), 0);
    const nextFrame = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
    const okDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

    /* Lordicon */
    function li(name, o = {}) {
        const size = o.size || 20;
        const colors = o.colors || `primary:${o.primary || SOUZAX_COLORS.muted},secondary:${o.secondary || SOUZAX_COLORS.accent}`;
        return `<lord-icon src="https://cdn.lordicon.com/${SOUZAX_ICONS[name]}.json" trigger="${o.trigger || 'hover'}"${o.target ? ` target="${o.target}"` : ''}${o.delay ? ` delay="${o.delay}"` : ''}${o.state ? ` state="${o.state}"` : ''} colors="${colors}" style="width:${size}px;height:${size}px"></lord-icon>`;
    }
    /* Ilustrações (LottieFiles, salvas em assets/lottie). Sem placa: ficam sobre o fundo do cartão,
       nos dois temas. O cofrinho teve as camadas de fundo removidas do arquivo. */
    const SOUZAX_ART = {
        good: 'rocket', warn: 'piggy', care: 'piggy', bad: 'piggy', none: 'savings',    // saúde financeira
        income: 'rocket', expense: 'check', updated: 'check',                          // lançamento salvo
        empty: 'empty', piggy: 'piggy',                                                // listas vazias / investimentos
        welcome: 'savings', quick: 'piggy', ready: 'rocket'                            // boas-vindas
    };
    const SOUZAX_ART_ONCE = new Set(['expense', 'updated']); // o check toca uma vez só
    function art(name) {
        return `<div class="souzax-art"><dotlottie-wc src="assets/lottie/${SOUZAX_ART[name]}.lottie" autoplay${SOUZAX_ART_ONCE.has(name) ? '' : ' loop'}></dotlottie-wc></div>`;
    }
    const arrowSvg = dir => dir === 'up'
        ? '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/></svg>';

    /* Máscara de moeda (digita da direita para a esquerda) */
    function maskMoney(input) {
        const digits = input.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 11);
        input.dataset.cents = digits || '0';
        input.value = digits ? (Number(digits) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
    }
    function setMoney(input, v) {
        input.dataset.cents = v ? String(Math.round(v * 100)) : '0';
        input.value = v ? v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '';
    }
    const moneyOf = input => Number(input.dataset.cents || 0) / 100;

    /* ---------- Persistência ---------- */
    function sanitize(raw) {
        if (!raw || typeof raw !== 'object') return null;
        const out = { transactions: [], investments: [] };
        let seed = Date.now();
        (Array.isArray(raw.transactions) ? raw.transactions : []).forEach(t => {
            if (!t || (t.type !== 'income' && t.type !== 'expense')) return;
            const amount = Number(t.amount);
            if (!Number.isFinite(amount) || amount < 0 || !okDate(t.date)) return;
            out.transactions.push({
                id: Number.isFinite(Number(t.id)) ? Number(t.id) : seed++,
                type: t.type, date: t.date,
                description: String(t.description || '').slice(0, 120),
                category: SOUZAX_CATEGORIES[t.category] ? t.category : 'outros',
                amount
            });
        });
        (Array.isArray(raw.investments) ? raw.investments : []).forEach(i => {
            if (!i) return;
            const a = Number(i.initialAmount), c = Number(i.currentAmount);
            if (!Number.isFinite(a) || !Number.isFinite(c) || !okDate(i.date)) return;
            out.investments.push({
                id: Number.isFinite(Number(i.id)) ? Number(i.id) : seed++,
                name: String(i.name || '').slice(0, 120),
                type: SOUZAX_INVEST_TYPES[i.type] ? i.type : 'outros',
                date: i.date, initialAmount: a, currentAmount: c
            });
        });
        return out;
    }
    function load() {
        try {
            const saved = localStorage.getItem('souzax:financialData');
            if (saved) souzaxState.data = sanitize(JSON.parse(saved)) || souzaxState.data;
        } catch (e) { /* dados corrompidos: começa vazio */ }
        if (localStorage.getItem('souzax:hideValues') === '1') document.body.classList.add('souzax-is-hidden');
    }
    const save = () => localStorage.setItem('souzax:financialData', JSON.stringify(souzaxState.data));

    /* ---------- Período ---------- */
    function inPeriod(dateStr, p = souzaxState.period) {
        const { y, m } = pd(dateStr);
        if (p.mode === 'all') return true;
        if (p.mode === 'year') return y === p.year;
        return y === p.year && m === p.month;
    }
    const filtered = (p = souzaxState.period) => souzaxState.data.transactions.filter(t => inPeriod(t.date, p));
    function prevPeriod(p = souzaxState.period) {
        if (p.mode === 'month') return p.month === 1 ? { mode: 'month', month: 12, year: p.year - 1 } : { mode: 'month', month: p.month - 1, year: p.year };
        if (p.mode === 'year') return { mode: 'year', year: p.year - 1, month: 12 };
        return null;
    }
    function accumulated(upY, upM) {
        return souzaxState.data.transactions.reduce((s, t) => {
            const { y, m } = pd(t.date);
            return (y < upY || (y === upY && m <= upM)) ? s + (t.type === 'income' ? t.amount : -t.amount) : s;
        }, 0);
    }
    function balanceOf(p = souzaxState.period) {
        if (p.mode === 'month') return accumulated(p.year, p.month);
        if (p.mode === 'year') return accumulated(p.year, 12);
        return accumulated(9999, 12);
    }
    function periodLabel(p = souzaxState.period) {
        if (p.mode === 'month') return `${SOUZAX_MONTHS[p.month - 1]} ${p.year}`;
        if (p.mode === 'year') return `Ano de ${p.year}`;
        return 'Todo o período';
    }
    function anchor() {
        const p = souzaxState.period;
        if (p.mode === 'month') return { y: p.year, m: p.month };
        if (p.mode === 'year') return { y: p.year, m: 12 };
        return { y: souzaxNow.getFullYear(), m: souzaxNow.getMonth() + 1 };
    }
    function monthSeries(n) {
        const a = anchor(), out = [], index = {};
        for (let i = n - 1; i >= 0; i--) {
            let m = a.m - i, y = a.y;
            while (m < 1) { m += 12; y--; }
            const o = { y, m, inc: 0, exp: 0 };
            index[`${y}-${m}`] = o;
            out.push(o);
        }
        souzaxState.data.transactions.forEach(t => {
            const d = pd(t.date), o = index[`${d.y}-${d.m}`];
            if (o) o[t.type === 'income' ? 'inc' : 'exp'] += t.amount;
        });
        out.forEach(o => { o.bal = accumulated(o.y, o.m); o.rate = o.inc > 0 ? (o.inc - o.exp) / o.inc * 100 : 0; });
        return out;
    }

    /* ---------- Saúde financeira ---------- */
    function health(inc, exp) {
        if (inc <= 0 && exp <= 0) return { score: 0, key: 'none', label: 'Sem dados', title: 'Comece registrando', text: 'Lance ganhos e gastos para calcular sua saúde financeira.' };
        if (inc <= 0) return { score: 4, key: 'bad', label: 'Crítico', title: 'Só saídas no período', text: 'Houve gastos e nenhum ganho registrado.' };
        const r = exp / inc * 100;
        let s;
        if (r <= 50) s = 100 - r * 0.4;
        else if (r <= 80) s = 80 - (r - 50) * 1.5;
        else if (r <= 100) s = 35 - (r - 80);
        else s = Math.max(0, 15 - (r - 100) * 0.3);
        s = Math.round(s);
        if (r <= 50) return { score: s, key: 'good', label: 'Excelente', title: 'Finanças decolando', text: `Você gastou ${Math.round(r)}% do que ganhou. Boa hora para investir a sobra.` };
        if (r <= 80) return { score: s, key: 'warn', label: 'Atenção', title: 'No controle, mas de olho', text: `${Math.round(r)}% da renda já foi usada. Segure os gastos variáveis.` };
        if (r <= 100) return { score: s, key: 'care', label: 'Cuidado', title: 'Margem apertada', text: `${Math.round(r)}% da renda comprometida. Pouco espaço para imprevistos.` };
        return { score: s, key: 'bad', label: 'Crítico', title: 'Gastos acima da renda', text: `Saíram ${fmt(exp - inc)} a mais do que entraram.` };
    }

    /* ---------- Insights (alertas do sino) ---------- */
    function insights() {
        const f = filtered();
        const inc = sumType(f, 'income'), exp = sumType(f, 'expense');
        const out = [];
        if (!souzaxState.data.transactions.length) {
            out.push({ kind: 'info', icon: 'plus', t: 'Comece registrando seu primeiro <b>ganho</b> ou <b>gasto</b>. Eu faço as contas.' });
        } else {
            const h = health(inc, exp);
            if (h.key === 'good') out.push({ kind: 'good', icon: 'piggy', t: `Você guardou <b>${Math.round((1 - exp / inc) * 100)}%</b> da renda em ${periodLabel().toLowerCase()}.` });
            if (h.key === 'warn') out.push({ kind: 'warn', icon: 'clock', t: `Já foi <b>${Math.round(exp / inc * 100)}%</b> da renda neste período.` });
            if (h.key === 'care' || h.key === 'bad') out.push({ kind: 'bad', icon: 'error', t: inc > 0 && exp > inc ? `Gastos passaram os ganhos em <b>${fmt(exp - inc)}</b>.` : 'Gastos muito próximos da renda. Vale revisar o extrato.' });
            const by = {};
            f.filter(t => t.type === 'expense').forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
            const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
            if (top) out.push({ kind: 'info', icon: cat(top[0]).icon, t: `Maior despesa: <b>${cat(top[0]).label}</b> com ${fmt(top[1])}. Que tal definir um teto?` });
            const pp = prevPeriod();
            if (pp) {
                const pe = sumType(filtered(pp), 'expense');
                if (pe > 0 && exp > pe * 1.15) out.push({ kind: 'warn', icon: 'up', t: `Gastos <b>${pct((exp - pe) / pe * 100)}</b> em relação ao período anterior.` });
                if (pe > 0 && exp < pe * 0.9) out.push({ kind: 'good', icon: 'down', t: `Gastos caíram <b>${pct((exp - pe) / pe * 100)}</b> em relação ao período anterior.` });
            }
        }
        const invs = souzaxState.data.investments;
        if (invs.length) {
            const p = invs.reduce((s, i) => s + i.currentAmount - i.initialAmount, 0);
            out.push(p >= 0
                ? { kind: 'good', icon: 'chart', t: `Seus investimentos renderam <b>${fmt(p)}</b> até agora.` }
                : { kind: 'info', icon: 'chart', t: `Carteira ${fmt(p)} abaixo do aplicado. Pense no longo prazo.` });
        }
        out.push(
            { kind: 'tip', icon: 'book', t: 'Regra <b>50-30-20</b>: 50% necessidades, 30% desejos, 20% futuro.' },
            { kind: 'tip', icon: 'heart', t: 'Reserva de emergência ideal: <b>6 a 12 meses</b> do seu custo de vida.' },
            { kind: 'tip', icon: 'search', t: 'O ícone de <b>olho</b> no topo esconde os valores quando houver alguém por perto.' }
        );
        return out;
    }

    /* ---------- Animação de números ---------- */
    function countTo(el, key, to, format = fmt) {
        if (!el) return;
        const from = souzaxMemo[key] == null ? 0 : souzaxMemo[key];
        souzaxMemo[key] = to;
        if (souzaxReduceMotion || from === to) { el.textContent = format(to); return; }
        const t0 = performance.now(), dur = 900;
        const step = t => {
            const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
            el.textContent = format(from + (to - from) * e);
            if (p < 1 && el.isConnected) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    /* =========================================================
       Gráficos (SVG animado, responsivo)
       ========================================================= */
    function niceStep(raw) {
        if (raw <= 0) return 1;
        const p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
        return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
    }
    function smooth(pts) {
        let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
        for (let i = 1; i < pts.length; i++) {
            const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
            d += ` C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
        }
        return d;
    }
    function spark(values, color) {
        if (values.length < 2) return '';
        const max = Math.max(...values), min = Math.min(...values), span = max - min || 1;
        const pts = values.map((v, i) => [i / (values.length - 1) * 100, 28 - (v - min) / span * 26]);
        const d = smooth(pts);
        return `<svg viewBox="0 0 100 30" preserveAspectRatio="none" style="--souzax-c:${color}"><path class="souzax-a" d="${d} L100,30 L0,30Z"/><path class="souzax-l" d="${d}" pathLength="1"/></svg>`;
    }

    function trendChart(el, months) {
        if (!el) return;
        const W = Math.max(280, el.clientWidth), H = el.clientHeight || 280;
        const L = 46, R = 12, T = 12, B = 26, pw = W - L - R, ph = H - T - B, N = months.length;
        let max = Math.max(1, ...months.flatMap(m => [m.inc, m.exp]));
        const step = niceStep(max / 4); max = Math.ceil(max / step) * step;
        const X = i => L + (N === 1 ? pw / 2 : pw * i / (N - 1));
        const Y = v => T + ph - v / max * ph;
        let grid = '';
        for (let v = 0; v <= max + 1e-9; v += step) grid += `<line class="souzax-gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="souzax-tl" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmtK(v)}</text>`;
        const xl = months.map((m, i) => (N <= 8 || i % 2 === (N - 1) % 2) ? `<text class="souzax-tl" x="${X(i)}" y="${H - 6}" text-anchor="middle">${SOUZAX_MONTHS_SHORT[m.m - 1]}</text>` : '').join('');
        const inc = smooth(months.map((m, i) => [X(i), Y(m.inc)]));
        const exp = smooth(months.map((m, i) => [X(i), Y(m.exp)]));
        el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ganhos e gastos por mês">
            <defs><linearGradient id="souzax-g-inc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SOUZAX_COLORS.accent}" stop-opacity=".3"/><stop offset="1" stop-color="${SOUZAX_COLORS.accent}" stop-opacity="0"/></linearGradient></defs>
            ${grid}${xl}
            <g class="souzax-reveal"><path d="${inc} L${X(N - 1)},${T + ph} L${X(0)},${T + ph}Z" fill="url(#souzax-g-inc)"/>
            <path class="souzax-ln" d="${exp}" stroke="${SOUZAX_COLORS.silver}" stroke-dasharray="6 5"/></g>
            <path class="souzax-ln souzax-draw" d="${inc}" stroke="${SOUZAX_COLORS.accent}" pathLength="1"/>
            <line class="souzax-cross" x1="0" x2="0" y1="${T}" y2="${T + ph}"/>
            <circle class="souzax-hdot" r="4.5" fill="${SOUZAX_COLORS.accent}" stroke="${SOUZAX_COLORS.surface}" stroke-width="2"/>
            <circle class="souzax-hdot" r="4.5" fill="${SOUZAX_COLORS.silver}" stroke="${SOUZAX_COLORS.surface}" stroke-width="2"/>
            <rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent" class="souzax-hover-zone"/>
        </svg><div class="souzax-tip"></div>`;
        const svg = el.firstElementChild, tip = el.lastElementChild;
        const cross = $('.souzax-cross', svg), dots = $$('.souzax-hdot', svg);
        const show = e => {
            const r = svg.getBoundingClientRect();
            const x = (e.clientX - r.left) * (W / r.width);
            const i = Math.max(0, Math.min(N - 1, Math.round((x - L) / (pw / Math.max(1, N - 1)))));
            const m = months[i], cx = X(i);
            el.classList.add('souzax-hovering');
            cross.setAttribute('x1', cx); cross.setAttribute('x2', cx);
            dots[0].setAttribute('cx', cx); dots[0].setAttribute('cy', Y(m.inc));
            dots[1].setAttribute('cx', cx); dots[1].setAttribute('cy', Y(m.exp));
            tip.innerHTML = `<b>${SOUZAX_MONTHS[m.m - 1]} ${m.y}</b>
                <div><span><i style="--souzax-c:${SOUZAX_COLORS.accent}"></i>Ganhos</span><span class="souzax-money">${fmt(m.inc)}</span></div>
                <div><span><i style="--souzax-c:${SOUZAX_COLORS.silver}"></i>Gastos</span><span class="souzax-money">${fmt(m.exp)}</span></div>
                <div><span>Resultado</span><span class="souzax-money">${fmt(m.inc - m.exp)}</span></div>`;
            const px = cx / W * r.width, flip = px > r.width - 190;
            tip.style.transform = `translate(${flip ? px - tip.offsetWidth - 12 : px + 12}px, 8px)`;
            tip.classList.add('souzax-show');
        };
        svg.addEventListener('pointermove', show);
        svg.addEventListener('pointerdown', show);
        svg.addEventListener('pointerleave', () => { el.classList.remove('souzax-hovering'); tip.classList.remove('souzax-show'); });
    }

    function barChart(el, months) {
        if (!el) return;
        const W = Math.max(280, el.clientWidth), H = el.clientHeight || 280;
        const L = 46, R = 8, T = 12, B = 26, pw = W - L - R, ph = H - T - B, N = months.length;
        let max = Math.max(1, ...months.flatMap(m => [m.inc, m.exp, m.bal]));
        let min = Math.min(0, ...months.map(m => m.bal));
        const step = niceStep((max - min) / 4);
        max = Math.ceil(max / step) * step; min = Math.floor(min / step) * step;
        if (max === min) max = min + step;
        const Y = v => T + (max - v) / (max - min) * ph;
        const gw = pw / N, bw = Math.max(4, Math.min(16, gw * .28));
        let grid = '';
        for (let v = min; v <= max + 1e-9; v += step) grid += `<line class="souzax-gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="souzax-tl" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmtK(v)}</text>`;
        const bar = (x, v, color, delay) => {
            const y0 = Y(0), y1 = Y(v), h = Math.abs(y0 - y1);
            if (h < .5) return '';
            return `<rect class="souzax-bar" x="${x}" y="${Math.min(y0, y1)}" width="${bw}" height="${h}" rx="3" fill="${color}" style="animation-delay:${delay}ms"/>`;
        };
        let cols = '', hits = '', xl = '';
        const pts = [];
        months.forEach((m, i) => {
            const cx = L + gw * (i + .5);
            pts.push([cx, Y(m.bal)]);
            cols += `<g class="souzax-col" data-i="${i}">${bar(cx - bw - 1.5, m.inc, SOUZAX_COLORS.accent, i * 50)}${bar(cx + 1.5, m.exp, SOUZAX_COLORS.silver, i * 50 + 25)}</g>`;
            if (N <= 8 || i % 2 === (N - 1) % 2) xl += `<text class="souzax-tl" x="${cx}" y="${H - 6}" text-anchor="middle">${SOUZAX_MONTHS_SHORT[m.m - 1]}</text>`;
            hits += `<rect data-i="${i}" x="${L + gw * i}" y="${T}" width="${gw}" height="${ph}" fill="transparent" style="cursor:pointer"/>`;
        });
        el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ganhos, gastos e saldo acumulado">
            ${grid}${xl}${cols}
            <path class="souzax-ln souzax-draw" d="${smooth(pts)}" stroke="${SOUZAX_COLORS.strong}" pathLength="1" style="animation-delay:.5s"/>
            ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${SOUZAX_COLORS.surface}" stroke="${SOUZAX_COLORS.strong}" stroke-width="2" class="souzax-bar" style="transform-origin:center;animation-delay:${900 + i * 40}ms"/>`).join('')}
            <g class="souzax-hits">${hits}</g>
        </svg><div class="souzax-tip"></div>`;
        const svg = el.firstElementChild, tip = el.lastElementChild;
        const select = i => {
            const m = months[i]; if (!m) return;
            souzaxState.barSel = i;
            el.classList.add('souzax-has-sel');
            $$('.souzax-col', svg).forEach(g => g.classList.toggle('souzax-sel', +g.dataset.i === i));
            tip.innerHTML = `<b>${SOUZAX_MONTHS[m.m - 1]} ${m.y}</b>
                <div><span><i style="--souzax-c:${SOUZAX_COLORS.accent}"></i>Ganhos</span><span class="souzax-money">${fmt(m.inc)}</span></div>
                <div><span><i style="--souzax-c:${SOUZAX_COLORS.silver}"></i>Gastos</span><span class="souzax-money">${fmt(m.exp)}</span></div>
                <div><span><i style="--souzax-c:${SOUZAX_COLORS.strong}"></i>Saldo</span><span class="souzax-money">${fmt(m.bal)}</span></div>`;
            const r = svg.getBoundingClientRect(), px = (L + gw * (i + .5)) / W * r.width;
            const flip = px > r.width - 190;
            tip.style.transform = `translate(${flip ? px - tip.offsetWidth - 14 : px + 14}px, 4px)`;
            tip.classList.add('souzax-show');
        };
        $('.souzax-hits', svg).addEventListener('click', e => { const t = e.target.closest('[data-i]'); if (t) select(+t.dataset.i); });
        if (souzaxState.barSel != null && souzaxState.barSel < N) select(souzaxState.barSel);
    }

    function gaugeHTML(id) {
        return `<div class="souzax-gauge">
            <svg viewBox="0 0 220 122">
                <defs><linearGradient id="souzax-gg-${id}" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="200" y2="0">
                    <stop offset="0" stop-color="${SOUZAX_COLORS.danger}"/><stop offset=".5" stop-color="${SOUZAX_COLORS.amber}"/><stop offset="1" stop-color="${SOUZAX_COLORS.success}"/></linearGradient></defs>
                <path d="M20 110 A90 90 0 0 1 200 110" fill="none" stroke="${SOUZAX_COLORS.track}" stroke-width="12" stroke-linecap="round"/>
                <path class="souzax-gv" id="souzax-gv-${id}" d="M20 110 A90 90 0 0 1 200 110" pathLength="100" fill="none" stroke="url(#souzax-gg-${id})" stroke-width="12" stroke-linecap="round"/>
                <g class="souzax-knob" id="souzax-gk-${id}"><circle cx="20" cy="110" r="8" fill="${SOUZAX_COLORS.fg}"/><circle cx="20" cy="110" r="3.5" fill="${SOUZAX_COLORS.dark}"/></g>
            </svg>
            <div class="souzax-gc"><b class="souzax-num" id="souzax-gs-${id}">0</b><small>de 100</small></div>
        </div>`;
    }
    function setGauge(id, score) {
        countTo($('#souzax-gs-' + id), 'gauge-' + id, score, v => String(Math.round(v)));
        nextFrame(() => {
            const v = $('#souzax-gv-' + id), k = $('#souzax-gk-' + id);
            if (v) v.style.strokeDashoffset = 100 - score;
            if (k) k.style.transform = `rotate(${score * 1.8}deg)`;
        });
    }

    /* =========================================================
       Views
       ========================================================= */
    const SOUZAX_ROUTES = {
        'visao-geral':   { title: 'Visão geral',   icon: 'home',     render: viewOverview },
        'lancamentos':   { title: 'Lançamentos',   icon: 'list',     render: viewTx },
        'investimentos': { title: 'Investimentos', icon: 'piggy',    render: viewInv },
        'relatorios':    { title: 'Relatórios',    icon: 'chart',    render: viewReports },
        'ajustes':       { title: 'Ajustes',       icon: 'settings', render: viewSettings },
        // páginas internas: não aparecem no menu e acendem o item "pai"
        'lancamento-form':   { title: () => souzaxState.param ? 'Editar lançamento' : 'Novo lançamento', icon: 'list', parent: 'lancamentos', render: viewEntryForm },
        'investimento-form': { title: () => souzaxState.param ? 'Editar investimento' : 'Novo investimento', icon: 'piggy', parent: 'investimentos', render: viewInvForm }
    };
    const routeTitle = k => { const t = SOUZAX_ROUTES[k].title; return typeof t === 'function' ? t() : t; };
    const navKey = () => SOUZAX_ROUTES[souzaxState.route].parent || souzaxState.route;

    function deltaOf(cur, prev, upIsGood = true, unit = '%') {
        if (prev == null) return null;
        let v;
        if (unit === 'pp') v = cur - prev;
        else { if (!prev) return cur ? { txt: 'novo', dir: 'up', good: upIsGood } : null; v = (cur - prev) / Math.abs(prev) * 100; }
        if (Math.abs(v) < .05) return { txt: unit === 'pp' ? '0 p.p.' : '0%', dir: 'flat', good: true };
        const dir = v > 0 ? 'up' : 'down';
        return { txt: unit === 'pp' ? `${v > 0 ? '+' : ''}${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} p.p.` : pct(v), dir, good: (dir === 'up') === upIsGood };
    }
    function kpiCard(k, i) {
        const d = k.delta;
        const dHtml = d ? `<span class="souzax-delta ${d.dir === 'flat' ? 'souzax-flat' : d.good ? 'souzax-up' : 'souzax-down'}">${d.dir === 'flat' ? '' : arrowSvg(d.dir)}${d.txt}</span>` : '';
        return `<div class="souzax-card souzax-kpi souzax-rise" style="--souzax-d:${i * 60}ms">
            <div class="souzax-kpi-top"><span>${k.label}</span><div class="souzax-kpi-ic">${li(k.icon, { target: '.souzax-kpi', size: 18 })}</div></div>
            <div class="souzax-kpi-val"><b class="souzax-money souzax-num" id="souzax-kpi-${k.key}">${k.format(souzaxMemo['kpi-' + k.key] || 0)}</b>${dHtml}</div>
            <small>${k.sub}</small>
            <div class="souzax-spark">${spark(k.spark, k.color)}</div>
        </div>`;
    }

    function viewOverview() {
        const f = filtered(), pp = prevPeriod();
        const inc = sumType(f, 'income'), exp = sumType(f, 'expense');
        const pf = pp ? filtered(pp) : null;
        const pInc = pf ? sumType(pf, 'income') : null, pExp = pf ? sumType(pf, 'expense') : null;
        const rate = inc > 0 ? (inc - exp) / inc * 100 : 0;
        const pRate = pf && pInc > 0 ? (pInc - pExp) / pInc * 100 : (pf ? 0 : null);
        const bal = balanceOf(), pBal = pp ? balanceOf(pp) : null;
        const s6 = monthSeries(6);
        const vsTxt = pp ? (souzaxState.period.mode === 'month' ? 'vs. mês anterior' : 'vs. ano anterior') : 'em todo o período';
        const kpis = [
            { key: 'bal', label: 'Saldo acumulado', icon: 'coin', value: bal, format: fmt, delta: deltaOf(bal, pBal), sub: vsTxt, spark: s6.map(m => m.bal), color: SOUZAX_COLORS.accent },
            { key: 'inc', label: 'Ganhos', icon: 'down', value: inc, format: fmt, delta: deltaOf(inc, pInc), sub: vsTxt, spark: s6.map(m => m.inc), color: SOUZAX_COLORS.success },
            { key: 'exp', label: 'Gastos', icon: 'up', value: exp, format: fmt, delta: deltaOf(exp, pExp, false), sub: vsTxt, spark: s6.map(m => m.exp), color: SOUZAX_COLORS.silver },
            { key: 'rate', label: 'Taxa de economia', icon: 'piggy', value: rate, format: v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%', delta: deltaOf(rate, pRate, true, 'pp'), sub: 'do que entrou ficou com você', spark: s6.map(m => m.rate), color: SOUZAX_COLORS.amber }
        ];

        // categorias de gasto (como "Pipeline Stages")
        const by = {};
        f.filter(t => t.type === 'expense').forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
        const cats = Object.entries(by).sort((a, b) => b[1] - a[1]);
        const stages = cats.length ? cats.slice(0, 5).map(([k, v], i) => `
            <div class="souzax-slide-l" style="--souzax-d:${200 + i * 60}ms">
                <div class="souzax-stage-row"><span class="souzax-nm">${li(cat(k).icon, { size: 18, target: '.souzax-slide-l' })}${cat(k).label}</span><span class="souzax-vl"><b class="souzax-money">${fmt(v)}</b> · ${Math.round(v / exp * 100)}%</span></div>
                <div class="souzax-track"><div class="souzax-fill" style="--souzax-c:${SOUZAX_RANK_COLORS[i]}" data-w="${v / exp * 100}"></div></div>
            </div>`).join('') : emptyBlock('empty', 'Sem gastos no período', 'Quando houver gastos, eles aparecem aqui por categoria.');

        const recent = [...f].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
        const h = health(inc, exp);

        return {
            html: `<div class="souzax-page">
                <div class="souzax-grid souzax-grid-kpi">${kpis.map(kpiCard).join('')}</div>
                <div class="souzax-grid souzax-grid-3">
                    <section class="souzax-card souzax-span-2 souzax-rise" style="--souzax-d:120ms">
                        <div class="souzax-card-head">
                            <div><h3>Fluxo mensal</h3><p>Ganhos vs. gastos por mês</p></div>
                            <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
                                <div class="souzax-legend"><span><i style="--souzax-c:${SOUZAX_COLORS.accent}"></i>Ganhos</span><span><i class="souzax-dash" style="--souzax-c:${SOUZAX_COLORS.silver}"></i>Gastos</span></div>
                                <div class="souzax-range"><button data-action="trend-range" data-n="6" class="${souzaxState.trendRange === 6 ? 'souzax-on' : ''}">6M</button><button data-action="trend-range" data-n="12" class="${souzaxState.trendRange === 12 ? 'souzax-on' : ''}">12M</button></div>
                            </div>
                        </div>
                        <div class="souzax-chart" id="souzax-trend"></div>
                    </section>
                    <section class="souzax-card souzax-rise" style="--souzax-d:200ms">
                        <div class="souzax-card-head"><div><h3>Gastos por categoria</h3><p>${periodLabel()}</p></div></div>
                        <div class="souzax-stages">${stages}</div>
                        <div class="souzax-card-foot"><span>Total gasto</span><b class="souzax-money souzax-num">${fmt(exp)}</b></div>
                    </section>
                </div>
                <div class="souzax-grid souzax-grid-2">
                    <section class="souzax-card souzax-rise" style="--souzax-d:280ms">
                        <div class="souzax-card-head"><div><h3>Lançamentos recentes</h3><p>Últimas movimentações do período</p></div>
                            <a class="souzax-link-btn" href="#/lancamentos">Ver todos <svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg></a></div>
                        <div class="souzax-list">${recent.length ? recent.map(txRow).join('') : emptyBlock('empty', 'Nenhum lançamento', 'Registre o primeiro para ver o painel ganhar vida.', true)}</div>
                    </section>
                    <section class="souzax-card souzax-rise" style="--souzax-d:340ms">
                        <div class="souzax-card-head"><div><h3>Saúde financeira</h3><p>Quanto da renda você está usando</p></div>
                            <span class="souzax-badge ${h.key === 'good' ? 'souzax-in' : h.key === 'warn' ? 'souzax-warn' : h.key === 'none' ? '' : 'souzax-bad'}">${h.label}</span></div>
                        <div class="souzax-health">
                            <div>${gaugeHTML('ov')}</div>
                            <div><h4>${h.title}</h4><p>${h.text}</p><div class="souzax-health-art">${art(h.key)}</div></div>
                        </div>
                    </section>
                </div>
            </div>`,
            after() {
                kpis.forEach(k => countTo($('#souzax-kpi-' + k.key), 'kpi-' + k.key, k.value, k.format));
                nextFrame(() => $$('.souzax-fill[data-w]').forEach(b => { b.style.width = b.dataset.w + '%'; }));
                setGauge('ov', h.score);
                const draw = () => trendChart($('#souzax-trend'), monthSeries(souzaxState.trendRange));
                draw();
                souzaxState.redraw = draw;
            }
        };
    }

    function txRow(t, i) {
        const c = cat(t.category), inc = t.type === 'income';
        return `<button class="souzax-row souzax-slide-l" style="--souzax-d:${i * 50}ms" data-action="tx-edit" data-id="${t.id}">
            <span class="souzax-row-l"><span class="souzax-row-ic">${li(c.icon, { target: '.souzax-row' })}</span>
                <span class="souzax-row-t"><b>${esc(t.description)}</b><small>${c.label} · ${relDate(t.date)}</small></span></span>
            <span class="souzax-row-r"><span class="souzax-amt souzax-mono souzax-money" style="color:${inc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${inc ? '+' : '−'}${fmt(t.amount)}</span>
                <span class="souzax-badge ${inc ? 'souzax-in' : 'souzax-out'}">${inc ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Ganho' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/></svg>Gasto'}</span></span>
        </button>`;
    }
    function emptyBlock(anim, title, text, withBtn) {
        return `<div class="souzax-empty"><div class="souzax-empty-art">${art(anim)}</div><b>${title}</b><p>${text}</p>${withBtn ? `<button class="souzax-btn souzax-btn-accent" data-action="new-entry">${li('plus', { primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark, target: '.souzax-btn' })}Novo lançamento</button>` : ''}</div>`;
    }

    /* ----- Lançamentos ----- */
    function viewTx() {
        const types = [['all', 'Todos'], ['income', 'Ganhos'], ['expense', 'Gastos']];
        return {
            html: `<div class="souzax-page">
                <div class="souzax-toolbar souzax-rise">
                    <div class="souzax-seg" id="souzax-tx-seg"><span class="souzax-seg-pill"></span>${types.map(([v, l]) => `<button data-action="tx-type" data-v="${v}" class="${souzaxState.txType === v ? 'souzax-on' : ''}">${l}</button>`).join('')}</div>
                    <select class="souzax-select" id="souzax-tx-cat" aria-label="Categoria"><option value="">Todas as categorias</option>${Object.entries(SOUZAX_CATEGORIES).map(([k, c]) => `<option value="${k}" ${souzaxState.txCat === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
                    <label class="souzax-search souzax-inline"><span>${li('search', { size: 16, target: '.souzax-search' })}</span><input type="search" id="souzax-tx-search" placeholder="Buscar descrição ou categoria" value="${esc(souzaxState.search)}" autocomplete="off"></label>
                    <button class="souzax-btn souzax-btn-accent" data-action="new-entry">${li('plus', { primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark, target: '.souzax-btn', size: 18 })}Novo lançamento</button>
                </div>
                <section class="souzax-card souzax-table-card souzax-rise" style="--souzax-d:80ms"><div id="souzax-tx-table"></div></section>
            </div>`,
            after() {
                placePill($('#souzax-tx-seg'));
                $('#souzax-tx-cat').addEventListener('change', e => { souzaxState.txCat = e.target.value; souzaxState.txLimit = 40; renderTxTable(); });
                $('#souzax-tx-search').addEventListener('input', e => { souzaxState.search = e.target.value; $('#souzax-global-search').value = e.target.value; souzaxState.txLimit = 40; renderTxTable(); });
                renderTxTable();
            }
        };
    }
    function txFiltered() {
        const q = souzaxState.search.trim().toLowerCase();
        return filtered()
            .filter(t => souzaxState.txType === 'all' || t.type === souzaxState.txType)
            .filter(t => !souzaxState.txCat || t.category === souzaxState.txCat)
            .filter(t => !q || t.description.toLowerCase().includes(q) || cat(t.category).label.toLowerCase().includes(q))
            .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    }
    function renderTxTable() {
        const box = $('#souzax-tx-table');
        if (!box) return;
        const list = txFiltered();
        if (!list.length) {
            box.innerHTML = emptyBlock('empty', souzaxState.search ? 'Nada encontrado' : 'Sem lançamentos', souzaxState.search ? 'Tente outra palavra na busca.' : `Nenhum lançamento em ${periodLabel().toLowerCase()}.`, !souzaxState.search);
            return;
        }
        const shown = list.slice(0, souzaxState.txLimit);
        const inc = sumType(list, 'income'), exp = sumType(list, 'expense');
        box.innerHTML = `<div style="overflow-x:auto"><table class="souzax-table">
            <thead><tr><th style="width:56px"></th><th>Descrição</th><th class="souzax-c-meta"></th><th>Categoria</th><th>Data</th><th>Tipo</th><th class="souzax-r">Valor</th><th class="souzax-r" style="width:96px"></th></tr></thead>
            <tbody>${shown.map((t, i) => {
                const c = cat(t.category), isInc = t.type === 'income';
                return `<tr style="--souzax-d:${Math.min(i, 14) * 25}ms">
                    <td class="souzax-c-ic"><span class="souzax-row-ic">${li(c.icon, { target: 'tr' })}</span></td>
                    <td class="souzax-c-desc">${esc(t.description)}</td>
                    <td class="souzax-c-meta">${c.label} · ${fmtDate(t.date)}</td>
                    <td class="souzax-c-cat souzax-muted">${c.label}</td>
                    <td class="souzax-c-date souzax-muted souzax-mono">${fmtDate(t.date)}</td>
                    <td class="souzax-c-type"><span class="souzax-badge ${isInc ? 'souzax-in' : 'souzax-out'}">${isInc ? 'Ganho' : 'Gasto'}</span></td>
                    <td class="souzax-c-amt souzax-r souzax-mono souzax-money" style="color:${isInc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${isInc ? '+' : '−'}${fmt(t.amount)}</td>
                    <td class="souzax-c-acts"><div class="souzax-acts">
                        <button class="souzax-act-btn" data-action="tx-edit" data-id="${t.id}" aria-label="Editar">${li('edit', { size: 18, target: '.souzax-act-btn' })}</button>
                        <button class="souzax-act-btn" data-action="tx-delete" data-id="${t.id}" aria-label="Excluir">${li('trash', { size: 18, target: '.souzax-act-btn', primary: SOUZAX_COLORS.muted, secondary: SOUZAX_COLORS.danger })}</button>
                    </div></td>
                </tr>`;
            }).join('')}</tbody></table></div>
            <div class="souzax-table-foot">
                <span>${list.length} lançamento${list.length > 1 ? 's' : ''} · Entradas <b class="souzax-money">${fmt(inc)}</b> · Saídas <b class="souzax-money">${fmt(exp)}</b></span>
                ${list.length > shown.length ? `<button class="souzax-btn souzax-btn-ghost" data-action="tx-more">Carregar mais (${list.length - shown.length})</button>` : ''}
            </div>`;
    }
    function placePill(seg) {
        if (!seg) return;
        const on = $('button.souzax-on', seg), pill = $('.souzax-seg-pill', seg);
        if (!on || !pill) return;
        pill.style.width = on.offsetWidth + 'px';
        pill.style.transform = `translateX(${on.offsetLeft - 2}px)`;
    }

    /* ----- Investimentos ----- */
    function viewInv() {
        const list = souzaxState.data.investments;
        const total = list.reduce((s, i) => s + i.currentAmount, 0);
        const applied = list.reduce((s, i) => s + i.initialAmount, 0);
        const profit = total - applied, rate = applied > 0 ? profit / applied * 100 : 0;
        const byType = {};
        list.forEach(i => { byType[i.type] = (byType[i.type] || 0) + i.currentAmount; });
        const keys = Object.keys(byType).filter(k => byType[k] > 0).sort((a, b) => byType[b] - byType[a]);
        const kpis = [
            { key: 'invTot', label: 'Patrimônio atual', icon: 'coin', value: total, sub: `${list.length} ativo${list.length === 1 ? '' : 's'} na carteira` },
            { key: 'invApp', label: 'Total aplicado', icon: 'piggy', value: applied, sub: 'soma dos aportes' },
            { key: 'invPro', label: 'Rendimento', icon: 'chart', value: profit, sub: applied > 0 ? `${pct(rate)} sobre o aplicado` : 'sem aportes ainda' }
        ];
        return {
            html: `<div class="souzax-page">
                <div class="souzax-grid souzax-grid-3" style="gap:16px">${kpis.map((k, i) => `
                    <div class="souzax-card souzax-kpi souzax-rise" style="--souzax-d:${i * 60}ms">
                        <div class="souzax-kpi-top"><span>${k.label}</span><div class="souzax-kpi-ic">${li(k.icon, { target: '.souzax-kpi', size: 18 })}</div></div>
                        <div class="souzax-kpi-val"><b class="souzax-money souzax-num" id="souzax-kpi-${k.key}" ${k.key === 'invPro' ? `style="color:${profit >= 0 ? SOUZAX_COLORS.success : SOUZAX_COLORS.danger}"` : ''}>${fmt(souzaxMemo['kpi-' + k.key] || 0)}</b></div>
                        <small>${k.sub}</small>
                    </div>`).join('')}</div>
                <section class="souzax-card souzax-rise" style="--souzax-d:150ms">
                    <div class="souzax-card-head"><div><h3>Alocação</h3><p>Distribuição por tipo de investimento</p></div>
                        <button class="souzax-btn souzax-btn-accent" data-action="new-invest">${li('plus', { primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark, target: '.souzax-btn', size: 18 })}Novo investimento</button></div>
                    ${keys.length ? `<div class="souzax-alloc">${keys.map(k => `<span style="--souzax-c:${invType(k).color}" data-w="${byType[k] / total * 100}"></span>`).join('')}</div>
                    <div class="souzax-alloc-legend">${keys.map(k => `<span style="--souzax-c:${invType(k).color}"><i></i>${invType(k).label} · <b class="souzax-money" style="color:${SOUZAX_COLORS.fg}">${Math.round(byType[k] / total * 100)}%</b></span>`).join('')}</div>`
                    : `<p class="souzax-muted">Cadastre um investimento para ver a alocação.</p>`}
                </section>
                <section class="souzax-card souzax-table-card souzax-rise" style="--souzax-d:220ms">${list.length ? `<div style="overflow-x:auto"><table class="souzax-table">
                    <thead><tr><th style="width:56px"></th><th>Ativo</th><th class="souzax-c-meta"></th><th>Tipo</th><th>Desde</th><th class="souzax-r">Aplicado</th><th class="souzax-r">Atual</th><th class="souzax-r">Rend.</th><th class="souzax-r" style="width:96px"></th></tr></thead>
                    <tbody>${[...list].sort((a, b) => b.currentAmount - a.currentAmount).map((i, n) => {
                        const t = invType(i.type), p = i.currentAmount - i.initialAmount, r = i.initialAmount > 0 ? p / i.initialAmount * 100 : 0;
                        return `<tr style="--souzax-d:${n * 30}ms">
                            <td class="souzax-c-ic"><span class="souzax-row-ic">${li(t.icon, { target: 'tr' })}</span></td>
                            <td class="souzax-c-desc">${esc(i.name)}</td>
                            <td class="souzax-c-meta">${t.label} · aplicado ${fmt(i.initialAmount)}</td>
                            <td class="souzax-c-cat souzax-muted">${t.label}</td>
                            <td class="souzax-c-date souzax-muted souzax-mono">${fmtDate(i.date)}</td>
                            <td class="souzax-c-type souzax-r souzax-mono souzax-money">${fmt(i.initialAmount)}</td>
                            <td class="souzax-c-amt souzax-r souzax-mono souzax-money">${fmt(i.currentAmount)}</td>
                            <td class="souzax-c-type souzax-r"><span class="souzax-badge ${p >= 0 ? 'souzax-in' : 'souzax-bad'}">${pct(r)}</span></td>
                            <td class="souzax-c-acts"><div class="souzax-acts">
                                <button class="souzax-act-btn" data-action="inv-edit" data-id="${i.id}" aria-label="Editar">${li('edit', { size: 18, target: '.souzax-act-btn' })}</button>
                                <button class="souzax-act-btn" data-action="inv-delete" data-id="${i.id}" aria-label="Excluir">${li('trash', { size: 18, target: '.souzax-act-btn', secondary: SOUZAX_COLORS.danger })}</button>
                            </div></td></tr>`;
                    }).join('')}</tbody></table></div>`
                    : `<div class="souzax-empty"><div class="souzax-empty-art">${art('piggy')}</div><b>Carteira vazia</b><p>Registre um investimento para acompanhar quanto ele rende.</p><button class="souzax-btn souzax-btn-accent" data-action="new-invest">Novo investimento</button></div>`}
                </section>
            </div>`,
            after() {
                kpis.forEach(k => countTo($('#souzax-kpi-' + k.key), 'kpi-' + k.key, k.value));
                nextFrame(() => $$('.souzax-alloc span').forEach(s => { s.style.width = s.dataset.w + '%'; }));
            }
        };
    }

    /* ----- Relatórios ----- */
    function viewReports() {
        const f = filtered(), inc = sumType(f, 'income'), exp = sumType(f, 'expense');
        const h = health(inc, exp);
        const by = {};
        f.filter(t => t.type === 'expense').forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
        const items = Object.entries(by).sort((a, b) => b[1] - a[1]);
        let acc = 0;
        const segs = items.map(([k, v], i) => {
            const p = v / exp * 100, len = Math.max(0, p - (items.length > 1 ? 1.2 : 0));
            const s = `<circle class="souzax-seg" cx="70" cy="70" r="54" pathLength="100" stroke="${SOUZAX_RANK_COLORS[i % SOUZAX_RANK_COLORS.length]}" stroke-dasharray="0 100" stroke-dashoffset="${-acc}" data-len="${len}" style="transition-delay:${i * 110}ms"/>`;
            acc += p;
            return s;
        }).join('');
        const ranks = items.map(([k, v], i) => `<div class="souzax-rank souzax-slide-l" style="--souzax-d:${i * 50}ms">
            <span class="souzax-pos">#${i + 1}</span><span class="souzax-row-ic">${li(cat(k).icon, { target: '.souzax-rank' })}</span>
            <span class="souzax-grow"><b>${cat(k).label}</b><small>${f.filter(t => t.type === 'expense' && t.category === k).length} lançamentos</small></span>
            <span class="souzax-right"><b class="souzax-money">${fmt(v)}</b><small class="souzax-muted">${Math.round(v / exp * 100)}%</small></span></div>`).join('');
        const ins = insights();
        return {
            html: `<div class="souzax-page">
                <section class="souzax-card souzax-rise">
                    <div class="souzax-card-head"><div><h3>Ganhos, gastos e saldo acumulado</h3><p>Toque nas barras para ver o detalhe do mês</p></div>
                        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap">
                            <div class="souzax-legend"><span><i style="--souzax-c:${SOUZAX_COLORS.accent}"></i>Ganhos</span><span><i style="--souzax-c:${SOUZAX_COLORS.silver}"></i>Gastos</span><span><i style="--souzax-c:${SOUZAX_COLORS.strong}"></i>Saldo</span></div>
                            <div class="souzax-range"><button data-action="bar-range" data-n="6" class="${souzaxState.barRange === 6 ? 'souzax-on' : ''}">6M</button><button data-action="bar-range" data-n="12" class="${souzaxState.barRange === 12 ? 'souzax-on' : ''}">12M</button></div>
                        </div></div>
                    <div class="souzax-chart" id="souzax-bars" style="height:300px"></div>
                </section>
                <div class="souzax-grid souzax-grid-2">
                    <section class="souzax-card souzax-rise" style="--souzax-d:100ms">
                        <div class="souzax-card-head"><div><h3>Para onde vai o dinheiro</h3><p>${periodLabel()}</p></div></div>
                        ${items.length ? `<div class="souzax-donut-wrap"><div class="souzax-donut"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="54" fill="none" stroke="#1a1a1d" stroke-width="16"/>${segs}</svg>
                            <div class="souzax-ctr"><small>Total gasto</small><b class="souzax-money">${fmtK(exp)}</b></div></div><div class="souzax-list">${ranks}</div></div>`
                        : emptyBlock('empty', 'Sem gastos no período', 'Quando houver gastos, mostro a divisão por categoria.')}
                    </section>
                    <section class="souzax-card souzax-rise" style="--souzax-d:160ms">
                        <div class="souzax-card-head"><div><h3>Saúde financeira</h3><p>${h.title}</p></div><span class="souzax-badge ${h.key === 'good' ? 'souzax-in' : h.key === 'warn' ? 'souzax-warn' : h.key === 'none' ? '' : 'souzax-bad'}">${h.label}</span></div>
                        <div style="max-width:240px;margin:0 auto">${gaugeHTML('rp')}</div>
                        <p class="souzax-muted" style="text-align:center;margin-top:12px">${h.text}</p>
                        <div class="souzax-card-head" style="margin:24px 0 8px"><div><h3>Recomendações</h3><p>Geradas a partir dos seus números</p></div></div>
                        <div class="souzax-insights">${ins.slice(0, 4).map((n, i) => `<div class="souzax-note souzax-slide-l" style="--souzax-d:${i * 60}ms"><span class="souzax-note-ic">${li(n.icon, { target: '.souzax-note', secondary: n.kind === 'bad' ? SOUZAX_COLORS.danger : n.kind === 'warn' ? SOUZAX_COLORS.warning : SOUZAX_COLORS.accent })}</span><span>${n.t}</span></div>`).join('')}</div>
                    </section>
                </div>
            </div>`,
            after() {
                setGauge('rp', h.score);
                nextFrame(() => $$('.souzax-donut .souzax-seg').forEach(c => c.setAttribute('stroke-dasharray', `${c.dataset.len} 100`)));
                const draw = () => barChart($('#souzax-bars'), monthSeries(souzaxState.barRange));
                draw();
                souzaxState.redraw = draw;
            }
        };
    }

    /* ----- Ajustes ----- */
    function viewSettings() {
        const name = localStorage.getItem('souzax:userName') || '';
        return {
            html: `<div class="souzax-page" style="max-width:820px">
                <section class="souzax-card souzax-rise">
                    <div class="souzax-card-head"><div><h3>Perfil</h3><p>Usado no avatar do topo</p></div><span class="souzax-kpi-ic">${li('account', { trigger: 'loop', delay: 3000 })}</span></div>
                    <div class="souzax-field" style="margin:0"><label for="souzax-user-name">Seu nome</label><input class="souzax-input" id="souzax-user-name" maxlength="40" value="${esc(name)}" placeholder="Como quer ser chamado?"></div>
                </section>
                <section class="souzax-card souzax-rise" style="--souzax-d:60ms">
                    <div class="souzax-set"><div><b>Tema</b><small>Claro, escuro ou igual ao do sistema</small></div>
                        <div class="souzax-range" role="group" aria-label="Tema">${[['system', 'Sistema'], ['light', 'Claro'], ['dark', 'Escuro']].map(([v, l]) => `<button data-action="set-theme" data-v="${v}" class="${souzaxThemePref === v ? 'souzax-on' : ''}">${l}</button>`).join('')}</div></div>
                    <div class="souzax-set"><div><b>Esconder valores</b><small>Desfoca todos os valores na tela</small></div><button class="souzax-switch ${document.body.classList.contains('souzax-is-hidden') ? 'souzax-on' : ''}" data-action="toggle-hide" aria-label="Esconder valores"></button></div>
                    <div class="souzax-set"><div><b>Rever boas-vindas</b><small>Mostra a apresentação de novo</small></div><button class="souzax-btn souzax-btn-ghost" data-action="onb-open">${li('refresh', { size: 18, target: '.souzax-btn' })}Rever</button></div>
                </section>
                <section class="souzax-card souzax-rise" style="--souzax-d:120ms">
                    <div class="souzax-set"><div><b>Exportar dados</b><small>Baixa um arquivo .json com tudo</small></div><button class="souzax-btn souzax-btn-ghost" data-action="export">${li('share', { size: 18, target: '.souzax-btn' })}Exportar</button></div>
                    <div class="souzax-set"><div><b>Importar dados</b><small>Substitui os dados atuais por um backup</small></div><button class="souzax-btn souzax-btn-ghost" data-action="import">${li('folder', { size: 18, target: '.souzax-btn' })}Importar</button></div>
                </section>
                <section class="souzax-card souzax-rise" style="--souzax-d:180ms">
                    <div class="souzax-card-head"><div><h3>Créditos das animações</h3><p>Seus dados ficam apenas neste navegador.</p></div></div>
                    <p class="souzax-credits">
                        Ícones animados: <a href="https://lordicon.com/" target="_blank" rel="noopener">Lordicon</a> (licença gratuita com atribuição).<br>
                        Ilustrações: <a href="https://lottiefiles.com/" target="_blank" rel="noopener">LottieFiles</a> (Lottie Simple License).<br>
                        Teddy: <a href="https://rive.app/community/2244-4437-animated-login-screen/" target="_blank" rel="noopener">Animated Login Screen</a>, Comunidade Rive (CC BY 4.0).
                    </p>
                    <p class="souzax-credits souzax-signature">Desenvolvido por <b>${SOUZAX_SIGNATURE.author}</b> · <a href="${SOUZAX_SIGNATURE.github}" target="_blank" rel="noopener">github.com/Souzax007</a></p>
                </section>
            </div>`,
            after() {
                $('#souzax-user-name').addEventListener('input', e => { localStorage.setItem('souzax:userName', e.target.value.trim()); paintAvatar(); });
            }
        };
    }

    /* =========================================================
       Roteador + transições (só o #view muda)
       ========================================================= */
    /* #/lancamentos/novo, #/lancamentos/editar/<id>, #/investimentos/novo, #/investimentos/editar/<id> */
    function routeFromHash() {
        const parts = location.hash.replace(/^#\/?/, '').split('/');
        const form = { lancamentos: 'lancamento-form', investimentos: 'investimento-form' }[parts[0]];
        if (form && parts[1] === 'novo' && parts.length === 2) return { route: form, param: null };
        if (form && parts[1] === 'editar' && /^\d+$/.test(parts[2] || '') && parts.length === 3) return { route: form, param: Number(parts[2]) };
        const r = parts.join('/');
        return { route: SOUZAX_ROUTES[r] && !SOUZAX_ROUTES[r].parent ? r : 'visao-geral', param: null };
    }
    const goTo = path => { if (location.hash === '#/' + path) navigate(); else location.hash = '/' + path; };
    function renderView() {
        const r = SOUZAX_ROUTES[souzaxState.route];
        souzaxState.redraw = null;
        const v = r.render();
        $('#souzax-view').innerHTML = v.html;
        if (v.after) v.after();
    }
    function transition(fn) {
        if (document.startViewTransition && !souzaxReduceMotion) {
            const vt = document.startViewTransition(fn);
            vt.ready.catch(() => {}); // troca rápida de página pula a transição anterior: não é erro
        } else {
            fn();
            const view = $('#souzax-view');
            view.classList.remove('souzax-enter'); void view.offsetWidth; view.classList.add('souzax-enter');
        }
    }
    function navigate() {
        const { route: r, param } = routeFromHash();
        const changed = r !== souzaxState.route || param !== souzaxState.param;
        if (souzaxState.route === 'lancamento-form') stopTeddy();
        souzaxState.route = r;
        souzaxState.param = param;
        transition(() => {
            $('#souzax-page-title').textContent = routeTitle(r);
            document.title = `${routeTitle(r)} · SouzaX`;
            paintNav();
            renderView();
            if (changed) $('#souzax-view').scrollTop = 0;
        });
        closeDrawer();
    }
    /* Atualização de dados: re-renderiza só a view atual, sem transição */
    function refresh() {
        paintChrome();
        // formulário aberto não depende do período: não redesenha para não perder o que foi digitado
        if (!SOUZAX_ROUTES[souzaxState.route].parent) renderView();
    }

    function paintNav() {
        const navHtml = Object.entries(SOUZAX_ROUTES).filter(([, r]) => !r.parent).map(([k, r]) => {
            const on = k === navKey();
            const count = k === 'lancamentos' ? filtered().length : k === 'investimentos' ? souzaxState.data.investments.length : 0;
            return `<a class="souzax-nav-item ${on ? 'souzax-active' : ''}" href="#/${k}" ${on ? 'aria-current="page"' : ''} title="${r.title}">
                ${li(r.icon, { target: '.souzax-nav-item', primary: on ? SOUZAX_COLORS.accent : SOUZAX_COLORS.muted, secondary: on ? SOUZAX_COLORS.accent : SOUZAX_COLORS.muted })}
                <span class="souzax-label">${r.title}</span>${count ? `<span class="souzax-count">${count}</span>` : ''}</a>`;
        }).join('');
        $('#souzax-nav').innerHTML = navHtml;
        const tabs = ['visao-geral', 'lancamentos', null, 'investimentos', 'relatorios'];
        $('#souzax-tabbar').innerHTML = tabs.map(k => k
            ? `<a class="souzax-tab ${k === navKey() ? 'souzax-active' : ''}" href="#/${k}">${li(SOUZAX_ROUTES[k].icon, { size: 22, target: '.souzax-tab', primary: k === navKey() ? SOUZAX_COLORS.fg : SOUZAX_COLORS.muted, secondary: SOUZAX_COLORS.accent })}<span>${SOUZAX_ROUTES[k].title === 'Visão geral' ? 'Início' : SOUZAX_ROUTES[k].title}</span></a>`
            : `<button class="souzax-tab-fab" data-action="new-entry" aria-label="Novo lançamento">${li('plus', { size: 28, trigger: 'loop', delay: 4000, primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark })}</button>`).join('');
    }
    function paintChrome() {
        $('#souzax-period-label').textContent = periodLabel();
        $('#souzax-period-mode').value = souzaxState.period.mode;
        $$('.souzax-period-arrow').forEach(b => { b.disabled = souzaxState.period.mode === 'all'; });
        paintNav();
        paintBell();
    }
    function paintBell() {
        const ins = insights();
        const alert = ins.find(n => n.kind === 'bad' || n.kind === 'warn');
        $('#souzax-bell-btn').innerHTML = li('bell', { trigger: alert ? 'loop' : 'hover', delay: 2500, target: '#souzax-bell-btn' }) + (alert ? `<span class="souzax-dot ${alert.kind === 'bad' ? 'souzax-warn' : ''}"></span>` : '');
        $('#souzax-notes').innerHTML = `<h4>Alertas e dicas</h4>` + ins.slice(0, 6).map(n => `<div class="souzax-note"><span class="souzax-note-ic">${li(n.icon, { target: '.souzax-note', secondary: n.kind === 'bad' ? SOUZAX_COLORS.danger : n.kind === 'warn' ? SOUZAX_COLORS.warning : SOUZAX_COLORS.accent })}</span><span>${n.t}</span></div>`).join('');
    }
    function paintAvatar() {
        const name = (localStorage.getItem('souzax:userName') || '').trim();
        const ini = name ? name.split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase() : 'EU';
        $('#souzax-avatar').textContent = ini;
    }
    function shiftPeriod(dir) {
        const p = souzaxState.period;
        if (p.mode === 'month') {
            p.month += dir;
            if (p.month < 1) { p.month = 12; p.year--; }
            if (p.month > 12) { p.month = 1; p.year++; }
        } else if (p.mode === 'year') p.year += dir;
        souzaxState.barSel = null;
        transition(refresh);
    }

    /* =========================================================
       Modais
       ========================================================= */
    let souzaxOpenModal = null;
    function openModal(id) {
        if (souzaxOpenModal && souzaxOpenModal !== id) $('#' + souzaxOpenModal).classList.remove('souzax-open');
        souzaxOpenModal = id;
        $('#' + id).classList.add('souzax-open');
    }
    function closeModal() {
        if (!souzaxOpenModal) return;
        $('#' + souzaxOpenModal).classList.remove('souzax-open');
        souzaxOpenModal = null;
    }

    /* ----- Teddy (Rive) ----- */
    let souzaxTeddy = null;
    const souzaxTeddyInputs = {};
    function startTeddy() {
        const stage = $('.souzax-teddy-stage');
        if (!window.rive) { stage.style.display = 'none'; return; }
        stopTeddy();
        try {
            souzaxTeddy = new window.rive.Rive({
                src: SOUZAX_ASSETS.rive.teddy,
                canvas: $('#souzax-teddy-canvas'),
                autoplay: true,
                stateMachines: SOUZAX_ASSETS.rive.machine,
                layout: new window.rive.Layout({ fit: window.rive.Fit.Cover, alignment: window.rive.Alignment.Center }),
                onLoad: () => {
                    if (!souzaxTeddy) return;
                    souzaxTeddy.resizeDrawingSurfaceToCanvas();
                    (souzaxTeddy.stateMachineInputs(SOUZAX_ASSETS.rive.machine) || []).forEach(i => { souzaxTeddyInputs[i.name] = i; });
                },
                onLoadError: () => { stage.style.display = 'none'; }
            });
        } catch (e) { stage.style.display = 'none'; }
    }
    function stopTeddy() {
        if (souzaxTeddy) { try { souzaxTeddy.cleanup(); } catch (e) { /* noop */ } }
        souzaxTeddy = null;
        Object.keys(souzaxTeddyInputs).forEach(k => delete souzaxTeddyInputs[k]);
    }
    const souzaxTed = {
        look(len) { if (souzaxTeddyInputs.isChecking) souzaxTeddyInputs.isChecking.value = true; if (souzaxTeddyInputs.numLook) souzaxTeddyInputs.numLook.value = Math.min(100, len * 3); },
        idle() { if (souzaxTeddyInputs.isChecking) souzaxTeddyInputs.isChecking.value = false; },
        hands(v) { if (souzaxTeddyInputs.isHandsUp) souzaxTeddyInputs.isHandsUp.value = v; },
        success() { if (souzaxTeddyInputs.trigSuccess) souzaxTeddyInputs.trigSuccess.fire(); },
        fail() { if (souzaxTeddyInputs.trigFail) souzaxTeddyInputs.trigFail.fire(); }
    };
    const teddyTip = t => { $('#souzax-teddy-tip').textContent = t; };

    /* =========================================================
       Páginas de formulário (antes eram modais)
       ========================================================= */
    const backLink = (href, label) => `<a class="souzax-back" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>${label}</a>`;
    const notFound = (what, href, label) => ({
        html: `<div class="souzax-page souzax-form-page">${backLink(href, label)}
            <section class="souzax-card souzax-rise">${emptyBlock('empty', what + ' não encontrado', 'Ele pode ter sido excluído. Volte para a lista e escolha outro.')}</section></div>`
    });
    const PREVIEW_DASH = '<span class="souzax-muted">—</span>';

    /* ----- Lançamento: #/lancamentos/novo e #/lancamentos/editar/<id> ----- */
    function viewEntryForm() {
        const tx = souzaxState.param ? souzaxState.data.transactions.find(x => x.id === souzaxState.param) : null;
        if (souzaxState.param && !tx) return notFound('Lançamento', '#/lancamentos', 'Lançamentos');
        return {
            html: `<div class="souzax-page souzax-form-page">
                ${backLink('#/lancamentos', 'Lançamentos')}
                <div class="souzax-form-layout">
                    <section class="souzax-card souzax-form-card souzax-rise">
                        <form id="souzax-entry-form" novalidate>
                            <div class="souzax-form-head"><h2>${tx ? 'Editar lançamento' : 'Novo lançamento'}</h2><p>${tx ? 'Ajuste o que precisar e salve.' : 'Registre o que entrou ou saiu do seu bolso.'}</p></div>
                            <div class="souzax-seg" id="souzax-entry-type" role="radiogroup" aria-label="Tipo">
                                <span class="souzax-seg-pill"></span>
                                <button type="button" data-action="entry-type" data-type="income" role="radio">Ganho</button>
                                <button type="button" data-action="entry-type" data-type="expense" role="radio">Gasto</button>
                            </div>
                            <div class="souzax-field-row">
                                <div class="souzax-field">
                                    <label for="souzax-entry-amount">Valor</label>
                                    <div class="souzax-money-input"><span>R$</span><input id="souzax-entry-amount" inputmode="numeric" autocomplete="off" placeholder="0,00"></div>
                                </div>
                                <div class="souzax-field">
                                    <label for="souzax-entry-date">Data</label>
                                    <input class="souzax-input" type="date" id="souzax-entry-date">
                                </div>
                            </div>
                            <div class="souzax-field">
                                <label for="souzax-entry-desc">Descrição</label>
                                <input class="souzax-input" id="souzax-entry-desc" maxlength="60" autocomplete="off" placeholder="Ex: Mercado do mês">
                            </div>
                            <div class="souzax-field">
                                <label>Categoria</label>
                                <div class="souzax-cat-grid" id="souzax-entry-cats"></div>
                            </div>
                            <div class="souzax-form-actions">
                                <a class="souzax-btn souzax-btn-ghost" href="#/lancamentos">Cancelar</a>
                                <button type="submit" class="souzax-btn souzax-btn-accent" id="souzax-entry-save">${li('check', { size: 18, target: '#souzax-entry-save', primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark })}Salvar lançamento</button>
                            </div>
                        </form>
                    </section>
                    <aside class="souzax-card souzax-side-card souzax-rise" style="--souzax-d:80ms">
                        <div class="souzax-teddy-stage">
                            <canvas id="souzax-teddy-canvas" width="560" height="420" aria-hidden="true"></canvas>
                            <span class="souzax-teddy-tip" id="souzax-teddy-tip"></span>
                        </div>
                        <div class="souzax-preview"><h4>Prévia</h4><div class="souzax-receipt" id="souzax-entry-preview"></div></div>
                    </aside>
                </div>
            </div>`,
            after() { setupEntryForm(tx); }
        };
    }
    function setupEntryForm(tx) {
        souzaxEntry.type = tx ? tx.type : 'expense';
        souzaxEntry.cat = tx ? tx.category : '';
        souzaxEntry.editingId = tx ? tx.id : null;
        const form = $('#souzax-entry-form'), amt = $('#souzax-entry-amount'), desc = $('#souzax-entry-desc');
        setMoney(amt, tx ? tx.amount : 0);
        desc.value = tx ? tx.description : '';
        $('#souzax-entry-date').value = tx ? tx.date : todayStr();
        setEntryType(souzaxEntry.type);
        teddyTip(tx ? 'Vamos ajustar esse lançamento?' : 'Oi! Me conta o que entrou ou saiu.');

        form.addEventListener('submit', saveEntry);
        amt.addEventListener('input', () => maskMoney(amt));
        form.addEventListener('input', paintEntryPreview); // roda depois da máscara do valor
        // Teddy reage ao formulário
        amt.addEventListener('focus', () => { souzaxTed.idle(); souzaxTed.hands(true); teddyTip('Pode digitar o valor, eu não espio.'); });
        amt.addEventListener('blur', () => souzaxTed.hands(false));
        desc.addEventListener('focus', () => { souzaxTed.hands(false); souzaxTed.look(desc.value.length); teddyTip('Hmm, o que foi isso?'); });
        desc.addEventListener('input', () => souzaxTed.look(desc.value.length));
        desc.addEventListener('blur', () => souzaxTed.idle());

        paintEntryPreview();
        startTeddy();
        nextFrame(() => placePill($('#souzax-entry-type')));
    }
    function paintEntryPreview() {
        const box = $('#souzax-entry-preview');
        if (!box) return;
        const inc = souzaxEntry.type === 'income', amount = moneyOf($('#souzax-entry-amount'));
        const desc = $('#souzax-entry-desc').value.trim(), date = $('#souzax-entry-date').value;
        box.innerHTML = `
            <div class="souzax-rr"><span>Tipo</span><span>${inc ? 'Ganho' : 'Gasto'}</span></div>
            <div class="souzax-rr"><span>Valor</span><span class="souzax-mono souzax-money" style="color:${inc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${amount > 0 ? (inc ? '+' : '−') + fmt(amount) : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Descrição</span><span>${desc ? esc(desc) : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Categoria</span><span>${souzaxEntry.cat ? cat(souzaxEntry.cat).label : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Data</span><span>${okDate(date) ? fmtDate(date) : PREVIEW_DASH}</span></div>`;
    }
    function setEntryType(type) {
        souzaxEntry.type = type;
        $$('#souzax-entry-type button').forEach(b => { b.classList.toggle('souzax-on', b.dataset.type === type); b.setAttribute('aria-checked', b.dataset.type === type); });
        placePill($('#souzax-entry-type'));
        const order = type === 'income' ? SOUZAX_INCOME_ORDER : SOUZAX_EXPENSE_ORDER;
        $('#souzax-entry-cats').innerHTML = order.map(k => `<button type="button" class="souzax-cat ${souzaxEntry.cat === k ? 'souzax-on' : ''}" data-action="pick-cat" data-cat="${k}">${li(SOUZAX_CATEGORIES[k].icon, { size: 20, target: '.souzax-cat' })}${SOUZAX_CATEGORIES[k].label}</button>`).join('');
        paintEntryPreview();
    }
    function clearErrors() { $$('.souzax-is-error').forEach(e => e.classList.remove('souzax-is-error')); }
    function shake(el) { el.classList.remove('souzax-shake'); void el.offsetWidth; el.classList.add('souzax-shake'); }

    function saveEntry(e) {
        e.preventDefault();
        clearErrors();
        const amount = moneyOf($('#souzax-entry-amount'));
        const desc = $('#souzax-entry-desc').value.trim();
        const date = $('#souzax-entry-date').value;
        const bad = [];
        if (!(amount > 0)) bad.push($('#souzax-entry-amount').parentElement);
        if (!okDate(date)) bad.push($('#souzax-entry-date'));
        if (!desc) bad.push($('#souzax-entry-desc'));
        if (!souzaxEntry.cat) bad.push($('#souzax-entry-cats'));
        if (bad.length) {
            bad.forEach(el => el.classList.add('souzax-is-error'));
            shake(bad[0]);
            souzaxTed.hands(false); souzaxTed.idle(); souzaxTed.fail();
            teddyTip('Ops! Faltou preencher o que está em vermelho.');
            const focusable = bad[0].matches('input') ? bad[0] : $('input', bad[0]);
            if (focusable) focusable.focus();
            return;
        }
        const t = { id: souzaxEntry.editingId || Date.now(), type: souzaxEntry.type, date, description: desc, category: souzaxEntry.cat, amount };
        const wasEdit = !!souzaxEntry.editingId;
        if (wasEdit) {
            const i = souzaxState.data.transactions.findIndex(x => x.id === souzaxEntry.editingId);
            if (i !== -1) souzaxState.data.transactions[i] = t;
        } else souzaxState.data.transactions.push(t);
        save();
        $('#souzax-entry-save').disabled = true; // evita salvar duas vezes durante a comemoração
        souzaxTed.hands(false); souzaxTed.idle(); souzaxTed.success();
        teddyTip('Prontinho! Anotado.');
        setTimeout(() => {
            paintChrome();
            if (souzaxState.route === 'lancamento-form') showEntrySuccess(t, wasEdit); // o usuário pode ter saído da página
        }, souzaxReduceMotion ? 0 : 900);
    }
    /* Confirmação na própria página, no lugar do formulário */
    function showEntrySuccess(t, wasEdit) {
        stopTeddy();
        const c = cat(t.category), inc = t.type === 'income';
        const f = filtered(), h = health(sumType(f, 'income'), sumType(f, 'expense'));
        const title = wasEdit ? 'Lançamento atualizado' : inc ? 'Dinheiro na conta!' : 'Gasto registrado';
        const text = inc ? 'Mais um ganho no painel. Bora fazer render!'
            : (h.key === 'bad' || h.key === 'care') ? 'Atenção: os gastos já pesam no período. Dá uma olhada nos relatórios.'
            : 'Tudo anotado. Saber para onde vai o dinheiro já é meio caminho.';
        const html = `<div class="souzax-page souzax-form-page">
            ${backLink('#/lancamentos', 'Lançamentos')}
            <section class="souzax-card souzax-success-panel souzax-rise">
                <div class="souzax-success-art">${art(wasEdit ? 'updated' : inc ? 'income' : 'expense')}</div>
                <h2>${title}</h2>
                <p>${text}</p>
                <div class="souzax-receipt">
                    <div class="souzax-rr"><span>Valor</span><span class="souzax-mono souzax-money" style="color:${inc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${inc ? '+' : '−'}${fmt(t.amount)}</span></div>
                    <div class="souzax-rr"><span>Descrição</span><span>${esc(t.description)}</span></div>
                    <div class="souzax-rr"><span>Categoria</span><span>${c.label}</span></div>
                    <div class="souzax-rr"><span>Data</span><span>${fmtDate(t.date)}</span></div>
                </div>
                <div class="souzax-form-actions souzax-center">
                    <a class="souzax-btn souzax-btn-ghost" href="#/lancamentos">Ver lançamentos</a>
                    <button type="button" class="souzax-btn souzax-btn-accent" data-action="new-entry" id="souzax-entry-again">${li('plus', { size: 18, target: '#souzax-entry-again', primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark })}Registrar outro</button>
                </div>
            </section>
        </div>`;
        transition(() => { $('#souzax-view').innerHTML = html; $('#souzax-view').scrollTop = 0; });
    }

    /* ----- Investimento: #/investimentos/novo e #/investimentos/editar/<id> ----- */
    function viewInvForm() {
        const item = souzaxState.param ? souzaxState.data.investments.find(x => x.id === souzaxState.param) : null;
        if (souzaxState.param && !item) return notFound('Investimento', '#/investimentos', 'Investimentos');
        return {
            html: `<div class="souzax-page souzax-form-page">
                ${backLink('#/investimentos', 'Investimentos')}
                <div class="souzax-form-layout">
                    <section class="souzax-card souzax-form-card souzax-rise">
                        <form id="souzax-inv-form" novalidate>
                            <div class="souzax-form-head"><h2>${item ? 'Editar investimento' : 'Novo investimento'}</h2><p>${item ? 'Atualize o valor atual para acompanhar o rendimento.' : 'Cadastre uma aplicação para acompanhar quanto ela rende.'}</p></div>
                            <div class="souzax-field">
                                <label for="souzax-inv-name">Nome</label>
                                <input class="souzax-input" id="souzax-inv-name" maxlength="60" autocomplete="off" placeholder="Ex: Tesouro Selic 2029">
                            </div>
                            <div class="souzax-field">
                                <label>Tipo</label>
                                <div class="souzax-cat-grid souzax-two" id="souzax-inv-types"></div>
                            </div>
                            <div class="souzax-field-row">
                                <div class="souzax-field">
                                    <label for="souzax-inv-applied">Valor aplicado</label>
                                    <div class="souzax-money-input"><span>R$</span><input id="souzax-inv-applied" inputmode="numeric" autocomplete="off" placeholder="0,00"></div>
                                </div>
                                <div class="souzax-field">
                                    <label for="souzax-inv-current">Valor atual</label>
                                    <div class="souzax-money-input"><span>R$</span><input id="souzax-inv-current" inputmode="numeric" autocomplete="off" placeholder="0,00"></div>
                                </div>
                            </div>
                            <div class="souzax-field">
                                <label for="souzax-inv-date">Data da aplicação</label>
                                <input class="souzax-input" type="date" id="souzax-inv-date">
                            </div>
                            <div class="souzax-form-actions">
                                <a class="souzax-btn souzax-btn-ghost" href="#/investimentos">Cancelar</a>
                                <button type="submit" class="souzax-btn souzax-btn-accent" id="souzax-inv-save">${li('check', { size: 18, target: '#souzax-inv-save', primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark })}Salvar investimento</button>
                            </div>
                        </form>
                    </section>
                    <aside class="souzax-card souzax-side-card souzax-rise" style="--souzax-d:80ms">
                        <div class="souzax-side-art">${art('piggy')}</div>
                        <div class="souzax-preview"><h4>Prévia</h4><div class="souzax-receipt" id="souzax-inv-preview"></div></div>
                    </aside>
                </div>
            </div>`,
            after() { setupInvForm(item); }
        };
    }
    function setupInvForm(item) {
        souzaxInvest.editingId = item ? item.id : null;
        souzaxInvest.type = item ? item.type : 'renda-fixa';
        const form = $('#souzax-inv-form'), applied = $('#souzax-inv-applied'), current = $('#souzax-inv-current');
        $('#souzax-inv-name').value = item ? item.name : '';
        setMoney(applied, item ? item.initialAmount : 0);
        setMoney(current, item ? item.currentAmount : 0);
        if (item && !item.currentAmount) current.value = '0,00';
        $('#souzax-inv-date').value = item ? item.date : todayStr();
        paintInvTypes();
        form.addEventListener('submit', saveInv);
        [applied, current].forEach(i => i.addEventListener('input', () => maskMoney(i)));
        form.addEventListener('input', paintInvPreview); // roda depois da máscara
        paintInvPreview();
    }
    function paintInvTypes() {
        $('#souzax-inv-types').innerHTML = Object.entries(SOUZAX_INVEST_TYPES).map(([k, t]) => `<button type="button" class="souzax-cat ${souzaxInvest.type === k ? 'souzax-on' : ''}" data-action="pick-invtype" data-t="${k}">${li(t.icon, { size: 20, target: '.souzax-cat' })}${t.label}</button>`).join('');
    }
    function paintInvPreview() {
        const box = $('#souzax-inv-preview');
        if (!box) return;
        const a = moneyOf($('#souzax-inv-applied')), c = moneyOf($('#souzax-inv-current')), p = c - a;
        const name = $('#souzax-inv-name').value.trim();
        const res = a > 0 && c > 0
            ? `<span class="souzax-mono souzax-money" style="color:${p > 0 ? SOUZAX_COLORS.success : p < 0 ? SOUZAX_COLORS.danger : SOUZAX_COLORS.fg}">${p >= 0 ? '+' : '−'}${fmt(Math.abs(p))} · ${(p / a * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</span>`
            : PREVIEW_DASH;
        box.innerHTML = `
            <div class="souzax-rr"><span>Nome</span><span>${name ? esc(name) : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Tipo</span><span>${invType(souzaxInvest.type).label}</span></div>
            <div class="souzax-rr"><span>Aplicado</span><span class="souzax-mono souzax-money">${a > 0 ? fmt(a) : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Atual</span><span class="souzax-mono souzax-money">${c > 0 ? fmt(c) : PREVIEW_DASH}</span></div>
            <div class="souzax-rr"><span>Resultado</span>${res}</div>`;
    }
    function saveInv(e) {
        e.preventDefault();
        clearErrors();
        const name = $('#souzax-inv-name').value.trim(), date = $('#souzax-inv-date').value;
        const a = moneyOf($('#souzax-inv-applied')), c = moneyOf($('#souzax-inv-current'));
        const bad = [];
        if (!name) bad.push($('#souzax-inv-name'));
        if (!(a > 0)) bad.push($('#souzax-inv-applied').parentElement);
        if ($('#souzax-inv-current').value.trim() === '') bad.push($('#souzax-inv-current').parentElement);
        if (!okDate(date)) bad.push($('#souzax-inv-date'));
        if (bad.length) {
            bad.forEach(el => el.classList.add('souzax-is-error'));
            shake(bad[0]);
            const f = bad[0].matches('input') ? bad[0] : $('input', bad[0]);
            if (f) f.focus();
            return;
        }
        const wasEdit = !!souzaxInvest.editingId;
        const item = { id: souzaxInvest.editingId || Date.now(), name, type: souzaxInvest.type, date, initialAmount: a, currentAmount: c };
        if (wasEdit) {
            const i = souzaxState.data.investments.findIndex(x => x.id === souzaxInvest.editingId);
            if (i !== -1) souzaxState.data.investments[i] = item;
        } else souzaxState.data.investments.push(item);
        save();
        paintChrome();
        goTo('investimentos'); // volta para a carteira já atualizada
        toast(wasEdit ? 'Investimento atualizado' : 'Investimento salvo');
    }

    /* ----- Confirmação ----- */
    function confirmBox(title, text, okLabel = 'Excluir') {
        return new Promise(resolve => {
            $('#souzax-confirm-title').textContent = title;
            $('#souzax-confirm-text').textContent = text;
            $('#souzax-confirm-yes').textContent = okLabel;
            $('#souzax-confirm-icon').innerHTML = li('trash', { size: 30, trigger: 'loop', delay: 1200, primary: SOUZAX_COLORS.danger, secondary: SOUZAX_COLORS.danger });
            openModal('souzax-confirm-modal');
            $('#souzax-confirm-yes').focus();
            const done = v => {
                $('#souzax-confirm-yes').onclick = $('#souzax-confirm-no').onclick = null;
                souzaxConfirmResolve = null;
                closeModal();
                resolve(v);
            };
            souzaxConfirmResolve = done;
            $('#souzax-confirm-yes').onclick = () => done(true);
            $('#souzax-confirm-no').onclick = () => done(false);
        });
    }
    let souzaxConfirmResolve = null;

    /* ----- Toast ----- */
    let souzaxToastTimer;
    function toast(text, kind = 'ok') {
        $('#souzax-toast-icon').innerHTML = li(kind === 'ok' ? 'check' : 'error', { size: 22, trigger: 'loop', delay: 5000, primary: kind === 'ok' ? SOUZAX_COLORS.accent : SOUZAX_COLORS.danger, secondary: kind === 'ok' ? SOUZAX_COLORS.accent : SOUZAX_COLORS.danger });
        $('#souzax-toast-text').textContent = text;
        const t = $('#souzax-toast');
        t.classList.add('souzax-show');
        clearTimeout(souzaxToastTimer);
        souzaxToastTimer = setTimeout(() => t.classList.remove('souzax-show'), 2800);
    }

    /* =========================================================
       Boas-vindas
       ========================================================= */
    const SOUZAX_ONBOARDING = [
        { art: 'welcome', t: 'Seu painel financeiro', p: 'Ganhos, gastos e investimentos num painel claro, com gráficos interativos. Tudo salvo só neste navegador.' },
        { art: 'quick', t: 'Lance em segundos', p: 'Use "Novo lançamento" (ou o + no celular). O Teddy acompanha você enquanto preenche — e tapa os olhos no valor.' },
        { art: 'ready', t: 'Pronto para decolar?', p: 'Em Relatórios você acompanha a evolução mês a mês. Vamos começar!' }
    ];
    let souzaxOnbStep = 0;
    function openOnb() {
        souzaxOnbStep = 0;
        $('#souzax-onb-dots').innerHTML = SOUZAX_ONBOARDING.map(() => '<i></i>').join('');
        paintOnb();
        openModal('souzax-onb-modal');
    }
    function paintOnb() {
        const s = SOUZAX_ONBOARDING[souzaxOnbStep];
        $('#souzax-onb-art').innerHTML = art(s.art);
        $('#souzax-onb-title').textContent = s.t;
        $('#souzax-onb-p').textContent = s.p;
        const box = $('#souzax-onb-text');
        box.classList.remove('souzax-swap'); void box.offsetWidth; box.classList.add('souzax-swap');
        $$('#souzax-onb-dots i').forEach((d, i) => d.classList.toggle('souzax-on', i === souzaxOnbStep));
        $('#souzax-onb-next').textContent = souzaxOnbStep === SOUZAX_ONBOARDING.length - 1 ? 'Começar' : 'Próximo';
    }
    function endOnb() {
        localStorage.setItem('souzax:onboarded', '1');
        closeModal();
    }

    /* =========================================================
       Import / Export
       ========================================================= */
    function exportData() {
        const blob = new Blob([JSON.stringify(souzaxState.data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `financas_${todayStr()}.json`; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('Arquivo exportado');
    }
    function importData(e) {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async ev => {
            let parsed = null;
            try { parsed = sanitize(JSON.parse(ev.target.result)); } catch (err) { parsed = null; }
            if (!parsed) { toast('Arquivo inválido', 'error'); return; }
            const ok = await confirmBox('Substituir dados?', `O arquivo tem ${parsed.transactions.length} lançamentos e ${parsed.investments.length} investimentos. Os dados atuais serão apagados.`, 'Substituir');
            if (!ok) return;
            souzaxState.data = parsed;
            save(); refresh();
            toast('Dados importados');
        };
        reader.readAsText(file);
    }

    /* =========================================================
       Drawer / dropdown
       ========================================================= */
    const closeDrawer = () => $('#souzax-shell').classList.remove('souzax-drawer');
    const closeNotes = () => $('#souzax-notes').classList.remove('souzax-open');

    /* =========================================================
       Tema claro/escuro. Preferência: "system" (segue o sistema), "light" ou "dark".
       ========================================================= */
    const souzaxSystemLight = window.matchMedia('(prefers-color-scheme: light)');
    let souzaxThemePref = 'system';
    const SOUZAX_THEME_ICONS = {
        light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
        dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
    };
    const resolveTheme = pref => pref === 'system' ? (souzaxSystemLight.matches ? 'light' : 'dark') : pref;
    function applyTheme(pref, firstPaint) {
        souzaxThemePref = ['light', 'dark', 'system'].includes(pref) ? pref : 'system';
        const theme = resolveTheme(souzaxThemePref), root = document.documentElement;
        if (!firstPaint) {
            root.classList.add('souzax-theming');
            clearTimeout(applyTheme.t);
            applyTheme.t = setTimeout(() => root.classList.remove('souzax-theming'), 450);
        }
        root.setAttribute('data-theme', theme);
        Object.assign(SOUZAX_COLORS, SOUZAX_THEME_COLORS[theme]);
        SOUZAX_RANK_COLORS[3] = SOUZAX_COLORS.silver;
        $('meta[name="theme-color"]').setAttribute('content', theme === 'light' ? '#f4f4f2' : '#0A0A0A');
        const sfx = theme === 'light' ? '-light' : '';
        $('.souzax-brand-full').src = `assets/brand/souzax-logo-horizontal${sfx}.svg`;
        $('.souzax-brand-mark').src = `assets/brand/souzax-icone${sfx}.svg`;
        // o botão mostra para onde vai: no escuro mostra o sol, no claro a lua
        const btn = $('#souzax-theme-btn');
        btn.innerHTML = SOUZAX_THEME_ICONS[theme === 'light' ? 'dark' : 'light'];
        btn.title = theme === 'light' ? 'Usar tema escuro' : 'Usar tema claro';
        $$('[data-action="set-theme"]').forEach(b => b.classList.toggle('souzax-on', b.dataset.v === souzaxThemePref));
        if (firstPaint) return;
        paintStaticIcons();
        refresh(); // ícones e gráficos são desenhados com as cores do tema
    }
    function setThemePref(pref) {
        localStorage.setItem('souzax:theme', pref);
        applyTheme(pref);
    }
    souzaxSystemLight.addEventListener('change', () => { if (souzaxThemePref === 'system') applyTheme('system'); });

    /* =========================================================
       Menu lateral: fixo aberto (pino marcado) ou automático (abre ao passar o mouse)
       ========================================================= */
    const souzaxDesktop = window.matchMedia('(min-width: 861px)');
    let souzaxSidebarMode = 'auto';
    let souzaxPeekTimer;

    function loadSidebarMode() {
        // só existe "open" (fixo) ou "auto"; valores de versões anteriores viram automático
        const mode = localStorage.getItem('souzax:sidebarMode') === 'open' ? 'open' : 'auto';
        localStorage.setItem('souzax:sidebarMode', mode);
        localStorage.removeItem('souzax:sidebarCollapsed');
        setSidebarMode(mode, true);
    }
    function setSidebarMode(mode, silent) {
        const shell = $('#souzax-shell');
        souzaxSidebarMode = mode;
        clearTimeout(souzaxPeekTimer);
        // ao soltar o pino com o mouse em cima, o menu continua aberto por cima do conteúdo
        const peek = mode === 'auto' && !silent && pointerOnSidebar();
        shell.classList.toggle('souzax-peek', peek);
        shell.classList.toggle('souzax-collapsed', mode === 'auto' && !peek);
        shell.classList.toggle('souzax-pinned', mode === 'open');
        const btn = $('#souzax-pin-btn');
        btn.setAttribute('aria-pressed', String(mode === 'open'));
        btn.title = mode === 'open' ? 'Soltar menu (abrir ao passar o mouse)' : 'Fixar menu aberto';
        btn.setAttribute('aria-label', btn.title);
        if (silent) return;
        localStorage.setItem('souzax:sidebarMode', mode);
        setTimeout(() => souzaxState.redraw && souzaxState.redraw(), 320); // a área do conteúdo mudou de largura
    }
    function peekSidebar(open) {
        if (souzaxSidebarMode !== 'auto' || !souzaxDesktop.matches) return;
        clearTimeout(souzaxPeekTimer);
        const apply = () => {
            const shell = $('#souzax-shell');
            shell.classList.toggle('souzax-peek', open);
            shell.classList.toggle('souzax-collapsed', !open);
        };
        // abre na hora; fechar espera um instante para o menu não piscar se o mouse escapar pela borda
        if (open) apply(); else souzaxPeekTimer = setTimeout(() => { if (!pointerOnSidebar()) apply(); }, 180);
    }
    /* Posição real do ponteiro. Durante a transição de página o navegador cobre a tela com
       uma camada e dispara "mouseleave"/"focusout" no menu mesmo com o mouse parado em cima. */
    const souzaxPointer = { x: -1, y: -1 };
    function pointerOnSidebar() {
        const r = $('#souzax-sidebar').getBoundingClientRect();
        return souzaxPointer.x >= r.left && souzaxPointer.x < r.right && souzaxPointer.y >= r.top && souzaxPointer.y < r.bottom;
    }
    function bindSidebar() {
        const side = $('#souzax-sidebar');
        document.addEventListener('pointermove', e => { souzaxPointer.x = e.clientX; souzaxPointer.y = e.clientY; }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => { souzaxPointer.x = souzaxPointer.y = -1; $('#souzax-shell').classList.remove('souzax-hot'); peekSidebar(false); });
        const shell = $('#souzax-shell');
        side.addEventListener('mouseenter', () => { shell.classList.add('souzax-hot'); peekSidebar(true); });
        side.addEventListener('mouseleave', () => {
            peekSidebar(false);
            setTimeout(() => { if (!pointerOnSidebar()) shell.classList.remove('souzax-hot'); }, 180);
        });
        side.addEventListener('focusin', () => peekSidebar(true));
        side.addEventListener('focusout', e => { if (!side.contains(e.relatedTarget)) peekSidebar(false); });
    }

    /* =========================================================
       Eventos (delegação única)
       ========================================================= */
    const souzaxActions = {
        'go': el => { location.hash = '/' + el.dataset.route; },
        'toggle-pin': () => setSidebarMode(souzaxSidebarMode === 'open' ? 'auto' : 'open'),
        'open-drawer': () => $('#souzax-shell').classList.add('souzax-drawer'),
        'close-drawer': closeDrawer,
        'period-prev': () => shiftPeriod(-1),
        'period-next': () => shiftPeriod(1),
        'toggle-hide': () => {
            document.body.classList.toggle('souzax-is-hidden');
            localStorage.setItem('souzax:hideValues', document.body.classList.contains('souzax-is-hidden') ? '1' : '0');
            $$('[data-action="toggle-hide"].souzax-switch').forEach(s => s.classList.toggle('souzax-on', document.body.classList.contains('souzax-is-hidden')));
        },
        'toggle-theme': () => setThemePref(resolveTheme(souzaxThemePref) === 'light' ? 'dark' : 'light'),
        'set-theme': el => setThemePref(el.dataset.v),
        'toggle-notes': () => $('#souzax-notes').classList.toggle('souzax-open'),
        'new-entry': () => goTo('lancamentos/novo'),
        'new-invest': () => goTo('investimentos/novo'),
        'close-modal': () => { if (souzaxConfirmResolve) souzaxConfirmResolve(false); else closeModal(); },
        'entry-type': el => setEntryType(el.dataset.type),
        'pick-cat': el => {
            souzaxEntry.cat = el.dataset.cat;
            $('#souzax-entry-cats').classList.remove('souzax-is-error');
            $$('#souzax-entry-cats .souzax-cat').forEach(c => c.classList.toggle('souzax-on', c === el));
            paintEntryPreview();
        },
        'pick-invtype': el => { souzaxInvest.type = el.dataset.t; $$('#souzax-inv-types .souzax-cat').forEach(c => c.classList.toggle('souzax-on', c === el)); paintInvPreview(); },
        'tx-edit': el => goTo('lancamentos/editar/' + el.dataset.id),
        'tx-delete': async el => {
            const t = souzaxState.data.transactions.find(x => x.id === Number(el.dataset.id));
            if (!t) return;
            if (!await confirmBox('Excluir lançamento?', `"${t.description}" (${fmt(t.amount)}) será removido. Não dá para desfazer.`)) return;
            souzaxState.data.transactions = souzaxState.data.transactions.filter(x => x.id !== t.id);
            save(); refresh(); toast('Lançamento excluído');
        },
        'tx-type': el => { souzaxState.txType = el.dataset.v; souzaxState.txLimit = 40; $$('#souzax-tx-seg button').forEach(b => b.classList.toggle('souzax-on', b === el)); placePill($('#souzax-tx-seg')); renderTxTable(); },
        'tx-more': () => { souzaxState.txLimit += 40; renderTxTable(); },
        'inv-edit': el => goTo('investimentos/editar/' + el.dataset.id),
        'inv-delete': async el => {
            const i = souzaxState.data.investments.find(x => x.id === Number(el.dataset.id));
            if (!i) return;
            if (!await confirmBox('Excluir investimento?', `"${i.name}" será removido da carteira.`)) return;
            souzaxState.data.investments = souzaxState.data.investments.filter(x => x.id !== i.id);
            save(); refresh(); toast('Investimento excluído');
        },
        'trend-range': el => { souzaxState.trendRange = Number(el.dataset.n); $$('[data-action="trend-range"]').forEach(b => b.classList.toggle('souzax-on', b === el)); souzaxState.redraw && souzaxState.redraw(); },
        'bar-range': el => { souzaxState.barRange = Number(el.dataset.n); souzaxState.barSel = null; $$('[data-action="bar-range"]').forEach(b => b.classList.toggle('souzax-on', b === el)); souzaxState.redraw && souzaxState.redraw(); },
        'onb-open': openOnb,
        'onb-next': () => { if (souzaxOnbStep < SOUZAX_ONBOARDING.length - 1) { souzaxOnbStep++; paintOnb(); } else endOnb(); },
        'onb-skip': endOnb,
        'export': exportData,
        'import': () => $('#souzax-import-file').click()
    };

    document.addEventListener('click', e => {
        const el = e.target.closest('[data-action]');
        if (!e.target.closest('.souzax-bell-wrap')) closeNotes();
        if (!el) {
            if (e.target.classList.contains('souzax-modal') && souzaxOpenModal && souzaxOpenModal !== 'souzax-onb-modal') souzaxActions['close-modal']();
            return;
        }
        if (el.tagName === 'A') return;
        const fn = souzaxActions[el.dataset.action];
        if (fn) { e.preventDefault(); fn(el, e); }
    });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        if (souzaxConfirmResolve) return souzaxConfirmResolve(false);
        if (souzaxOpenModal === 'souzax-onb-modal') return endOnb();
        if (souzaxOpenModal) return closeModal();
        closeNotes(); closeDrawer();
    });
    document.addEventListener('input', e => { if (e.target.closest('.souzax-is-error')) e.target.closest('.souzax-is-error').classList.remove('souzax-is-error'); });

    window.addEventListener('hashchange', navigate);
    let souzaxResizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(souzaxResizeTimer);
        souzaxResizeTimer = setTimeout(() => {
            souzaxState.redraw && souzaxState.redraw();
            placePill($('#souzax-tx-seg'));
            if (souzaxState.route === 'lancamento-form') placePill($('#souzax-entry-type'));
        }, 200);
    });

    function bindForms() {
        $('#souzax-import-file').addEventListener('change', importData);

        $('#souzax-period-mode').addEventListener('change', e => {
            souzaxState.period.mode = e.target.value;
            souzaxState.barSel = null;
            transition(refresh);
        });
        $('#souzax-global-search').addEventListener('input', e => {
            souzaxState.search = e.target.value;
            souzaxState.txLimit = 40;
            if (souzaxState.route !== 'lancamentos') { location.hash = '/lancamentos'; return; }
            const own = $('#souzax-tx-search'); if (own) own.value = e.target.value;
            renderTxTable();
        });
    }

    /* =========================================================
       Init
       ========================================================= */
    function paintStaticIcons() {
        $('#souzax-period-icon').innerHTML = li('calendar', { size: 16, target: '.souzax-period' });
        $('#souzax-search-icon').innerHTML = li('search', { size: 16, target: '.souzax-search' });
        $('#souzax-new-btn').innerHTML = li('plus', { size: 18, target: '#souzax-new-btn', primary: SOUZAX_COLORS.dark, secondary: SOUZAX_COLORS.dark }) + '<span class="souzax-nb-txt">Novo lançamento</span>';
    }
    function init() {
        applyTheme(localStorage.getItem('souzax:theme') || 'system', true);
        load();
        paintStaticIcons();
        bindForms();
        loadSidebarMode();
        bindSidebar();
        paintAvatar();

        ({ route: souzaxState.route, param: souzaxState.param } = routeFromHash());
        if (!location.hash) history.replaceState(null, '', '#/visao-geral');
        $('#souzax-page-title').textContent = routeTitle(souzaxState.route);
        paintChrome();
        renderView();

        // tela de abertura: fica pelo menos 1 volta da moeda (~1,6 s desde o início)
        const souzaxBootWait = Math.max(350, 1600 - performance.now());
        setTimeout(() => {
            const boot = $('#souzax-boot');
            boot.classList.add('souzax-done');
            setTimeout(() => boot.remove(), 600);
        }, souzaxReduceMotion ? 0 : souzaxBootWait);
        if (localStorage.getItem('souzax:onboarded') !== '1') setTimeout(openOnb, 700);
    }
    init();
})();
