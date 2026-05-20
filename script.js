(function() {
    'use strict';

    const INCOME_CATEGORIES = {
        'salary': { label: '工资', icon: '💰' },
        'gift': { label: '红包', icon: '🎁' },
        'parttime': { label: '兼职', icon: '💼' },
        'invest': { label: '投资收益', icon: '📈' },
        'bonus': { label: '奖金', icon: '🎉' },
        'other_income': { label: '其他收入', icon: '🍀' }
    };

    const EXPENSE_CATEGORIES = {
        'food': { label: '餐饮', icon: '🍔' },
        'shopping': { label: '购物', icon: '🛍️' },
        'transport': { label: '交通', icon: '🚗' },
        'housing': { label: '居住', icon: '🏠' },
        'entertainment': { label: '娱乐', icon: '🎮' },
        'study': { label: '学习', icon: '📚' },
        'medical': { label: '医疗', icon: '🏥' },
        'pet': { label: '宠物', icon: '🐱' },
        'other_expense': { label: '其他支出', icon: '🌸' }
    };

    const CHART_COLORS = [
        '#ff6b9d', '#b967ff', '#00d4ff', '#00ff9d',
        '#ffe600', '#ff8c42', '#ff4d6d', '#6a4c93', '#52b788'
    ];

    const STORAGE_KEY = 'cute_bookkeeping_data';
    const THEME_KEY = 'cute_bookkeeping_theme';

    /* ============================================================
       Utilities
       ============================================================ */
    function getTransactions() {
        try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) : []; }
        catch { return []; }
    }

    function saveTransactions(list) { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

    function generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

    function formatMoney(num) {
        const n = parseFloat(num) || 0;
        return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function formatDateCN(dateStr) {
        const d = new Date(dateStr + 'T00:00:00');
        const week = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${week[d.getDay()]}`;
    }

    function getCategoryInfo(type, key) {
        const map = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        return map[key] || { label: key, icon: '💬' };
    }

    function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.remove('hidden');
        setTimeout(() => toast.classList.add('hidden'), 2500);
    }

    /* ============================================================
       Particle System
       ============================================================ */
    class ParticleSystem {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.particles = [];
            this.shapes = ['heart', 'star', 'circle', 'diamond'];
            this.resize();
            this.init();
            window.addEventListener('resize', () => this.resize());
            this.animate();
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        init() {
            const count = window.innerWidth < 768 ? 30 : 60;
            for (let i = 0; i < count; i++) this.particles.push(this.createParticle());
        }

        createParticle() {
            const isDark = document.body.classList.contains('dark-theme');
            const hues = isDark ? [320, 280, 190, 45] : [340, 260, 200, 30];
            const hue = hues[Math.floor(Math.random() * hues.length)];
            return {
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 4 + 2,
                speedX: (Math.random() - 0.5) * 0.6,
                speedY: Math.random() * 0.5 + 0.2,
                hue, alpha: Math.random() * 0.4 + 0.2,
                shape: this.shapes[Math.floor(Math.random() * this.shapes.length)],
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.02,
                glow: Math.random() * 15 + 5
            };
        }

        drawShape(p) {
            const ctx = this.ctx;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = `hsla(${p.hue}, 80%, 65%, ${p.alpha})`;
            ctx.shadowColor = `hsla(${p.hue}, 80%, 60%, 0.6)`;
            ctx.shadowBlur = p.glow;

            if (p.shape === 'heart') this.drawHeart(0, 0, p.size);
            else if (p.shape === 'star') this.drawStar(0, 0, 5, p.size, p.size * 0.5);
            else if (p.shape === 'diamond') {
                ctx.beginPath();
                ctx.moveTo(0, -p.size); ctx.lineTo(p.size, 0);
                ctx.lineTo(0, p.size); ctx.lineTo(-p.size, 0);
                ctx.closePath(); ctx.fill();
            } else {
                ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
        }

        drawHeart(x, y, size) {
            const ctx = this.ctx;
            ctx.beginPath();
            ctx.moveTo(x, y + size * 0.3);
            ctx.bezierCurveTo(x, y, x - size, y - size * 0.5, x - size, y);
            ctx.bezierCurveTo(x - size, y + size * 0.8, x, y + size * 1.2, x, y + size * 1.5);
            ctx.bezierCurveTo(x, y + size * 1.2, x + size, y + size * 0.8, x + size, y);
            ctx.bezierCurveTo(x + size, y - size * 0.5, x, y, x, y + size * 0.3);
            ctx.fill();
        }

        drawStar(cx, cy, spikes, outerRadius, innerRadius) {
            const ctx = this.ctx;
            let rot = Math.PI / 2 * 3;
            let step = Math.PI / spikes;
            ctx.beginPath();
            ctx.moveTo(cx, cy - outerRadius);
            for (let i = 0; i < spikes; i++) {
                ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
                rot += step;
                ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
                rot += step;
            }
            ctx.lineTo(cx, cy - outerRadius);
            ctx.closePath(); ctx.fill();
        }

        animate() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.particles.forEach(p => {
                p.x += p.speedX; p.y += p.speedY; p.rotation += p.rotSpeed;
                if (p.y > this.canvas.height + 20) { p.y = -20; p.x = Math.random() * this.canvas.width; }
                if (p.x < -20) p.x = this.canvas.width + 20;
                if (p.x > this.canvas.width + 20) p.x = -20;
                p.hue += 0.1;
                this.drawShape(p);
            });
            requestAnimationFrame(() => this.animate());
        }
    }

    /* ============================================================
       Custom Cursor
       ============================================================ */
    function initCursor() {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        const glow = document.querySelector('.cursor-glow');
        if (!glow) return;
        let mx = 0, my = 0, cx = 0, cy = 0;
        document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
        function follow() { cx += (mx - cx) * 0.15; cy += (my - cy) * 0.15; glow.style.left = cx + 'px'; glow.style.top = cy + 'px'; requestAnimationFrame(follow); }
        follow();
    }

    /* ============================================================
       3D Tilt Effect
       ============================================================ */
    function initTilt() {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        document.querySelectorAll('[data-tilt]').forEach(el => {
            el.addEventListener('mousemove', e => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left, y = e.clientY - rect.top;
                const centerX = rect.width / 2, centerY = rect.height / 2;
                const rotateX = ((y - centerY) / centerY) * -8;
                const rotateY = ((x - centerX) / centerX) * 8;
                el.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            });
        });
    }

    /* ============================================================
       Ripple Effect
       ============================================================ */
    function initRipple() {
        document.querySelectorAll('.ripple-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                const size = Math.max(rect.width, rect.height);
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
                ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
                this.appendChild(ripple);
                setTimeout(() => ripple.remove(), 600);
            });
        });
    }

    /* ============================================================
       Theme Toggle
       ============================================================ */
    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'dark') {
            document.body.classList.add('dark-theme');
            updateThemeIcon(true);
        }
        document.getElementById('themeToggle').addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-theme');
            localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
            updateThemeIcon(isDark);
        });
    }

    function updateThemeIcon(isDark) {
        document.querySelector('.theme-icon').textContent = isDark ? '☀️' : '🌙';
    }

    /* ============================================================
       Animated Counter
       ============================================================ */
    let prevIncome = 0, prevExpense = 0, prevBalance = 0;

    function animateValue(el, start, end, duration) {
        const range = end - start;
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = formatMoney(start + range * ease);
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    /* ============================================================
       Logo Parallax
       ============================================================ */
    function initLogoParallax() {
        if (window.matchMedia('(pointer: coarse)').matches) return;
        const left = document.getElementById('logoLeft');
        const right = document.getElementById('logoRight');
        if (!left || !right) return;
        document.addEventListener('mousemove', e => {
            const x = (e.clientX / window.innerWidth - 0.5) * 20;
            const y = (e.clientY / window.innerHeight - 0.5) * 20;
            left.style.transform = `translate(${x * 0.6}px, ${y * 0.6}px)`;
            right.style.transform = `translate(${-x * 0.6}px, ${-y * 0.6}px)`;
        });
    }

    /* ============================================================
       Chart Rendering
       ============================================================ */
    function getFilteredTransactions() {
        const year = parseInt(document.getElementById('filterYear').value, 10);
        const monthVal = document.getElementById('filterMonth').value;
        return getTransactions().filter(t => {
            const d = new Date(t.date + 'T00:00:00');
            if (d.getFullYear() !== year) return false;
            if (monthVal !== 'all' && (d.getMonth() + 1) !== parseInt(monthVal, 10)) return false;
            return true;
        });
    }

    function renderChart() {
        const canvas = document.getElementById('expenseChart');
        const legendEl = document.getElementById('chartLegend');
        const totalEl = document.getElementById('chartTotal');
        if (!canvas || !legendEl) return;

        const ctx = canvas.getContext('2d');
        const dpr = window.devicePixelRatio || 1;
        const size = 280;
        canvas.width = size * dpr; canvas.height = size * dpr;
        canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
        ctx.scale(dpr, dpr);

        const filtered = getFilteredTransactions().filter(t => t.type === 'expense');
        const groups = {};
        filtered.forEach(t => {
            groups[t.category] = (groups[t.category] || 0) + parseFloat(t.amount);
        });

        const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
        const total = entries.reduce((s, [, v]) => s + v, 0);

        totalEl.textContent = formatMoney(total);
        legendEl.innerHTML = '';

        ctx.clearRect(0, 0, size, size);

        if (entries.length === 0 || total === 0) {
            legendEl.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1;padding:24px 0;">
                    <div class="empty-icon" style="font-size:3rem;">📭</div>
                    <p style="font-size:1rem;">暂无支出数据 ~</p>
                </div>
            `;
            return;
        }

        const centerX = size / 2, centerY = size / 2;
        const outerR = 110, innerR = 70;
        let startAngle = -Math.PI / 2;

        entries.forEach(([cat, amount], idx) => {
            const ratio = amount / total;
            const sweep = ratio * Math.PI * 2;
            const endAngle = startAngle + sweep;
            const color = CHART_COLORS[idx % CHART_COLORS.length];

            ctx.beginPath();
            ctx.arc(centerX, centerY, outerR, startAngle, endAngle);
            ctx.arc(centerX, centerY, innerR, endAngle, startAngle, true);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = 15;
            ctx.fill();
            ctx.shadowBlur = 0;

            startAngle = endAngle;
        });

        // Legend
        entries.forEach(([cat, amount], idx) => {
            const info = getCategoryInfo('expense', cat);
            const color = CHART_COLORS[idx % CHART_COLORS.length];
            const pct = ((amount / total) * 100).toFixed(1);

            const item = document.createElement('div');
            item.className = 'legend-item';
            item.innerHTML = `
                <div class="legend-color" style="background:${color};color:${color}"></div>
                <div class="legend-info">
                    <div class="legend-name">${info.icon} ${info.label}</div>
                    <div class="legend-value">${formatMoney(amount)} (${pct}%)</div>
                </div>
            `;
            legendEl.appendChild(item);
        });
    }

    /* ============================================================
       Export
       ============================================================ */
    function downloadFile(content, filename, mime) {
        const blob = new Blob([content], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    }

    function exportCSV() {
        const list = getTransactions();
        if (list.length === 0) { showToast('没有数据可导出 ~'); return; }
        const rows = list.map(t => {
            const info = getCategoryInfo(t.type, t.category);
            const typeLabel = t.type === 'income' ? '收入' : '支出';
            return [t.date, typeLabel, info.label, t.amount, t.note || ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',');
        });
        const csv = '﻿日期,类型,分类,金额,备注\n' + rows.join('\n');
        downloadFile(csv, `记账数据_${new Date().toISOString().slice(0,10)}.csv`, 'text/csv;charset=utf-8;');
        showToast('CSV 导出成功！📊');
    }

    function exportJSON() {
        const list = getTransactions();
        if (list.length === 0) { showToast('没有数据可导出 ~'); return; }
        const json = JSON.stringify(list, null, 2);
        downloadFile(json, `记账数据_${new Date().toISOString().slice(0,10)}.json`, 'application/json');
        showToast('JSON 导出成功！💾');
    }

    /* ============================================================
       App Logic
       ============================================================ */
    function populateCategorySelect(type) {
        const select = document.getElementById('category');
        const map = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
        select.innerHTML = '';
        Object.entries(map).forEach(([key, info]) => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = `${info.icon} ${info.label}`;
            select.appendChild(opt);
        });
    }

    function populateYearFilter() {
        const select = document.getElementById('filterYear');
        const transactions = getTransactions();
        const years = new Set(transactions.map(t => new Date(t.date + 'T00:00:00').getFullYear()));
        const currentYear = new Date().getFullYear();
        years.add(currentYear);
        const sorted = Array.from(years).sort((a, b) => b - a);
        select.innerHTML = '';
        sorted.forEach(y => {
            const opt = document.createElement('option');
            opt.value = y; opt.textContent = y + '年';
            if (y === currentYear) opt.selected = true;
            select.appendChild(opt);
        });
    }

    function updateSummary(transactions) {
        const year = parseInt(document.getElementById('filterYear').value, 10);
        const monthVal = document.getElementById('filterMonth').value;
        const filtered = transactions.filter(t => {
            const d = new Date(t.date + 'T00:00:00');
            if (d.getFullYear() !== year) return false;
            if (monthVal !== 'all' && (d.getMonth() + 1) !== parseInt(monthVal, 10)) return false;
            return true;
        });
        const income = filtered.filter(t => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
        const expense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);
        animateValue(document.getElementById('monthIncome'), prevIncome, income, 800);
        animateValue(document.getElementById('monthExpense'), prevExpense, expense, 800);
        animateValue(document.getElementById('monthBalance'), prevBalance, income - expense, 800);
        prevIncome = income; prevExpense = expense; prevBalance = income - expense;
    }

    function renderList() {
        const listEl = document.getElementById('transactionList');
        const transactions = getFilteredTransactions();
        transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        updateSummary(getTransactions());

        if (transactions.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">🌙</div>
                    <p>还没有记录哦，快去记一笔吧 ~</p>
                </div>
            `;
            renderChart();
            return;
        }

        const groups = {};
        transactions.forEach(t => { if (!groups[t.date]) groups[t.date] = []; groups[t.date].push(t); });
        listEl.innerHTML = '';
        let delay = 0;
        Object.keys(groups).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
            const groupEl = document.createElement('div');
            groupEl.className = 'date-group';
            groupEl.style.animationDelay = delay + 's';
            delay += 0.05;

            const header = document.createElement('div');
            header.className = 'date-header';
            header.innerHTML = `📅 ${formatDateCN(date)}`;
            groupEl.appendChild(header);

            groups[date].forEach((t, idx) => {
                const info = getCategoryInfo(t.type, t.category);
                const item = document.createElement('div');
                item.className = 'transaction-item';
                item.style.animationDelay = (delay + idx * 0.04) + 's';
                item.innerHTML = `
                    <div class="tx-icon">${info.icon}</div>
                    <div class="tx-info">
                        <div class="tx-category">${info.label}</div>
                        ${t.note ? `<div class="tx-note">${t.note}</div>` : ''}
                    </div>
                    <div class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatMoney(t.amount).replace('¥', '')}</div>
                    <button class="tx-delete" data-id="${t.id}" title="删除">🗑️</button>
                `;
                groupEl.appendChild(item);
            });
            listEl.appendChild(groupEl);
        });

        renderChart();
    }

    function handleDelete(e) {
        const btn = e.target.closest('.tx-delete');
        if (!btn) return;
        const id = btn.dataset.id;
        if (!confirm('确定要删除这条记录吗？🥺')) return;
        const list = getTransactions().filter(t => t.id !== id);
        saveTransactions(list);
        populateYearFilter();
        renderList();
    }

    /* ============================================================
       Initialization
       ============================================================ */
    function init() {
        const dateInput = document.getElementById('date');
        dateInput.value = new Date().toISOString().split('T')[0];

        populateCategorySelect('expense');
        populateYearFilter();

        document.querySelectorAll('input[name="type"]').forEach(radio => {
            radio.addEventListener('change', () => populateCategorySelect(radio.value));
        });

        document.getElementById('filterYear').addEventListener('change', renderList);
        document.getElementById('filterMonth').addEventListener('change', renderList);

        document.getElementById('transactionForm').addEventListener('submit', e => {
            e.preventDefault();
            const type = document.querySelector('input[name="type"]:checked').value;
            const date = document.getElementById('date').value;
            const category = document.getElementById('category').value;
            const amount = parseFloat(document.getElementById('amount').value);
            const note = document.getElementById('note').value.trim();

            if (!date || !category || !amount || amount <= 0) {
                alert('请填写完整信息哦 ~ 🐱'); return;
            }

            const list = getTransactions();
            list.push({ id: generateId(), type, date, category, amount, note, createdAt: new Date().toISOString() });
            saveTransactions(list);

            document.getElementById('amount').value = '';
            document.getElementById('note').value = '';
            populateYearFilter();
            renderList();
            showToast('账单保存成功！✨');
        });

        document.getElementById('transactionList').addEventListener('click', handleDelete);
        document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
        document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);

        const canvas = document.getElementById('particleCanvas');
        if (canvas) new ParticleSystem(canvas);

        initCursor();
        initTilt();
        initRipple();
        initTheme();
        initLogoParallax();
        renderList();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
