/* =========================================================
   SouzaX Finanças
   Autor: Marcos Souza (SouzaX) · github.com/Souzax007
   © 2026 SouzaX — todos os direitos reservados.
   SPA sem recarregar a página · dados reais do banco via Pluggy (só leitura)
   Lordicon (ícones) e LottieFiles (ilustrações)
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
        try { localStorage.removeItem('assistantOff'); localStorage.removeItem('souzax:assistantOff'); localStorage.removeItem('souzax:fixos'); } catch (e) { /* sem armazenamento */ }
    })();

    /* ---------- Recursos animados ----------
       Ícones do Lordicon (SOUZAX_ICONS); ilustrações do LottieFiles salvas em assets/lottie (SOUZAX_ART). */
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
        transferencias: { label: 'Pix e transferências', icon: 'share' },
        compras:     { label: 'Compras',     icon: 'layers' },
        servicos:    { label: 'Serviços',    icon: 'settings' },
        taxas:       { label: 'Taxas e juros', icon: 'clock' },
        emprestimos: { label: 'Empréstimos', icon: 'equity' },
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
        txType: 'all', txCat: '', txConta: 'all', search: '', txLimit: 40,
        trendRange: 6, barRange: 12, barSel: null,
        redraw: null,
        // dados do banco (Pluggy): só leitura, nunca vão para o localStorage
        bank: { status: 'off', itens: [], contas: [], tx: [], inv: [], emprestimos: [], parcelas: [], saldoMensal: {}, erro: '', geradoEm: null }
    };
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
    function load() {
        // só dados do banco: lançamentos manuais antigos (souzax:financialData) não são mais lidos
        if (localStorage.getItem('souzax:hideValues') === '1') document.body.classList.add('souzax-is-hidden');
    }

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
    /* Saldo da conta no fim de cada mês, calculado no servidor a partir do saldo real de hoje (Pluggy).
       null = mês anterior ao histórico que o banco entrega. */
    function balanceAt(y, m) {
        const map = souzaxState.bank.saldoMensal, keys = Object.keys(map).sort();
        if (!keys.length) {
            const contas = souzaxState.bank.contas.filter(c => c.tipo === 'conta');
            return contas.length && y === souzaxNowY && m === souzaxNowM ? contas.reduce((s, c) => s + Number(c.saldo || 0), 0) : null;
        }
        const k = `${y}-${String(m).padStart(2, '0')}`;
        if (k in map) return map[k];
        return k > keys[keys.length - 1] ? map[keys[keys.length - 1]] : null;
    }
    const souzaxNowY = souzaxNow.getFullYear(), souzaxNowM = souzaxNow.getMonth() + 1;
    function balanceOf(p = souzaxState.period) {
        if (p.mode === 'month') return balanceAt(p.year, p.month);
        if (p.mode === 'year') return balanceAt(p.year, p.year === souzaxNowY ? souzaxNowM : 12);
        return balanceAt(souzaxNowY, souzaxNowM);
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
        out.forEach(o => { o.bal = balanceAt(o.y, o.m) ?? 0; o.rate = o.inc > 0 ? (o.inc - o.exp) / o.inc * 100 : 0; });
        return out;
    }

    /* ---------- Saúde financeira ---------- */
    function health(inc, exp) {
        if (inc <= 0 && exp <= 0) return { score: 0, key: 'none', label: 'Sem dados', title: 'Sem movimentações', text: 'Não há ganhos nem gastos do banco neste período.' };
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
            out.push({ kind: 'info', icon: 'clock', t: 'Aguardando os dados do <b>banco</b>. Eles chegam pela Pluggy.' });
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
        'gastos-fixos':  { title: 'Gastos fixos',  icon: 'calendar', render: viewFixos },
        'dividas':       { title: 'Dívidas',       icon: 'equity',   render: viewDividas },
        'investimentos': { title: 'Investimentos', icon: 'piggy',    render: viewInv },
        'relatorios':    { title: 'Relatórios',    icon: 'chart',    render: viewReports },
        'ajustes':       { title: 'Ajustes',       icon: 'settings', render: viewSettings }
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
        const go = k.go ? (k.go.route ? `data-action="go" data-route="${k.go.route}"` : `data-action="go-tx" data-type="${k.go.type}"`) : '';
        return `<div class="souzax-card souzax-kpi souzax-rise${go ? ' souzax-click' : ''}" style="--souzax-d:${i * 60}ms" ${go} ${go ? `role="button" tabindex="0" aria-label="${k.label}: ${k.more}"` : ''}>
            <div class="souzax-kpi-top"><span>${k.label}</span><div class="souzax-kpi-ic">${li(k.icon, { target: '.souzax-kpi', size: 18 })}</div></div>
            <div class="souzax-kpi-val"><b class="souzax-money souzax-num" id="souzax-kpi-${k.key}">${k.format(souzaxMemo['kpi-' + k.key] || 0)}</b>${dHtml}</div>
            <small>${k.sub}${d && k.vs ? ` · ${k.vs}` : ''}</small>
            ${k.more ? `<span class="souzax-kpi-more">${k.more} →</span>` : ''}
            <div class="souzax-spark">${spark(k.spark, k.color)}</div>
        </div>`;
    }

    function viewOverview() {
        const f = filtered(), pp = prevPeriod();
        const inc = sumType(f, 'income'), exp = sumType(f, 'expense');
        const pf = pp ? filtered(pp) : null;
        const pInc = pf ? sumType(pf, 'income') : null, pExp = pf ? sumType(pf, 'expense') : null;
        const rate = inc > 0 ? (inc - exp) / inc * 100 : 0;
        const bal = balanceOf(), pBal = pp ? balanceOf(pp) : null;
        const s6 = monthSeries(6);
        const p = souzaxState.period, hoje = p.mode === 'all' || (p.year === souzaxNowY && (p.mode === 'year' || p.month === souzaxNowM));
        const vs = pp ? (p.mode === 'month' ? 'vs. mês anterior' : 'vs. ano anterior') : '';
        const quando = p.mode === 'all' ? 'em todo o período' : `em ${periodLabel().toLowerCase()}`;
        const kpis = [
            { key: 'bal', label: 'Saldo em conta', icon: 'coin', value: bal ?? 0, format: fmt, delta: bal == null ? null : deltaOf(bal, pBal), vs,
              sub: bal == null ? 'sem histórico do banco para esse mês' : hoje ? 'saldo de hoje na conta' : 'saldo no fim do período', go: { route: 'ajustes' }, more: 'Ver contas',
              spark: s6.map(m => m.bal), color: SOUZAX_COLORS.accent },
            { key: 'inc', label: 'Ganhos', icon: 'down', value: inc, format: fmt, delta: deltaOf(inc, pInc), vs,
              sub: `tudo que entrou ${quando}`, go: { type: 'income' }, more: 'Ver extrato', spark: s6.map(m => m.inc), color: SOUZAX_COLORS.success },
            { key: 'exp', label: 'Gastos', icon: 'up', value: exp, format: fmt, delta: deltaOf(exp, pExp, false), vs,
              sub: `conta + cartão ${quando}`, go: { type: 'expense' }, more: 'Ver extrato', spark: s6.map(m => m.exp), color: SOUZAX_COLORS.silver },
            { key: 'rate', label: 'Taxa de economia', icon: 'piggy', value: rate, format: v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%', delta: null,
              sub: inc <= 0 ? 'sem ganhos no período' : rate < 0 ? `gastou <span class="souzax-money">${fmt(exp - inc)}</span> a mais do que ganhou` : 'do que entrou, quanto sobrou', go: { route: 'relatorios' }, more: 'Ver relatório',
              spark: s6.map(m => m.rate), color: SOUZAX_COLORS.amber }
        ];

        // categorias de gasto (como "Pipeline Stages")
        const by = {};
        f.filter(t => t.type === 'expense').forEach(t => { by[t.category] = (by[t.category] || 0) + t.amount; });
        const cats = Object.entries(by).sort((a, b) => b[1] - a[1]);
        const stages = cats.length ? cats.slice(0, 5).map(([k, v], i) => `
            <div class="souzax-slide-l souzax-click" style="--souzax-d:${200 + i * 60}ms" data-action="go-tx" data-type="expense" data-cat="${k}" role="button" tabindex="0" title="Ver os gastos de ${cat(k).label}">
                <div class="souzax-stage-row"><span class="souzax-nm">${li(cat(k).icon, { size: 18, target: '.souzax-slide-l' })}${cat(k).label}</span><span class="souzax-vl"><b class="souzax-money">${fmt(v)}</b> · ${Math.round(v / exp * 100)}%</span></div>
                <div class="souzax-track"><div class="souzax-fill" style="--souzax-c:${SOUZAX_RANK_COLORS[i]}" data-w="${v / exp * 100}"></div></div>
            </div>`).join('') : emptyBlock('empty', 'Sem gastos no período', 'Quando houver gastos, eles aparecem aqui por categoria.');

        const recent = [...f].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5);
        const h = health(inc, exp);

        return {
            html: `<div class="souzax-page">
                <div class="souzax-grid souzax-grid-kpi">${kpis.map(kpiCard).join('')}</div>
                <div class="souzax-grid souzax-grid-fatura">
                    ${faturaCardHTML()}
                    ${ondeGastaHTML(f, exp, 6, 160)}
                </div>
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
        return `<div class="souzax-row souzax-row-static souzax-slide-l" style="--souzax-d:${i * 50}ms">
            <span class="souzax-row-l"><span class="souzax-row-ic">${li(c.icon, { target: '.souzax-row' })}</span>
                <span class="souzax-row-t"><b>${esc(t.description)}</b><small>${c.label} · ${relDate(t.date)}${t.bank ? ` · ${esc(t.banco)}` : ''}</small></span></span>
            <span class="souzax-row-r"><span class="souzax-amt souzax-mono souzax-money" style="color:${inc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${inc ? '+' : '−'}${fmt(t.amount)}</span>
                <span class="souzax-badge ${inc ? 'souzax-in' : 'souzax-out'}">${inc ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Ganho' : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/></svg>Gasto'}</span></span>
        </div>`;
    }
    function emptyBlock(anim, title, text) {
        return `<div class="souzax-empty"><div class="souzax-empty-art">${art(anim)}</div><b>${title}</b><p>${text}</p></div>`;
    }

    /* ----- Lançamentos ----- */
    function viewTx() {
        const types = [['all', 'Todos'], ['income', 'Ganhos'], ['expense', 'Gastos']];
        return {
            html: `<div class="souzax-page">
                <div class="souzax-toolbar souzax-rise">
                    <div class="souzax-seg" id="souzax-tx-seg"><span class="souzax-seg-pill"></span>${types.map(([v, l]) => `<button data-action="tx-type" data-v="${v}" class="${souzaxState.txType === v ? 'souzax-on' : ''}">${l}</button>`).join('')}</div>
                    <select class="souzax-select" id="souzax-tx-cat" aria-label="Categoria"><option value="">Todas as categorias</option>${Object.entries(SOUZAX_CATEGORIES).map(([k, c]) => `<option value="${k}" ${souzaxState.txCat === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
                    <select class="souzax-select" id="souzax-tx-conta" aria-label="Conta ou cartão">${[['all', 'Conta e cartão'], ['Conta', 'Só conta'], ['Cartão', 'Só cartão']].map(([v, l]) => `<option value="${v}" ${souzaxState.txConta === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
                    <label class="souzax-search souzax-inline"><span>${li('search', { size: 16, target: '.souzax-search' })}</span><input type="search" id="souzax-tx-search" placeholder="Buscar descrição ou categoria" value="${esc(souzaxState.search)}" autocomplete="off"></label>
                </div>
                <section class="souzax-card souzax-table-card souzax-rise" style="--souzax-d:80ms"><div id="souzax-tx-table"></div></section>
            </div>`,
            after() {
                placePill($('#souzax-tx-seg'));
                $('#souzax-tx-cat').addEventListener('change', e => { souzaxState.txCat = e.target.value; souzaxState.txLimit = 40; renderTxTable(); });
                $('#souzax-tx-conta').addEventListener('change', e => { souzaxState.txConta = e.target.value; souzaxState.txLimit = 40; renderTxTable(); });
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
            .filter(t => souzaxState.txConta === 'all' || t.conta === souzaxState.txConta)
            .filter(t => !q || t.description.toLowerCase().includes(q) || (t.destino || '').toLowerCase().includes(q) || cat(t.category).label.toLowerCase().includes(q))
            .sort((a, b) => b.date.localeCompare(a.date) || (Number(b.id) || 0) - (Number(a.id) || 0));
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
                    <td class="souzax-c-desc">${esc(t.description)}${t.parcela ? `<span class="souzax-tag-small">${t.parcela}</span>` : ''}${t.pendente ? '<span class="souzax-tag-small">pendente</span>' : ''}</td>
                    <td class="souzax-c-meta">${c.label} · ${fmtDate(t.date)}</td>
                    <td class="souzax-c-cat souzax-muted">${c.label}</td>
                    <td class="souzax-c-date souzax-muted souzax-mono">${fmtDate(t.date)}</td>
                    <td class="souzax-c-type"><span class="souzax-badge ${isInc ? 'souzax-in' : 'souzax-out'}">${isInc ? 'Ganho' : 'Gasto'}</span></td>
                    <td class="souzax-c-amt souzax-r souzax-mono souzax-money" style="color:${isInc ? SOUZAX_COLORS.success : SOUZAX_COLORS.fg}">${isInc ? '+' : '−'}${fmt(t.amount)}</td>
                    <td class="souzax-c-acts"><div class="souzax-acts">${bankBadge(t)}</div></td>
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
                    <div class="souzax-card-head"><div><h3>Alocação</h3><p>Distribuição por tipo de investimento</p></div></div>
                    ${keys.length ? `<div class="souzax-alloc">${keys.map(k => `<span style="--souzax-c:${invType(k).color}" data-w="${byType[k] / total * 100}"></span>`).join('')}</div>
                    <div class="souzax-alloc-legend">${keys.map(k => `<span style="--souzax-c:${invType(k).color}"><i></i>${invType(k).label} · <b class="souzax-money" style="color:${SOUZAX_COLORS.fg}">${Math.round(byType[k] / total * 100)}%</b></span>`).join('')}</div>`
                    : `<p class="souzax-muted">Nenhum investimento ativo no banco.</p>`}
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
                            <td class="souzax-c-acts"><div class="souzax-acts">${bankBadge(i)}</div></td></tr>`;
                    }).join('')}</tbody></table></div>`
                    : `<div class="souzax-empty"><div class="souzax-empty-art">${art('piggy')}</div><b>Carteira vazia</b><p>Nenhum investimento ativo no banco agora.</p></div>`}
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
        const ranks = items.map(([k, v], i) => `<div class="souzax-rank souzax-slide-l souzax-click" style="--souzax-d:${i * 50}ms" data-action="go-tx" data-type="expense" data-cat="${k}" role="button" tabindex="0" title="Ver os gastos de ${cat(k).label}">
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
                ${ondeGastaHTML(f, exp, 12, 60)}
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
                nextFrame(() => $$('.souzax-fill[data-w]').forEach(b => { b.style.width = b.dataset.w + '%'; }));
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
                <section class="souzax-card souzax-rise" id="souzax-bank-box">${bankBoxHTML()}</section>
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
                <section class="souzax-card souzax-rise" style="--souzax-d:180ms">
                    <div class="souzax-card-head"><div><h3>Créditos das animações</h3><p>Os dados são lidos do seu banco pela Pluggy e não ficam salvos no navegador.</p></div></div>
                    <p class="souzax-credits">
                        Ícones animados: <a href="https://lordicon.com/" target="_blank" rel="noopener">Lordicon</a> (licença gratuita com atribuição).<br>
                        Ilustrações: <a href="https://lottiefiles.com/" target="_blank" rel="noopener">LottieFiles</a> (Lottie Simple License).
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
    function routeFromHash() {
        const r = location.hash.replace(/^#\/?/, '');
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
        const tabs = ['visao-geral', 'lancamentos', 'gastos-fixos', 'dividas', 'relatorios']; // investimentos e ajustes ficam no menu
        $('#souzax-tabbar').innerHTML = tabs.map(k => `<a class="souzax-tab ${k === navKey() ? 'souzax-active' : ''}" href="#/${k}">${li(SOUZAX_ROUTES[k].icon, { size: 22, target: '.souzax-tab', primary: k === navKey() ? SOUZAX_COLORS.fg : SOUZAX_COLORS.muted, secondary: SOUZAX_COLORS.accent })}<span>${({ 'visao-geral': 'Início', 'gastos-fixos': 'Fixos' })[k] || SOUZAX_ROUTES[k].title}</span></a>`).join('');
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
        { art: 'welcome', t: 'Seu painel financeiro', p: 'Ganhos, gastos e investimentos do seu banco num painel claro, com gráficos interativos.' },
        { art: 'quick', t: 'Tudo automático', p: 'Os dados chegam pela Pluggy, só leitura, e o banco atualiza uma vez por dia. Nada para digitar.' },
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

    /* ----- Fatura do cartão ----- */
    function faturaCardHTML() {
        const card = souzaxState.bank.contas.find(c => c.tipo === 'cartao' && c.fatura);
        const head = sub => `<div class="souzax-card-head"><div><h3>Fatura do cartão</h3><p>${sub}</p></div>`;
        if (!card) return `<section class="souzax-card souzax-rise" style="--souzax-d:100ms">${head(souzaxState.bank.status === 'loading' ? 'Buscando no banco…' : 'Nenhum cartão conectado')}</div></section>`;
        const f = card.fatura, ult = (f.fechadas || [])[0];
        const d = s => okDate(s) ? fmtDate(s) : '—';
        const usado = card.limite != null && card.disponivel != null ? card.limite - card.disponivel : card.saldo;
        const uso = card.limite ? Math.min(100, Math.max(0, usado / card.limite * 100)) : 0;
        return `<section class="souzax-card souzax-rise souzax-fatura" style="--souzax-d:100ms">
            ${head(`${esc(card.nome)}${card.final ? ` · final ${esc(card.final)}` : ''}`)}
                <button class="souzax-link-btn" data-action="go-tx" data-type="expense" data-conta="Cartão">Ver compras <svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg></button></div>
            <div class="souzax-fat-main">
                <small>Fatura atual · aberta</small>
                <b class="souzax-money souzax-num">${fmt(f.aberta)}</b>
                <span>${f.comprasAbertas} lançamento${f.comprasAbertas === 1 ? "" : "s"} desde ${d(f.desde)} · fecha em ${d(f.fechaEm)}</span>
            </div>
            ${ult ? `<div class="souzax-fat-last">
                <div><small>Última fatura · vence ${d(ult.vencimento)}</small><b class="souzax-money">${fmt(ult.total)}</b></div>
                <span class="souzax-badge ${ult.quitada ? 'souzax-in' : 'souzax-bad'}">${ult.quitada ? 'Paga' : 'Em aberto'}</span>
            </div>` : ''}
            ${parcelasHTML(card.banco)}
            ${card.limite ? `<div class="souzax-fat-limit">
                <div class="souzax-stage-row"><span>Limite usado</span><span class="souzax-vl"><b class="souzax-money">${fmt(usado)}</b> de <span class="souzax-money">${fmt(card.limite)}</span></span></div>
                <div class="souzax-track"><div class="souzax-fill" style="--souzax-c:${uso > 90 ? SOUZAX_COLORS.danger : SOUZAX_COLORS.accent}" data-w="${uso}"></div></div>
                <small>Disponível <span class="souzax-money">${fmt(card.disponivel)}</span> · o limite inclui parcelas futuras</small>
            </div>` : ''}
        </section>`;
    }

    const ondeCai = p => p.vence ? `${p.atual ? 'na fatura atual' : 'na fatura'} que vence ${fmtDate(p.vence)}` : `cai em ${fmtDate(p.date)}`;
    /* Parcelas ainda não pagas: as da fatura aberta e as das próximas */
    function parcelasHTML(banco) {
        const lista = souzaxState.bank.parcelas.filter(p => p.banco === banco).sort((a, b) => a.date.localeCompare(b.date));
        if (!lista.length) return '';
        const total = lista.reduce((s, p) => s + p.valor, 0);
        return `<div class="souzax-fat-parc">
            <div class="souzax-stage-row"><span>Parcelas a pagar · ${lista.length}</span><b class="souzax-money">${fmt(total)}</b></div>
            ${lista.slice(0, 6).map(p => `<div class="souzax-fat-parc-row">
                <span class="souzax-grow"><b>${esc(p.descricao)}</b><small>parcela ${p.parcela} · ${ondeCai(p)}</small></span>
                <b class="souzax-money souzax-mono">${fmt(p.valor)}</b></div>`).join('')}
            ${lista.length > 6 ? `<a class="souzax-link-btn" href="#/gastos-fixos">Ver todas as ${lista.length} parcelas</a>` : ''}
        </div>`;
    }

    /* ----- Onde você mais gasta: por estabelecimento / pessoa ----- */
    function topDestinos(list, n) {
        const by = {};
        list.filter(t => t.type === 'expense').forEach(t => {
            const k = t.destino || t.description;
            const o = by[k] || (by[k] = { nome: k, total: 0, qtd: 0, cats: {} });
            o.total += t.amount; o.qtd++; o.cats[t.category] = (o.cats[t.category] || 0) + t.amount;
        });
        return Object.values(by).sort((a, b) => b.total - a.total).slice(0, n)
            .map(o => ({ ...o, cat: Object.entries(o.cats).sort((a, b) => b[1] - a[1])[0][0] }));
    }
    function ondeGastaHTML(list, exp, n, delay) {
        const top = topDestinos(list, n), max = top.length ? top[0].total : 1;
        const rows = top.map((o, i) => `
            <div class="souzax-onde souzax-slide-l souzax-click" style="--souzax-d:${delay + i * 40}ms" data-action="go-tx" data-type="expense" data-q="${esc(o.nome)}" role="button" tabindex="0" title="Ver os gastos com ${esc(o.nome)}">
                <span class="souzax-pos">#${i + 1}</span>
                <span class="souzax-row-ic">${li(cat(o.cat).icon, { target: '.souzax-onde' })}</span>
                <span class="souzax-grow"><b>${esc(o.nome)}</b><small>${cat(o.cat).label} · ${o.qtd} vez${o.qtd === 1 ? '' : 'es'}</small>
                    <span class="souzax-track"><span class="souzax-fill" style="--souzax-c:${SOUZAX_RANK_COLORS[i % SOUZAX_RANK_COLORS.length]}" data-w="${o.total / max * 100}"></span></span></span>
                <span class="souzax-right"><b class="souzax-money">${fmt(o.total)}</b><small class="souzax-muted">${exp ? Math.round(o.total / exp * 100) : 0}%</small></span>
            </div>`).join('');
        return `<section class="souzax-card souzax-rise" style="--souzax-d:${delay}ms">
            <div class="souzax-card-head"><div><h3>Onde você mais gasta</h3><p>Por estabelecimento ou pessoa · ${periodLabel()}</p></div></div>
            ${top.length ? `<div class="souzax-onde-list">${rows}</div>` : emptyBlock('empty', 'Sem gastos no período', 'Quando houver gastos, mostro para onde o dinheiro foi.')}
        </section>`;
    }

    /* =========================================================
       Gastos fixos: o que se repete todo mês, achado nos lançamentos do banco
       ========================================================= */
    const SOUZAX_FIXOS_KEY = 'souzax:fixos2'; // só o hash dos nomes que você marcou ou escondeu: nem nomes nem valores
    /* FNV-1a 32 bits: guarda a escolha sem gravar o nome da loja ou da pessoa no navegador */
    const chaveFixo = id => { let h = 0x811c9dc5; for (const c of id) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
    const ymKey = (y, m) => `${y}-${String(m).padStart(2, '0')}`;
    /* Os últimos n meses fechados + o mês atual, do mais antigo para o atual */
    function monthsBack(n) {
        const out = [];
        for (let i = n; i >= 0; i--) {
            let m = souzaxNowM - i, y = souzaxNowY;
            while (m < 1) { m += 12; y--; }
            out.push({ y, m, k: ymKey(y, m) });
        }
        return out;
    }
    const median = a => {
        if (!a.length) return 0;
        const s = [...a].sort((x, y) => x - y), h = s.length >> 1;
        return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
    };
    const normNome = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
    /* Média por mês dos últimos 3 meses fechados */
    function mediaMensal(type) {
        const ks = monthsBack(3).slice(0, 3).map(o => o.k);
        return souzaxState.data.transactions.filter(t => t.type === type && ks.includes(t.date.slice(0, 7))).reduce((s, t) => s + t.amount, 0) / 3;
    }
    function fixosPrefs() {
        try {
            const o = JSON.parse(localStorage.getItem(SOUZAX_FIXOS_KEY) || '{}') || {};
            const ok = a => Array.isArray(a) ? a.filter(x => typeof x === 'string').slice(0, 200) : [];
            return { ocultos: ok(o.ocultos), marcados: ok(o.marcados) };
        } catch (e) { return { ocultos: [], marcados: [] }; }
    }
    function setFixoPref(id, lista) {
        const p = fixosPrefs(), k = chaveFixo(id);
        p.ocultos = p.ocultos.filter(x => x !== k);
        p.marcados = p.marcados.filter(x => x !== k);
        if (lista) p[lista].push(k);
        localStorage.setItem(SOUZAX_FIXOS_KEY, JSON.stringify(p));
    }
    /* Fixo = apareceu em 3+ dos últimos 6 meses, com valor parecido (±25%), poucas vezes por mês e ainda ativo.
       Parcelas ficam de fora: elas têm fim e aparecem na lista de parcelas. */
    function gastosFixos() {
        const meses = monthsBack(6), fechados = meses.slice(0, 6).map(o => o.k), atual = meses[6].k;
        const janela = new Set(meses.map(o => o.k));
        const prefs = fixosPrefs(), by = {};
        souzaxState.data.transactions.forEach(t => {
            if (t.type !== 'expense' || t.parcela) return;
            const k = t.date.slice(0, 7);
            if (!janela.has(k)) return;
            const id = normNome(t.destino || t.description);
            if (!id) return;
            const g = by[id] || (by[id] = { id, nome: t.destino || t.description, meses: {}, dias: [], cats: {}, contas: {}, ultima: '' });
            const mm = g.meses[k] || (g.meses[k] = { total: 0, n: 0 });
            mm.total += t.amount; mm.n++;
            g.dias.push(pd(t.date).d);
            g.cats[t.category] = (g.cats[t.category] || 0) + t.amount;
            g.contas[t.conta] = (g.contas[t.conta] || 0) + 1;
            if (t.date > g.ultima) { g.ultima = t.date; g.nome = t.destino || t.description; }
        });
        const hoje = new Date().getDate(), fixos = [], talvez = [];
        let ocultos = 0;
        Object.values(by).forEach(g => {
            const vistos = fechados.filter(k => g.meses[k]);
            const valores = vistos.map(k => g.meses[k].total);
            const med = median(valores.length ? valores : [g.meses[atual] ? g.meses[atual].total : 0]);
            const estaveis = valores.filter(v => Math.abs(v - med) <= Math.max(med * .25, 5)).length;
            const vezesMes = vistos.reduce((s, k) => s + g.meses[k].n, 0) / Math.max(1, vistos.length);
            const ativo = !!(g.meses[atual] || g.meses[fechados[5]] || g.meses[fechados[4]]);
            const auto = vistos.length >= 3 && estaveis / vistos.length >= .6 && vezesMes <= 3 && ativo;
            const k = chaveFixo(g.id);
            if (prefs.ocultos.includes(k)) { ocultos++; return; }
            const item = {
                id: g.id, nome: g.nome, valor: med, dia: Math.round(median(g.dias)), vistos: vistos.length, ultima: g.ultima,
                cat: Object.entries(g.cats).sort((a, b) => b[1] - a[1])[0][0],
                conta: (g.contas['Cartão'] || 0) > (g.contas.Conta || 0) ? 'Cartão' : 'Conta',
                pago: g.meses[atual] ? g.meses[atual].total : 0,
                marcado: prefs.marcados.includes(k), mapa: meses.map(o => !!g.meses[o.k])
            };
            item.status = item.pago > 0 ? 'pago' : hoje > item.dia + 3 ? 'atrasado' : 'previsto';
            if (auto || item.marcado) fixos.push(item);
            else if (ativo && vistos.length >= 3) talvez.push(item);
        });
        fixos.sort((a, b) => a.dia - b.dia || b.valor - a.valor);
        talvez.sort((a, b) => b.vistos - a.vistos || b.valor - a.valor);
        return { fixos, talvez: talvez.slice(0, 8), ocultos, meses };
    }
    /* Parcelas do cartão com data futura (vêm prontas do servidor, inclusive limite convertido em saldo) */
    const parcelasFuturas = () => [...souzaxState.bank.parcelas].sort((a, b) => a.date.localeCompare(b.date));

    function fixoRow(f, i, meses, talvez) {
        const badge = talvez ? `<span class="souzax-muted souzax-fixo-st">${f.vistos} de 6 meses</span>`
            : f.status === 'pago' ? `<span class="souzax-badge souzax-in">Pago · <span class="souzax-money">${fmt(f.pago)}</span></span>`
            : f.status === 'atrasado' ? `<span class="souzax-badge souzax-warn">Não caiu ainda</span>`
            : `<span class="souzax-badge">Previsto dia ${f.dia}</span>`;
        const dots = meses.map((o, n) => `<i class="${f.mapa[n] ? 'souzax-on' : ''}${n === meses.length - 1 ? ' souzax-cur' : ''}" title="${SOUZAX_MONTHS[o.m - 1]} ${o.y}${f.mapa[n] ? ': apareceu' : ': não apareceu'}"></i>`).join('');
        const btn = talvez
            ? `<button class="souzax-mini-btn" data-action="fixo-marcar" data-id="${esc(f.id)}" title="Passar a contar como gasto fixo">É fixo</button>`
            : `<button class="souzax-mini-btn" data-action="fixo-ocultar" data-id="${esc(f.id)}" title="Tirar da lista de gastos fixos">Não é fixo</button>`;
        return `<div class="souzax-fixo souzax-slide-l souzax-click" style="--souzax-d:${i * 35}ms" data-action="go-tx" data-type="expense" data-q="${esc(f.nome)}" role="button" tabindex="0" title="Ver os lançamentos de ${esc(f.nome)}">
            <span class="souzax-row-ic">${li(cat(f.cat).icon, { target: '.souzax-fixo' })}</span>
            <span class="souzax-grow"><b>${esc(f.nome)}</b>
                <small>${talvez ? 'apareceu com valores diferentes' : `todo dia ~${f.dia}`} · ${f.conta === 'Cartão' ? 'no cartão' : 'na conta'} · ${cat(f.cat).label}</small>
                <span class="souzax-meses" aria-label="Meses em que apareceu">${dots}</span></span>
            <span class="souzax-right"><b class="souzax-money">${fmt(f.valor)}</b>${badge}</span>
            ${btn}
        </div>`;
    }

    function viewFixos() {
        const { fixos, talvez, ocultos, meses } = gastosFixos();
        const total = fixos.reduce((s, f) => s + f.valor, 0);
        const pagos = fixos.filter(f => f.status === 'pago'), faltam = fixos.filter(f => f.status !== 'pago');
        const renda = mediaMensal('income');
        const parc = parcelasFuturas(), parcTotal = parc.reduce((s, t) => s + t.valor, 0);
        const emp = souzaxState.bank.emprestimos.filter(l => l.restante > .009);
        const carregando = souzaxState.bank.status === 'loading' && !souzaxState.data.transactions.length;
        const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
        const kpis = [
            { key: 'fxTot', label: 'Fixos por mês', icon: 'calendar', value: total, sub: renda > 0 ? `${Math.round(total / renda * 100)}% do que entra por mês (média de 3 meses)` : plural(fixos.length, 'conta que se repete', 'contas que se repetem') },
            { key: 'fxPago', label: `Já pagos em ${SOUZAX_MONTHS[souzaxNowM - 1].toLowerCase()}`, icon: 'check', value: pagos.reduce((s, f) => s + f.pago, 0), sub: `${pagos.length} de ${fixos.length} contas` },
            { key: 'fxFalta', label: 'Ainda faltam', icon: 'clock', value: faltam.reduce((s, f) => s + f.valor, 0), sub: faltam.length ? `${plural(faltam.length, 'conta', 'contas')} pelo valor de costume` : 'tudo pago neste mês' }
        ];
        const lista = fixos.map((f, i) => fixoRow(f, i, meses, false)).join('');
        return {
            html: `<div class="souzax-page">
                <div class="souzax-grid souzax-grid-3" style="gap:16px">${kpis.map((k, i) => `
                    <div class="souzax-card souzax-kpi souzax-rise" style="--souzax-d:${i * 60}ms">
                        <div class="souzax-kpi-top"><span>${k.label}</span><div class="souzax-kpi-ic">${li(k.icon, { target: '.souzax-kpi', size: 18 })}</div></div>
                        <div class="souzax-kpi-val"><b class="souzax-money souzax-num" id="souzax-kpi-${k.key}">${fmt(souzaxMemo['kpi-' + k.key] || 0)}</b></div>
                        <small>${k.sub}</small>
                    </div>`).join('')}</div>
                <section class="souzax-card souzax-rise" style="--souzax-d:120ms">
                    <div class="souzax-card-head"><div><h3>Contas que vêm todo mês</h3><p>Achadas nos últimos 6 meses do banco · em ordem de dia</p></div>
                        ${ocultos ? `<button class="souzax-link-btn" data-action="fixo-reset">${plural(ocultos, 'escondido', 'escondidos')} · mostrar</button>` : ''}</div>
                    ${carregando ? `<p class="souzax-muted">Buscando no banco…</p>` : fixos.length ? `<div class="souzax-fixo-list">${lista}</div>`
                        : emptyBlock('empty', 'Nenhum gasto fixo encontrado', 'Quando a mesma conta aparecer em 3 meses com valor parecido, ela entra aqui.')}
                </section>
                ${talvez.length ? `<section class="souzax-card souzax-rise" style="--souzax-d:180ms">
                    <div class="souzax-card-head"><div><h3>Talvez sejam fixos</h3><p>Aparecem quase todo mês, mas o valor muda. Marque os que são contas do mês.</p></div></div>
                    <div class="souzax-fixo-list">${talvez.map((f, i) => fixoRow(f, i, meses, true)).join('')}</div>
                </section>` : ''}
                ${parc.length || emp.length ? `<section class="souzax-card souzax-rise" style="--souzax-d:240ms">
                    <div class="souzax-card-head"><div><h3>Parcelas que ainda vão cair</h3><p>Compras parceladas no cartão e empréstimos em aberto</p></div>
                        ${parc.length ? `<span class="souzax-right"><b class="souzax-money">${fmt(parcTotal)}</b></span>` : ''}</div>
                    <div class="souzax-fixo-list">
                        ${parc.map((t, i) => `<div class="souzax-fixo souzax-slide-l" style="--souzax-d:${i * 35}ms">
                            <span class="souzax-row-ic">${li('layers', { target: '.souzax-fixo' })}</span>
                            <span class="souzax-grow"><b>${esc(t.descricao)}</b><small>parcela ${t.parcela} · ${ondeCai(t)} · cartão ${esc(t.banco)}</small></span>
                            <span class="souzax-right"><b class="souzax-money">${fmt(t.valor)}</b></span><span></span></div>`).join('')}
                        ${emp.map(l => `<div class="souzax-fixo souzax-slide-l souzax-click" data-action="go" data-route="dividas" role="button" tabindex="0" title="Simular a quitação">
                            <span class="souzax-row-ic">${li('equity', { target: '.souzax-fixo' })}</span>
                            <span class="souzax-grow"><b>${esc(l.nome)}</b><small>${plural(l.parcelasRestantes, 'parcela restante', 'parcelas restantes')} · ${esc(l.banco)}</small></span>
                            <span class="souzax-right"><b class="souzax-money">${fmt(l.parcela)}</b><small class="souzax-muted">por mês</small></span><span></span></div>`).join('')}
                    </div>
                </section>` : ''}
            </div>`,
            after() {
                kpis.forEach(k => countTo($('#souzax-kpi-' + k.key), 'kpi-' + k.key, k.value));
            }
        };
    }

    /* =========================================================
       Dívidas: o que você deve hoje + simulador de quitação
       ========================================================= */
    const SOUZAX_SIM_KEY = 'souzax:simulacao'; // só os números digitados no simulador
    const SOUZAX_TAXAS_CARTAO = [[0, 'Sem juros'], [9, 'Parcelar fatura'], [15, 'Rotativo']];
    function dividas() {
        const b = souzaxState.bank, out = [];
        b.contas.filter(c => c.tipo === 'cartao').forEach(c => {
            const usado = Number(c.saldo) > 0 ? Number(c.saldo) : (c.limite != null && c.disponivel != null ? c.limite - c.disponivel : 0);
            if (usado > .009) out.push({
                id: 'cartao-' + (c.final || '0'), tipo: 'cartao', nome: c.nome + (c.final ? ` · final ${c.final}` : ''), banco: c.banco,
                saldo: usado, taxa: 9, minimo: c.fatura ? c.fatura.minimo : null, vence: c.fatura ? c.fatura.venceEm : null
            });
        });
        b.emprestimos.filter(l => l.restante > .009).forEach((l, i) => out.push({
            id: `emp-${i}-${normNome(l.nome).replace(/ /g, '-')}`, tipo: 'emprestimo', nome: l.nome, banco: l.banco,
            saldo: l.restante, taxa: l.taxaMes ?? 5, parcela: l.parcela || 0, restantes: l.parcelasRestantes, atrasadas: l.atrasadas
        }));
        return out;
    }
    function simPrefs() {
        try { const o = JSON.parse(localStorage.getItem(SOUZAX_SIM_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; }
        catch (e) { return {}; }
    }
    /* Mês a mês: aplica os juros, paga as parcelas dos empréstimos e põe o resto na dívida da vez
       (maior juros primeiro ou menor dívida primeiro). Para em 50 anos ou quando a dívida não diminui. */
    function simular(lista, pagamento, extra, estrategia) {
        const ds = lista.map(d => ({ ...d, s: d.saldo, r: Math.max(0, d.taxa) / 100 }));
        const falta = () => ds.reduce((s, d) => s + Math.max(0, d.s), 0);
        const rows = [];
        let juros = 0, pago = 0, nunca = false;
        const ordem = () => ds.filter(d => d.s > .005).sort(estrategia === 'menor' ? (a, b) => a.s - b.s : (a, b) => b.r - a.r || a.s - b.s);
        // valor extra: pago hoje, antes de correr juros
        let sobraExtra = extra;
        ordem().forEach(d => { const v = Math.min(d.s, sobraExtra); d.s -= v; sobraExtra -= v; });
        pago += extra - sobraExtra;
        const depois = falta();
        for (let m = 1; m <= 600 && falta() > .005; m++) {
            let jm = 0;
            ds.forEach(d => { if (d.s > .005) { const j = d.s * d.r; d.s += j; jm += j; } });
            const tem = pagamento;
            let caixa = tem;
            ds.filter(d => d.tipo === 'emprestimo' && d.s > .005 && d.parcela).forEach(d => { const v = Math.min(d.parcela, d.s, caixa); d.s -= v; caixa -= v; });
            ordem().forEach(d => { const v = Math.min(d.s, caixa); d.s -= v; caixa -= v; });
            const f = falta();
            juros += jm; pago += tem - caixa;
            rows.push({ m, pago: tem - caixa, juros: jm, falta: f });
            if (m >= 2 && f >= rows[m - 2].falta - .005) { nunca = true; break; }
        }
        return { rows, juros, pago, depois, inicio: depois, nunca: nunca || falta() > .005, meses: rows.length };
    }
    /* Menor valor por mês que quita em n meses */
    function pagamentoPara(lista, n, extra, estrategia) {
        let lo = 0, hi = lista.reduce((s, d) => s + d.saldo, 0) * 2 + 1;
        for (let i = 0; i < 40; i++) {
            const mid = (lo + hi) / 2, r = simular(lista, mid, extra, estrategia);
            if (!r.nunca && r.meses <= n) hi = mid; else lo = mid;
        }
        return Math.ceil(hi);
    }
    const mesDaParcela = m => { let mm = souzaxNowM + m, y = souzaxNowY; while (mm > 12) { mm -= 12; y++; } return { m: mm, y }; };
    const mesCurto = m => { const o = mesDaParcela(m); return `${SOUZAX_MONTHS_SHORT[o.m - 1]}/${String(o.y).slice(2)}`; };
    const mesLongo = m => { const o = mesDaParcela(m); return `${SOUZAX_MONTHS[o.m - 1].toLowerCase()} de ${o.y}`; };

    function simChart(el, base, alt) {
        if (!el) return;
        const W = Math.max(280, el.clientWidth), H = el.clientHeight || 240;
        const L = 46, R = 12, T = 12, B = 26, pw = W - L - R, ph = H - T - B;
        const serie = r => [r.inicio, ...r.rows.map(x => x.falta)];
        const a = serie(base), b = alt ? serie(alt) : [];
        const N = Math.max(a.length, b.length, 2);
        let max = Math.max(1, ...a, ...b);
        const step = niceStep(max / 4); max = Math.ceil(max / step) * step;
        const X = i => L + pw * i / (N - 1), Y = v => T + ph - v / max * ph;
        let grid = '';
        for (let v = 0; v <= max + 1e-9; v += step) grid += `<line class="souzax-gl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="souzax-tl" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmtK(v)}</text>`;
        const cada = Math.max(1, Math.ceil(N / Math.max(2, Math.floor(pw / 64))));
        let xl = '';
        for (let i = 0; i < N; i += cada) xl += `<text class="souzax-tl" x="${X(i)}" y="${H - 6}" text-anchor="middle">${i === 0 ? 'hoje' : mesCurto(i)}</text>`;
        const pa = smooth(a.map((v, i) => [X(i), Y(v)]));
        el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quanto você ainda deve mês a mês">
            <defs><linearGradient id="souzax-g-sim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SOUZAX_COLORS.accent}" stop-opacity=".28"/><stop offset="1" stop-color="${SOUZAX_COLORS.accent}" stop-opacity="0"/></linearGradient></defs>
            ${grid}${xl}
            <g class="souzax-reveal"><path d="${pa} L${X(a.length - 1)},${T + ph} L${X(0)},${T + ph}Z" fill="url(#souzax-g-sim)"/>
            ${b.length ? `<path class="souzax-ln" d="${smooth(b.map((v, i) => [X(i), Y(v)]))}" stroke="${SOUZAX_COLORS.success}" stroke-dasharray="6 5"/>` : ''}</g>
            <path class="souzax-ln souzax-draw" d="${pa}" stroke="${SOUZAX_COLORS.accent}" pathLength="1"/>
        </svg>`;
    }

    let souzaxSim = null; // estado do simulador enquanto a aba está aberta
    function paintSim() {
        const out = $('#souzax-sim-out');
        if (!out || !souzaxSim) return;
        const s = souzaxSim, lista = s.lista.filter(d => s.incluir[d.id] !== false).map(d => ({ ...d, taxa: s.taxas[d.id] ?? d.taxa }));
        try { localStorage.setItem(SOUZAX_SIM_KEY, JSON.stringify({ pagamento: s.pagamento, extra: s.extra, estrategia: s.estrategia, taxas: s.taxas, incluir: s.incluir })); } catch (e) { /* sem armazenamento */ }
        if (!lista.length) { out.innerHTML = `<p class="souzax-muted">Ligue pelo menos uma dívida para simular.</p>`; return; }
        const total = lista.reduce((t, d) => t + d.saldo, 0);
        const jurosMes = lista.reduce((t, d) => t + d.saldo * Math.max(0, d.taxa) / 100, 0);
        const parcelas = lista.filter(d => d.tipo === 'emprestimo').reduce((t, d) => t + Math.min(d.parcela || 0, d.saldo), 0);
        const kj = $('#souzax-kpi-dvJur'); if (kj) { kj.textContent = fmt(jurosMes); souzaxMemo['kpi-dvJur'] = jurosMes; }
        const r = simular(lista, s.pagamento, s.extra, s.estrategia);
        const em12 = r.depois > .005 ? pagamentoPara(lista, 12, s.extra, s.estrategia) : 0;
        paintAgora(total, r.depois, jurosMes, lista);
        let alt = null, dica = '';
        if (r.depois <= .005) {
            dica = `Com esse valor você quita tudo hoje.`;
        } else if (!s.pagamento) {
            dica = `Digite quanto você consegue pagar por mês para ver em quantos meses termina.`;
        } else if (r.nunca) {
            dica = `Com <b class="souzax-money">${fmt(s.pagamento)}</b> por mês a dívida não diminui: só de juros são <b class="souzax-money">${fmt(jurosMes)}</b> no primeiro mês. Para começar a reduzir, pague mais que isso.`;
        } else {
            alt = simular(lista, s.pagamento + 100, s.extra, s.estrategia);
            const menos = r.meses - alt.meses, economia = r.juros - alt.juros;
            dica = menos > 0 || economia > 1
                ? `Pagando <b class="souzax-money">${fmt(100)}</b> a mais por mês, você quita ${menos > 0 ? `<b>${menos} ${menos === 1 ? 'mês' : 'meses'} antes</b>` : 'no mesmo prazo'}${economia > 1 ? ` e deixa de pagar <b class="souzax-money">${fmt(economia)}</b> de juros` : ''}.`
                : '';
        }
        const resumo = r.depois <= .005
            ? `<div class="souzax-sim-sum"><small>Você quita</small><b>hoje</b></div>`
            : !s.pagamento
            ? `<div class="souzax-sim-sum souzax-sim-wait"><small>Pagando por mês</small><b>digite um valor</b></div>`
            : r.nunca
            ? `<div class="souzax-sim-sum souzax-sim-bad"><small>Com esse valor</small><b>a dívida não acaba</b></div>`
            : `<div class="souzax-sim-sum"><small>Você quita em</small><b>${r.meses} ${r.meses === 1 ? 'mês' : 'meses'}</b><span>última parcela em ${mesLongo(r.meses)}</span></div>`;
        out.innerHTML = `
            <div class="souzax-sim-top">
                ${resumo}
                <div class="souzax-sim-nums">
                    <div><small>Juros que você paga</small><b class="souzax-money">${r.nunca && r.depois > .005 ? '—' : fmt(r.juros)}</b></div>
                    <div><small>Total pago</small><b class="souzax-money">${r.nunca && r.depois > .005 ? '—' : fmt(r.pago)}</b></div>
                    ${em12 ? `<div><small>Para quitar em 12 meses</small><b class="souzax-money">${fmt(em12)}</b><span>por mês</span></div>` : ''}
                </div>
            </div>
            ${s.pagamento && parcelas > s.pagamento ? `<p class="souzax-sim-warn">O valor não cobre as parcelas dos empréstimos (<span class="souzax-money">${fmt(parcelas)}</span> por mês).</p>` : ''}
            ${dica ? `<p class="souzax-sim-tip">${dica}</p>` : ''}
            ${r.rows.length && !(r.nunca && !s.pagamento) ? `<div class="souzax-legend" style="margin:8px 0 4px"><span><i style="--souzax-c:${SOUZAX_COLORS.accent}"></i>Quanto ainda deve</span>${alt ? `<span><i style="--souzax-c:${SOUZAX_COLORS.success}"></i>Pagando ${fmt(s.pagamento + 100)}</span>` : ''}</div>
            <div class="souzax-chart" id="souzax-sim-chart" style="height:240px"></div>` : ''}
            ${r.rows.length && !r.nunca ? `<details class="souzax-sim-det"><summary>Ver mês a mês</summary>
                <div class="souzax-sim-table"><table class="souzax-table"><thead><tr><th>Mês</th><th class="souzax-r">Você paga</th><th class="souzax-r">Juros</th><th class="souzax-r">Ainda deve</th></tr></thead>
                <tbody>${r.rows.slice(0, 120).map(x => `<tr><td>${mesCurto(x.m)}</td><td class="souzax-r souzax-mono souzax-money">${fmt(x.pago)}</td><td class="souzax-r souzax-mono souzax-money">${fmt(x.juros)}</td><td class="souzax-r souzax-mono souzax-money">${fmt(x.falta)}</td></tr>`).join('')}</tbody></table></div>
            </details>` : ''}`;
        const draw = () => simChart($('#souzax-sim-chart'), r, alt);
        draw();
        souzaxState.redraw = draw;
    }

    /* Pagar agora: digitou um valor, vê na hora quanto fica devendo */
    function paintAgora(total, depois, jurosMes, lista) {
        const box = $('#souzax-agora-out');
        if (!box) return;
        const pago = total - depois, perc = total > 0 ? pago / total * 100 : 0;
        const jurosDepois = jurosMes * (total > 0 ? depois / total : 0);
        const kt = $('#souzax-kpi-dvTot');
        const sub = kt && kt.closest('.souzax-kpi').querySelector('small');
        if (sub) sub.innerHTML = pago > .005 ? `depois de pagar <span class="souzax-money">${fmt(pago)}</span>: <b class="souzax-money">${fmt(depois)}</b>` : `${lista.length} dívida${lista.length === 1 ? '' : 's'} no banco`;
        box.innerHTML = pago > .005 ? `
            <div class="souzax-agora-res">
                <div><small>Você deve</small><b class="souzax-money">${fmt(total)}</b></div>
                <span class="souzax-agora-op">−</span>
                <div><small>Pagando agora</small><b class="souzax-money" style="color:${SOUZAX_COLORS.success}">${fmt(pago)}</b></div>
                <span class="souzax-agora-op">=</span>
                <div class="souzax-agora-fica"><small>${depois > .005 ? 'Fica devendo' : 'Dívida quitada'}</small><b class="souzax-money">${fmt(depois)}</b></div>
            </div>
            <div class="souzax-track" style="margin-top:14px"><div class="souzax-fill" style="--souzax-c:${SOUZAX_COLORS.success};width:${perc}%"></div></div>
            <p class="souzax-agora-nota">Abate <b>${perc.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%</b> da dívida${jurosMes - jurosDepois > .005 ? ` · os juros do mês caem <b class="souzax-money">${fmt(jurosMes - jurosDepois)}</b>` : ''}.</p>`
            : `<p class="souzax-agora-nota">Digite um valor (um freela, um dinheiro extra) e veja na hora quanto fica a dívida.</p>`;
    }

    function dividaRow(d, i) {
        const s = souzaxSim, on = s.incluir[d.id] !== false, taxa = s.taxas[d.id] ?? d.taxa;
        const info = d.tipo === 'cartao'
            ? `${esc(d.banco)}${d.vence ? ` · fatura vence ${fmtDate(d.vence)}` : ''}${d.minimo ? ` · mínimo <span class="souzax-money">${fmt(d.minimo)}</span>` : ''}`
            : `${esc(d.banco)} · parcela <span class="souzax-money">${fmt(d.parcela)}</span> · ${d.restantes} restante${d.restantes === 1 ? '' : 's'}${d.atrasadas ? ` · <b style="color:${SOUZAX_COLORS.danger}">${d.atrasadas} atrasada${d.atrasadas === 1 ? '' : 's'}</b>` : ''}`;
        return `<div class="souzax-divida souzax-slide-l${on ? '' : ' souzax-off'}" style="--souzax-d:${i * 50}ms">
            <div class="souzax-divida-top">
                <span class="souzax-row-ic">${li(d.tipo === 'cartao' ? 'coin' : 'equity', { target: '.souzax-divida' })}</span>
                <span class="souzax-grow"><b>${esc(d.nome)}</b><small>${info}</small></span>
                <b class="souzax-money souzax-mono">${fmt(d.saldo)}</b>
                <button class="souzax-switch ${on ? 'souzax-on' : ''}" data-action="sim-incluir" data-id="${esc(d.id)}" aria-label="Incluir ${esc(d.nome)} na simulação" aria-pressed="${on}"></button>
            </div>
            <div class="souzax-divida-taxa">
                <label for="souzax-taxa-${i}">Juros ao mês</label>
                <div class="souzax-money-input souzax-rate"><input id="souzax-taxa-${i}" data-id="${esc(d.id)}" inputmode="decimal" autocomplete="off" value="${String(taxa).replace('.', ',')}"><span>%</span></div>
                ${d.tipo === 'cartao' ? `<div class="souzax-chips">${SOUZAX_TAXAS_CARTAO.map(([v, l]) => `<button data-action="sim-taxa" data-id="${esc(d.id)}" data-v="${v}" class="${Number(taxa) === v ? 'souzax-on' : ''}">${l}${v ? ` ~${v}%` : ''}</button>`).join('')}</div>`
                    : `<small class="souzax-muted">taxa do contrato</small>`}
            </div>
        </div>`;
    }

    function viewDividas() {
        const lista = dividas(), p = simPrefs();
        const quitados = souzaxState.bank.emprestimos.filter(l => l.restante <= .009);
        const total = lista.reduce((s, d) => s + d.saldo, 0);
        const sobra = mediaMensal('income') - mediaMensal('expense');
        const num = (v, d) => Number.isFinite(Number(v)) && Number(v) >= 0 ? Number(v) : d;
        // ponto de partida: o valor que quita em 12 meses com as taxas padrão (arredondado para cima de 50 em 50)
        const sugestao = lista.length ? Math.ceil(pagamentoPara(lista, 12, 0, 'juros') / 50) * 50 : 0;
        const taxas = {}, incluir = {};
        lista.forEach(d => {
            const t = p.taxas && p.taxas[d.id];
            if (Number.isFinite(Number(t)) && t !== null) taxas[d.id] = Math.min(30, Math.max(0, Number(t)));
            if (p.incluir && p.incluir[d.id] === false) incluir[d.id] = false;
        });
        souzaxSim = { lista, pagamento: num(p.pagamento, sugestao), extra: num(p.extra, 0), estrategia: p.estrategia === 'menor' ? 'menor' : 'juros', taxas, incluir };
        const jurosMes = lista.reduce((s, d) => s + d.saldo * (taxas[d.id] ?? d.taxa) / 100, 0);
        const carregando = souzaxState.bank.status === 'loading' && !lista.length;
        const kpis = [
            { key: 'dvTot', label: 'Você deve hoje', icon: 'equity', value: total, sub: lista.length ? `${lista.length} dívida${lista.length === 1 ? '' : 's'} no banco` : 'nenhuma dívida no banco' },
            { key: 'dvJur', label: 'Juros por mês', icon: 'clock', value: jurosMes, sub: 'estimado com as taxas abaixo' },
            { key: 'dvSob', label: 'Sobra média por mês', icon: 'coin', value: sobra, sub: 'entrou − saiu, média de 3 meses' }
        ];
        return {
            html: `<div class="souzax-page">
                <div class="souzax-grid souzax-grid-3" style="gap:16px">${kpis.map((k, i) => `
                    <div class="souzax-card souzax-kpi souzax-rise" style="--souzax-d:${i * 60}ms">
                        <div class="souzax-kpi-top"><span>${k.label}</span><div class="souzax-kpi-ic">${li(k.icon, { target: '.souzax-kpi', size: 18 })}</div></div>
                        <div class="souzax-kpi-val"><b class="souzax-money souzax-num" id="souzax-kpi-${k.key}" ${k.key === 'dvSob' && sobra < 0 ? `style="color:${SOUZAX_COLORS.danger}"` : ''}>${fmt(souzaxMemo['kpi-' + k.key] || 0)}</b></div>
                        <small>${k.sub}</small>
                    </div>`).join('')}</div>
                ${carregando ? `<section class="souzax-card"><p class="souzax-muted">Buscando no banco…</p></section>`
                : !lista.length ? `<section class="souzax-card souzax-rise">${emptyBlock('empty', 'Nenhuma dívida em aberto', 'Cartão sem saldo devedor e nenhum empréstimo em aberto no banco.')}</section>`
                : `<section class="souzax-card souzax-rise souzax-agora" style="--souzax-d:100ms">
                    <div class="souzax-agora-in">
                        <div class="souzax-card-head" style="margin-bottom:12px"><div><h3>Pagar agora</h3><p>Quanto você tem para abater hoje?</p></div></div>
                        <div class="souzax-money-input souzax-agora-input"><span>R$</span><input id="souzax-sim-extra" inputmode="numeric" autocomplete="off" placeholder="0,00" aria-label="Valor para pagar agora"></div>
                        <div class="souzax-chips" style="margin-top:10px">${[50, 100, 200, 500].map(v => `<button data-action="sim-somar" data-v="${v}">+ ${fmt(v).replace(',00', '')}</button>`).join('')}<button data-action="sim-somar" data-v="0">Limpar</button></div>
                    </div>
                    <div id="souzax-agora-out" class="souzax-agora-out"></div>
                </section>
                <div class="souzax-grid souzax-grid-sim">
                    <section class="souzax-card souzax-rise" style="--souzax-d:120ms">
                        <div class="souzax-card-head"><div><h3>Suas dívidas</h3><p>Do banco. Ajuste os juros se a sua taxa for outra.</p></div></div>
                        <div class="souzax-divida-list">${lista.map(dividaRow).join('')}</div>
                        <div class="souzax-sim-inputs">
                            <div class="souzax-field"><label for="souzax-sim-pag">Quanto você consegue pagar por mês</label>
                                <div class="souzax-money-input"><span>R$</span><input id="souzax-sim-pag" inputmode="numeric" autocomplete="off"></div>
                                <small class="souzax-muted">${sobra > 0 ? `sua sobra média é <span class="souzax-money">${fmt(sobra)}</span>` : 'nos últimos meses saiu mais do que entrou'}</small></div>
                            <div class="souzax-field" style="margin:0"><label>Qual dívida pagar primeiro</label>
                                <div class="souzax-range" role="group" aria-label="Ordem de pagamento">
                                    <button data-action="sim-estrategia" data-v="juros" class="${souzaxSim.estrategia === 'juros' ? 'souzax-on' : ''}">Maior juros</button>
                                    <button data-action="sim-estrategia" data-v="menor" class="${souzaxSim.estrategia === 'menor' ? 'souzax-on' : ''}">Menor dívida</button></div></div>
                        </div>
                    </section>
                    <section class="souzax-card souzax-rise" style="--souzax-d:180ms">
                        <div class="souzax-card-head"><div><h3>Simulação mês a mês</h3><p>Pagando todo mês a partir de ${mesLongo(1)}</p></div></div>
                        <div id="souzax-sim-out"></div>
                        <p class="souzax-credits" style="margin-top:16px">Estimativa: juros compostos ao mês sobre o saldo, sem novas compras. O valor exato de quitação é o que o banco mostra.</p>
                    </section>
                </div>`}
                ${quitados.length ? `<section class="souzax-card souzax-rise" style="--souzax-d:240ms">
                    <div class="souzax-card-head"><div><h3>Já quitados</h3><p>Empréstimos que você terminou de pagar</p></div></div>
                    ${quitados.map(l => `<div class="souzax-fixo"><span class="souzax-row-ic">${li('check', { target: '.souzax-fixo' })}</span>
                        <span class="souzax-grow"><b>${esc(l.nome)}</b><small>${esc(l.banco)} · ${l.parcelasPagas} de ${l.parcelasTotal} parcelas${l.terminaEm ? ` · terminou em ${fmtDate(l.terminaEm)}` : ''}</small></span>
                        <span class="souzax-right"><b class="souzax-money">${fmt(l.contratado)}</b><small class="souzax-muted">contratado</small></span><span class="souzax-badge souzax-in">Quitado</span></div>`).join('')}
                </section>` : ''}
            </div>`,
            after() {
                kpis.forEach(k => countTo($('#souzax-kpi-' + k.key), 'kpi-' + k.key, k.value));
                if (!lista.length) return;
                const pag = $('#souzax-sim-pag'), extra = $('#souzax-sim-extra');
                setMoney(pag, souzaxSim.pagamento); setMoney(extra, souzaxSim.extra);
                pag.addEventListener('input', () => { maskMoney(pag); souzaxSim.pagamento = moneyOf(pag); paintSim(); });
                extra.addEventListener('input', () => { maskMoney(extra); souzaxSim.extra = moneyOf(extra); paintSim(); });
                $$('.souzax-rate input').forEach(inp => inp.addEventListener('input', () => {
                    inp.value = inp.value.replace(/[^\d,.]/g, '').slice(0, 6);
                    const v = Number(inp.value.replace(',', '.'));
                    if (!Number.isFinite(v)) return;
                    souzaxSim.taxas[inp.dataset.id] = Math.min(30, Math.max(0, v));
                    $$(`[data-action="sim-taxa"][data-id="${CSS.escape(inp.dataset.id)}"]`).forEach(b => b.classList.toggle('souzax-on', Number(b.dataset.v) === souzaxSim.taxas[inp.dataset.id]));
                    paintSim();
                }));
                paintSim();
            }
        };
    }

    /* =========================================================
       Dados do banco (api/banco.php → Pluggy/MeuPluggy), só leitura
       ========================================================= */
    const SOUZAX_BANK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>';
    function bankBadge(x) {
        const onde = x.conta ? ` (${x.conta})` : '';
        return `<span class="souzax-badge souzax-bank" title="Veio do ${esc(x.banco)}${onde} · só leitura">${SOUZAX_BANK_ICON}${esc(x.banco)}</span>`;
    }
    /* Confere o que veio do servidor antes de usar */
    function bankTx(list) {
        return (Array.isArray(list) ? list : [])
            .filter(t => t && (t.type === 'income' || t.type === 'expense') && okDate(t.date) && Number(t.amount) > 0)
            .map(t => ({
                id: 'b:' + String(t.id).replace(/^b:/, '').slice(0, 80), bank: true,
                banco: String(t.banco || 'Banco').slice(0, 40), conta: t.conta === 'Cartão' ? 'Cartão' : 'Conta',
                type: t.type, date: t.date, description: String(t.description || '').slice(0, 120),
                category: SOUZAX_CATEGORIES[t.category] ? t.category : 'outros', amount: Number(t.amount),
                parcela: /^\d+\/\d+$/.test(t.parcela || '') ? t.parcela : null, pendente: !!t.pendente,
                destino: String(t.destino || '').slice(0, 80)
            }));
    }
    function bankInv(list) {
        return (Array.isArray(list) ? list : [])
            .filter(i => i && okDate(i.date) && Number.isFinite(Number(i.initialAmount)) && Number.isFinite(Number(i.currentAmount)))
            .map(i => ({
                id: 'b:' + String(i.id).replace(/^b:/, '').slice(0, 80), bank: true, banco: String(i.banco || 'Banco').slice(0, 40),
                name: String(i.name || '').slice(0, 120), type: SOUZAX_INVEST_TYPES[i.type] ? i.type : 'outros',
                date: i.date, initialAmount: Number(i.initialAmount), currentAmount: Number(i.currentAmount)
            }));
    }
    function bankLoans(list) {
        const n = v => Number.isFinite(Number(v)) ? Number(v) : 0;
        return (Array.isArray(list) ? list : []).filter(l => l && Number.isFinite(Number(l.restante))).map(l => ({
            banco: String(l.banco || 'Banco').slice(0, 40), nome: String(l.nome || 'Empréstimo').slice(0, 60),
            contratado: n(l.contratado), terminaEm: okDate(l.terminaEm) ? l.terminaEm : null,
            restante: Math.max(0, n(l.restante)), parcela: Math.max(0, n(l.parcela)),
            parcelasRestantes: n(l.parcelasRestantes), parcelasPagas: n(l.parcelasPagas), parcelasTotal: n(l.parcelasTotal), atrasadas: n(l.atrasadas),
            taxaMes: l.taxaMes == null || !Number.isFinite(Number(l.taxaMes)) ? null : Math.min(30, Math.max(0, Number(l.taxaMes)))
        }));
    }
    /* Junta os dados do banco aos manuais (os do banco nunca são salvos no navegador) */
    function mergeBank() {
        const b = souzaxState.bank;
        souzaxState.data.transactions = souzaxState.data.transactions.filter(t => !t.bank).concat(b.tx);
        souzaxState.data.investments = souzaxState.data.investments.filter(i => !i.bank).concat(b.inv);
    }
    async function loadBank(force) {
        if (location.protocol === 'file:') return; // aberto sem servidor: só dados manuais
        const b = souzaxState.bank;
        b.status = 'loading'; paintBankBox();
        try {
            const r = await fetch('api/banco.php' + (force ? '?atualizar=1' : ''), { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } });
            if (r.status === 401) { location.href = 'login.php'; return; }
            const j = await r.json().catch(() => null);
            if (!j || !j.ok) throw new Error((j && j.erro) || 'Não foi possível ler os dados do banco.');
            Object.assign(b, {
                status: 'ok', erro: '', geradoEm: j.geradoEm || null,
                itens: Array.isArray(j.itens) ? j.itens : [], contas: Array.isArray(j.contas) ? j.contas : [],
                tx: bankTx(j.transacoes), inv: bankInv(j.investimentos), emprestimos: bankLoans(j.emprestimos),
                parcelas: (Array.isArray(j.parcelasFuturas) ? j.parcelasFuturas : [])
                    .filter(x => x && okDate(x.date) && Number(x.valor) > 0 && /^\d+\/\d+$/.test(x.parcela || ''))
                    .map(x => ({ banco: String(x.banco || 'Banco').slice(0, 40), date: x.date, vence: okDate(x.vence) ? x.vence : null, atual: x.atual === true, descricao: String(x.descricao || '').slice(0, 80), parcela: x.parcela, valor: Number(x.valor) })),
                saldoMensal: Object.fromEntries(Object.entries(j.saldoMensal || {}).filter(([k, v]) => /^\d{4}-\d{2}$/.test(k) && Number.isFinite(Number(v))).map(([k, v]) => [k, Number(v)]))
            });
            mergeBank();
            refresh();
            if (force) toast('Dados do banco atualizados');
        } catch (e) {
            b.status = 'error'; b.erro = e.message;
            paintBankBox();
            if (force) toast(b.erro, 'error');
        }
    }
    const fmtDateTime = iso => { const d = new Date(iso); return isNaN(d) ? '—' : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); };
    function bankBoxHTML() {
        const b = souzaxState.bank;
        const st = { ok: ['souzax-ok', 'Conectado'], loading: ['souzax-load', 'Buscando dados do banco…'], error: ['souzax-err', b.erro || 'Erro'], off: ['', 'Sem conexão'] }[b.status];
        const item = b.itens[0];
        const accs = b.contas.map(c => c.tipo === 'cartao'
            ? `<div class="souzax-bank-acc"><div><b>${esc(c.nome)}${c.final ? ` · final ${esc(c.final)}` : ''}</b><small>${esc(c.banco)}${c.fatura ? ` · fatura aberta <span class="souzax-money">${fmt(c.fatura.aberta)}</span>` : ''}${c.limite != null ? ` · limite <span class="souzax-money">${fmt(c.limite)}</span>` : ''}</small></div><b class="souzax-money souzax-mono" style="color:${SOUZAX_COLORS.danger}">${fmt(c.saldo)}</b></div>`
            : `<div class="souzax-bank-acc"><div><b>${esc(c.nome)}</b><small>${esc(c.banco)}${c.guardado > 0 ? ' · rendendo automaticamente' : ''}</small></div><b class="souzax-money souzax-mono">${fmt(c.saldo)}</b></div>`).join('');
        return `<div class="souzax-card-head"><div><h3>Conexão bancária</h3><p>Dados reais via Pluggy (MeuPluggy), só leitura</p></div>
                <span class="souzax-bank-status ${st[0]}"><i></i>${esc(st[1])}</span></div>
            ${accs ? `<div class="souzax-bank-accs">${accs}</div>` : ''}
            ${item ? `<p class="souzax-credits" style="margin-top:12px">Banco atualizado em ${fmtDateTime(item.atualizadoEm)} · ${b.tx.length} lançamentos importados${item.consentimentoAte ? ` · autorização vale até ${fmtDateTime(item.consentimentoAte).split(' ')[0].replace(',', '')}` : ''}</p>` : ''}
            <div class="souzax-bank-actions">
                <button class="souzax-btn souzax-btn-ghost" data-action="bank-refresh" ${b.status === 'loading' ? 'disabled' : ''}>${li('refresh', { size: 18, target: '.souzax-btn' })}Atualizar agora</button>
                <button class="souzax-btn souzax-btn-ghost" data-action="logout">Sair</button>
            </div>`;
    }
    function paintBankBox() {
        const box = $('#souzax-bank-box');
        if (box) box.innerHTML = bankBoxHTML();
    }
    /* Sair: POST com o token da página, para um link de fora não conseguir deslogar */
    function logout() {
        const f = document.createElement('form');
        f.method = 'post'; f.action = 'sair.php';
        const i = document.createElement('input');
        i.type = 'hidden'; i.name = 'csrf'; i.value = ($('meta[name="souzax-csrf"]') || {}).content || '';
        f.appendChild(i); document.body.appendChild(f); f.submit();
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
        'close-modal': () => { if (souzaxConfirmResolve) souzaxConfirmResolve(false); else closeModal(); },
        'tx-type': el => { souzaxState.txType = el.dataset.v; souzaxState.txLimit = 40; $$('#souzax-tx-seg button').forEach(b => b.classList.toggle('souzax-on', b === el)); placePill($('#souzax-tx-seg')); renderTxTable(); },
        'tx-more': () => { souzaxState.txLimit += 40; renderTxTable(); },
        'trend-range': el => { souzaxState.trendRange = Number(el.dataset.n); $$('[data-action="trend-range"]').forEach(b => b.classList.toggle('souzax-on', b === el)); souzaxState.redraw && souzaxState.redraw(); },
        'bar-range': el => { souzaxState.barRange = Number(el.dataset.n); souzaxState.barSel = null; $$('[data-action="bar-range"]').forEach(b => b.classList.toggle('souzax-on', b === el)); souzaxState.redraw && souzaxState.redraw(); },
        'onb-open': openOnb,
        'onb-next': () => { if (souzaxOnbStep < SOUZAX_ONBOARDING.length - 1) { souzaxOnbStep++; paintOnb(); } else endOnb(); },
        'onb-skip': endOnb,
        'bank-refresh': () => loadBank(true),
        'go-tx': el => {
            souzaxState.txType = el.dataset.type || 'all';
            souzaxState.txCat = el.dataset.cat || '';
            souzaxState.txConta = el.dataset.conta || 'all';
            souzaxState.search = el.dataset.q || ''; $('#souzax-global-search').value = souzaxState.search;
            souzaxState.txLimit = 40;
            goTo('lancamentos');
        },
        'logout': logout,
        'fixo-ocultar': el => { setFixoPref(el.dataset.id, 'ocultos'); renderView(); toast('Tirado dos gastos fixos'); },
        'fixo-marcar': el => { setFixoPref(el.dataset.id, 'marcados'); renderView(); toast('Agora conta como gasto fixo'); },
        'fixo-reset': () => { const p = fixosPrefs(); p.ocultos = []; localStorage.setItem(SOUZAX_FIXOS_KEY, JSON.stringify(p)); renderView(); },
        'sim-incluir': el => {
            if (!souzaxSim) return;
            const id = el.dataset.id, on = souzaxSim.incluir[id] === false;
            souzaxSim.incluir = Object.fromEntries(Object.entries(souzaxSim.incluir).filter(([k]) => k !== id));
            if (!on) souzaxSim.incluir[id] = false;
            el.classList.toggle('souzax-on', on); el.setAttribute('aria-pressed', on);
            el.closest('.souzax-divida').classList.toggle('souzax-off', !on);
            paintSim();
        },
        'sim-taxa': el => {
            if (!souzaxSim) return;
            const v = Number(el.dataset.v);
            souzaxSim.taxas[el.dataset.id] = v;
            $$(`[data-action="sim-taxa"][data-id="${CSS.escape(el.dataset.id)}"]`).forEach(b => b.classList.toggle('souzax-on', b === el));
            const inp = $(`.souzax-rate input[data-id="${CSS.escape(el.dataset.id)}"]`); if (inp) inp.value = String(v).replace('.', ',');
            paintSim();
        },
        'sim-somar': el => {
            const inp = $('#souzax-sim-extra');
            if (!inp || !souzaxSim) return;
            const v = Number(el.dataset.v);
            souzaxSim.extra = v ? Math.round((souzaxSim.extra + v) * 100) / 100 : 0;
            setMoney(inp, souzaxSim.extra);
            paintSim();
        },
        'sim-estrategia': el => {
            if (!souzaxSim) return;
            souzaxSim.estrategia = el.dataset.v === 'menor' ? 'menor' : 'juros';
            $$('[data-action="sim-estrategia"]').forEach(b => b.classList.toggle('souzax-on', b === el));
            paintSim();
        }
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
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-action]')) { e.preventDefault(); e.target.click(); return; }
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
        }, 200);
    });

    function bindForms() {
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
        loadBank();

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
