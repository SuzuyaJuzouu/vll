// ==========================================
// ЧАСТЬ 1: НАСТРОЙКИ ПОЧТЫ, ПАРОЛЯ И ЗВЁЗД
// ==========================================
const FORMSPREE_URL = "https://formspree.io/f/maejbjoa"; // Вставьте вашу ссылку с formspree.io
const CORRECT_DATE = "19.10.2026";

const CONSTELLATION_POINTS = [
    { xp: 0.16, yp: 0.17, text: "✨ За твоё чувство юмора, которое способно спасти даже самый тяжёлый день" },
    { xp: 0.27, yp: 0.27, text: "💜 За редкое имя и такое же редкое умение оставаться собой в любой ситуации" },
    { xp: 0.38, yp: 0.37, text: "🌙 За то, как легко с тобой можно болтать обо всём на свете и не замечать время" },
    { xp: 0.50, yp: 0.47, text: "💫 За ту самую улыбку, от которой вокруг сразу становится светлее" },
    { xp: 0.62, yp: 0.37, text: "⭐ За твои глаза и умение замечать красоту в самых обычных мелочах" },
    { xp: 0.73, yp: 0.27, text: "🔮 За особую атмосферу и загадочность, которая делает каждый наш разговор интересным" },
    { xp: 0.84, yp: 0.17, text: "🌠 За то, что рядом с тобой всегда хочется становиться чуточку лучше" }
];

const input = document.getElementById('passwordInput');
const openBtn = document.getElementById('openBtn');
const errorMsg = document.getElementById('errorMsg');
const lockPanel = document.getElementById('lockPanel');
const envelopeWrapper = document.getElementById('envelopeWrapper');
const constellationStage = document.getElementById('constellationStage');
const starMessageBox = document.getElementById('starMessageBox');
const starMessageText = document.getElementById('starMessageText');
const topHint = document.getElementById('topHint');
const wishFormBox = document.getElementById('wishFormBox');
const wishInput = document.getElementById('wishInput');
const wishBtn = document.getElementById('wishBtn');

let isUnlocked = false;
let lineProgress = 0;
let activeStarIndex = -1;
let visitedStars = new Set();

// Фазы финала: 'none' -> 'rise' (подъём) -> 'heart' (сердце остаётся навсегда)
let finalePhase = 'none';
let heartDrawProgress = 0; // Плавная отрисовка линии контура сердца от 0 до 1
let wishTextAlpha = 0;     // Плавное появление текста внутри сердца
let wishFormShown = false;
let gridFade = 1;
let animatedStars = [];
let sparkles = [];

const canvas = document.getElementById('skyCanvas');
const ctx = canvas.getContext('2d');
let bgStars = [];
let shootingStars = [];
let viewW = window.innerWidth;
let viewH = window.innerHeight;

// Маска даты ДД.ММ.ГГГГ
input.addEventListener('input', function (e) {
    errorMsg.classList.remove('visible');
    let v = e.target.value.replace(/\D/g, '');
    if (v.length >= 2) v = v.slice(0, 2) + '.' + v.slice(2);
    if (v.length >= 5) v = v.slice(0, 5) + '.' + v.slice(5, 9);
    e.target.value = v;
});

openBtn.addEventListener('click', checkPassword);
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkPassword();
});

function checkPassword() {
    if (input.value.trim() === CORRECT_DATE) {
        input.blur();
        envelopeWrapper.classList.add('opening');
        spawnShootingStar(true);

        setTimeout(() => {
            envelopeWrapper.classList.add('opened');
            constellationStage.classList.add('show');
            isUnlocked = true;
            setTimeout(() => selectStar(3), 1400);
        }, 800);
    } else {
        errorMsg.classList.add('visible');
        lockPanel.classList.remove('shake');
        void lockPanel.offsetWidth;
        lockPanel.classList.add('shake');
    }
}
// ==========================================
// ЧАСТЬ 2: СБОРКА СЕРДЦА И ОТПРАВКА ЖЕЛАНИЯ НА ПОЧТУ
// ==========================================
function getStarCoords(point) {
    return {
        x: viewW * point.xp,
        y: viewH * point.yp
    };
}

// 7 вершин симметричного сердца в верхней части экрана
function getHeartCoords() {
    const cx = viewW * 0.50;
    const cy = viewH * 0.25;
    const rx = Math.min(viewW * 0.28, 135);
    const ry = Math.min(viewH * 0.13, 105);

    return [
        { x: cx,             y: cy - ry * 0.42 }, // 0: верхняя ложбинка
        { x: cx - rx * 0.58, y: cy - ry * 0.92 }, // 1: левый верхний изгиб
        { x: cx - rx * 1.05, y: cy - ry * 0.22 }, // 2: левый бок
        { x: cx,             y: cy + ry * 0.98 }, // 3: нижний кончик
        { x: cx + rx * 1.05, y: cy - ry * 0.22 }, // 4: правый бок
        { x: cx + rx * 0.58, y: cy - ry * 0.92 }, // 5: правый верхний изгиб
        { x: cx,             y: cy - ry * 0.42 }  // 6: замыкание контура
    ];
}

function triggerFinaleEvent() {
    if (finalePhase !== 'none') return;

    // Фаза 1: Звёзды отцепляются и слегка приподнимаются вверх
    finalePhase = 'rise';
    topHint.textContent = "Смотри на небо ✨";

    for (let i = 0; i < 6; i++) {
        setTimeout(() => spawnShootingStar(false), i * 350);
    }

    // Вспышка золотых и сиреневых искр при отцеплении
    CONSTELLATION_POINTS.forEach((pt) => {
        const pos = getStarCoords(pt);
        for (let k = 0; k < 14; k++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2.2 + 0.5;
            sparkles.push({
                x: pos.x,
                y: pos.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                size: Math.random() * 2.2 + 0.8,
                alpha: 1,
                isGold: Math.random() > 0.35
            });
        }
    });

    animatedStars = CONSTELLATION_POINTS.map((pt, idx) => {
        const pos = getStarCoords(pt);
        return {
            x: pos.x,
            y: pos.y,
            targetX: pos.x + (Math.random() - 0.5) * 14,
            targetY: pos.y - 32 - (idx % 2) * 10
        };
    });

    // Фаза 2 (через 1.4 сек): Звёзды выстраиваются в сердце и остаются в нём навсегда
    setTimeout(() => {
        finalePhase = 'heart';
        topHint.textContent = "Ты зажгла все звёзды — загадывай желание ✨";
        const heartTargets = getHeartCoords();
        animatedStars.forEach((star, idx) => {
            star.targetX = heartTargets[idx].x;
            star.targetY = heartTargets[idx].y;
        });
    }, 1400);
}

// ==========================================
// ОТПРАВКА ЖЕЛАНИЯ НА ПОЧТУ ЧЕРЕЗ FORMSPREE
// ==========================================
async function sendWishToEmail() {
    const wishText = wishInput.value.trim();
    if (!wishText) {
        wishInput.focus();
        return;
    }

    wishBtn.disabled = true;
    wishBtn.textContent = "Отправляем...";

    try {
        const response = await fetch(FORMSPREE_URL, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: "Виолетта ✨",
                wish: wishText,
                date: new Date().toLocaleString('ru-RU')
            })
        });

        if (response.ok) {
            wishInput.value = "";
            wishInput.placeholder = "Желание отправлено к звёздам ✨";
            wishInput.disabled = true;
            wishBtn.textContent = "Загадано 💫";
            starMessageText.textContent = "✨ Твоё желание отправлено во Вселенную. Пусть оно обязательно сбудется!";

            // Праздничный звездопад после отправки желания
            for (let i = 0; i < 8; i++) {
                setTimeout(() => spawnShootingStar(false), i * 250);
            }
        } else {
            throw new Error("Ошибка отправки");
        }
    } catch (err) {
        wishBtn.disabled = false;
        wishBtn.textContent = "Повторить ✨";
        starMessageText.textContent = "Не удалось отправить — проверь интернет или ссылку Formspree";
    }
}

wishBtn.addEventListener('click', sendWishToEmail);
wishInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendWishToEmail();
});

function selectStar(index) {
    if (finalePhase !== 'none') return;
    activeStarIndex = index;
    visitedStars.add(index);

    const pt = CONSTELLATION_POINTS[index];
    starMessageText.textContent = pt.text;

    starMessageBox.classList.remove('pop');
    void starMessageBox.offsetWidth;
    starMessageBox.classList.add('pop');

    if (visitedStars.size === CONSTELLATION_POINTS.length && finalePhase === 'none') {
        setTimeout(triggerFinaleEvent, 500);
    }
}

function handleScreenTap(clientX, clientY) {
    if (!isUnlocked || finalePhase !== 'none') return;

    let closestIdx = -1;
    let minDistance = 65;

    CONSTELLATION_POINTS.forEach((pt, idx) => {
        const pos = getStarCoords(pt);
        const dist = Math.hypot(clientX - pos.x, clientY - pos.y);
        if (dist < minDistance) {
            minDistance = dist;
            closestIdx = idx;
        }
    });

    if (closestIdx !== -1) {
        selectStar(closestIdx);
    }
}

document.addEventListener('touchstart', (e) => {
    if (!isUnlocked || finalePhase !== 'none' || !e.touches.length) return;
    const touch = e.touches[0];
    handleScreenTap(touch.clientX, touch.clientY);
}, { passive: true });

document.addEventListener('click', (e) => {
    if (!isUnlocked || finalePhase !== 'none') return;
    handleScreenTap(e.clientX, e.clientY);
});

document.addEventListener('mousemove', (e) => {
    if (!isUnlocked || finalePhase !== 'none') {
        document.body.style.cursor = 'default';
        return;
    }
    const overStar = CONSTELLATION_POINTS.some(pt => {
        const pos = getStarCoords(pt);
        return Math.hypot(e.clientX - pos.x, e.clientY - pos.y) < 55;
    });
    document.body.style.cursor = overStar ? 'pointer' : 'default';
});

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    viewW = window.innerWidth;
    viewH = window.innerHeight;

    canvas.width = viewW * dpr;
    canvas.height = viewH * dpr;
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBgStars();

    // Если экран повернули во время финального сердца — пересчитываем его координаты
    if (finalePhase === 'heart') {
        const heartTargets = getHeartCoords();
        animatedStars.forEach((star, idx) => {
            star.targetX = heartTargets[idx].x;
            star.targetY = heartTargets[idx].y;
        });
    }
}
window.addEventListener('resize', resizeCanvas);

function initBgStars() {
    bgStars = [];
    const count = Math.floor((viewW * viewH) / 4200);
    for (let i = 0; i < count; i++) {
        bgStars.push({
            x: Math.random() * viewW,
            y: Math.random() * viewH,
            r: Math.random() * 1.4 + 0.3,
            alpha: Math.random(),
            speed: Math.random() * 0.02 + 0.005,
            isViolet: Math.random() > 0.75
        });
    }
}

function spawnShootingStar(forceCenter = false) {
    shootingStars.push({
        x: forceCenter ? viewW * 0.15 : Math.random() * viewW * 0.85,
        y: forceCenter ? viewH * 0.12 : Math.random() * viewH * 0.28,
        vx: 7 + Math.random() * 4,
        vy: 3.5 + Math.random() * 2.5,
        life: 1.0
    });
}
// ==========================================
// ЧАСТЬ 3.1: ОТРИСОВКА ФОНА, ИСКР И ИСХОДНОЙ СЕТКИ
// ==========================================
function drawStarFlare(x, y, radius, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    const gradH = ctx.createLinearGradient(-radius, 0, radius, 0);
    gradH.addColorStop(0, 'rgba(255, 248, 231, 0)');
    gradH.addColorStop(0.5, 'rgba(255, 248, 231, 0.95)');
    gradH.addColorStop(1, 'rgba(255, 248, 231, 0)');
    ctx.fillStyle = gradH;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();

    const gradV = ctx.createLinearGradient(0, -radius, 0, radius);
    gradV.addColorStop(0, 'rgba(255, 248, 231, 0)');
    gradV.addColorStop(0.5, 'rgba(255, 248, 231, 0.95)');
    gradV.addColorStop(1, 'rgba(255, 248, 231, 0)');
    ctx.fillStyle = gradV;
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.1, radius, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function animateSky() {
    ctx.clearRect(0, 0, viewW, viewH);

    // 1. Мерцающие фоновые звёзды
    bgStars.forEach(s => {
        s.alpha += s.speed;
        if (s.alpha > 1 || s.alpha < 0.15) s.speed *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.isViolet
            ? `rgba(216, 180, 254, ${s.alpha})`
            : `rgba(255, 248, 231, ${s.alpha})`;
        ctx.fill();
    });

    // 2. Падающие фоновые звёзды
    if (Math.random() < (finalePhase !== 'none' ? 0.03 : (isUnlocked ? 0.015 : 0.004))) {
        spawnShootingStar();
    }
    shootingStars.forEach((ss, idx) => {
        ctx.save();
        const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 8, ss.y - ss.vy * 8);
        grad.addColorStop(0, `rgba(255, 243, 176, ${ss.life})`);
        grad.addColorStop(1, 'rgba(255, 243, 176, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ss.x, ss.y);
        ctx.lineTo(ss.x - ss.vx * 8, ss.y - ss.vy * 8);
        ctx.stroke();
        ctx.restore();

        ss.x += ss.vx;
        ss.y += ss.vy;
        ss.life -= 0.018;
        if (ss.life <= 0) shootingStars.splice(idx, 1);
    });

    // 3. Искры при отцеплении звёзд
    sparkles.forEach((sp, idx) => {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.97;
        sp.vy *= 0.97;
        sp.alpha -= 0.014;

        if (sp.alpha <= 0) {
            sparkles.splice(idx, 1);
            return;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fillStyle = sp.isGold
            ? `rgba(244, 213, 141, ${sp.alpha})`
            : `rgba(216, 180, 254, ${sp.alpha})`;
        ctx.fill();
        ctx.restore();
    });

    // 4. Созвездие и финальное сердце
    if (isUnlocked) {
        if (lineProgress < 1) lineProgress += 0.01;
        if (finalePhase !== 'none' && gridFade > 0) {
            gridFade = Math.max(0, gridFade - 0.03);
        }

        const coords = CONSTELLATION_POINTS.map(getStarCoords);
        const centerPt = coords[3];
        const time = Date.now() * 0.004;

        // Исходная сетка "V" (плавно растворяется при подъёме звёзд)
        if (gridFade > 0) {
            const nebulaRadius = Math.min(viewW * 0.48, 240);
            const nebula = ctx.createRadialGradient(centerPt.x, centerPt.y - 50, 10, centerPt.x, centerPt.y - 50, nebulaRadius);
            nebula.addColorStop(0, `rgba(168, 85, 247, ${0.18 * lineProgress * gridFade})`);
            nebula.addColorStop(0.6, `rgba(244, 213, 141, ${0.07 * lineProgress * gridFade})`);
            nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = nebula;
            ctx.beginPath();
            ctx.arc(centerPt.x, centerPt.y - 50, nebulaRadius, 0, Math.PI * 2);
            ctx.fill();

            ctx.save();
            ctx.beginPath();
            ctx.moveTo(coords[0].x, coords[0].y);
            for (let i = 1; i < coords.length; i++) {
                ctx.lineTo(coords[i].x, coords[i].y);
            }
            ctx.strokeStyle = `rgba(244, 213, 141, ${0.55 * lineProgress * gridFade})`;
            ctx.lineWidth = 1.4;
            ctx.setLineDash([5, 4]);
            ctx.stroke();
            ctx.restore();
        }
// ==========================================
// ЧАСТЬ 3.2: СЕРДЦЕ, ТЕКСТ И ОТКРЫТИЕ ПОЛЯ ЖЕЛАНИЯ
// ==========================================
        if (finalePhase === 'none') {
            // Обычный режим: 7 звёзд на сетке "V"
            coords.forEach((pos, idx) => {
                const isSelected = idx === activeStarIndex;
                const isVisited = visitedStars.has(idx);
                const pulse = Math.sin(time + idx) * 1.8 + (isSelected ? 10 : 7);

                const halo = ctx.createRadialGradient(pos.x, pos.y, 0.5, pos.x, pos.y, pulse * 2.2);
                if (isSelected) {
                    halo.addColorStop(0, 'rgba(255, 243, 176, 0.92)');
                    halo.addColorStop(0.5, 'rgba(192, 132, 252, 0.45)');
                    halo.addColorStop(1, 'rgba(244, 213, 141, 0)');
                } else if (isVisited) {
                    halo.addColorStop(0, 'rgba(216, 180, 254, 0.72)');
                    halo.addColorStop(1, 'rgba(216, 180, 254, 0)');
                } else {
                    halo.addColorStop(0, 'rgba(244, 213, 141, 0.65)');
                    halo.addColorStop(1, 'rgba(244, 213, 141, 0)');
                }

                ctx.beginPath();
                ctx.arc(pos.x, pos.y, pulse * 2.2, 0, Math.PI * 2);
                ctx.fillStyle = halo;
                ctx.fill();

                drawStarFlare(pos.x, pos.y, isSelected ? 22 : 15, isSelected ? 0.95 : 0.75);

                ctx.beginPath();
                ctx.arc(pos.x, pos.y, isSelected ? 3.8 : 2.8, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
            });
        } else {
            // ФИНАЛЬНАЯ АНИМАЦИЯ ('rise' -> 'heart', звёзды остаются в виде сердца)
            animatedStars.forEach((star) => {
                const ease = finalePhase === 'rise' ? 0.04 : 0.045;
                star.x += (star.targetX - star.x) * ease;
                star.y += (star.targetY - star.y) * ease;
            });

            if (finalePhase === 'heart') {
                // Проверяем, насколько близко звёзды подлетели к вершинам сердца
                const distToHeart = Math.hypot(
                    animatedStars[3].x - animatedStars[3].targetX,
                    animatedStars[3].y - animatedStars[3].targetY
                );

                // Как только звёзды встали на места, плавно рисуем контур сердца сегмент за сегментом
                if (distToHeart < 25 && heartDrawProgress < 1) {
                    heartDrawProgress = Math.min(1, heartDrawProgress + 0.008);
                }

                // После того как контур сердца соединился более чем наполовину, плавно проявляем текст
                if (heartDrawProgress > 0.6 && wishTextAlpha < 1) {
                    wishTextAlpha = Math.min(1, wishTextAlpha + 0.009);
                }

                // Как только текст проявился, открываем строку ввода желания внизу
                if (wishTextAlpha > 0.65 && !wishFormShown) {
                    wishFormShown = true;
                    wishFormBox.classList.add('visible');
                }
            }

            // Мягкое сияние внутри сердца
            if (heartDrawProgress > 0) {
                const heartCenterY = viewH * 0.25;
                const heartGlow = ctx.createRadialGradient(viewW * 0.5, heartCenterY, 10, viewW * 0.5, heartCenterY, 180);
                heartGlow.addColorStop(0, `rgba(216, 180, 254, ${0.22 * heartDrawProgress})`);
                heartGlow.addColorStop(0.6, `rgba(244, 213, 141, ${0.09 * heartDrawProgress})`);
                heartGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = heartGlow;
                ctx.beginPath();
                ctx.arc(viewW * 0.5, heartCenterY, 180, 0, Math.PI * 2);
                ctx.fill();

                // Поэтапная плавная отрисовка 6 отрезков контура сердца
                const totalSegments = animatedStars.length - 1;
                const exactProgress = heartDrawProgress * totalSegments;
                const fullSegments = Math.floor(exactProgress);
                const partialSegment = exactProgress - fullSegments;

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(animatedStars[0].x, animatedStars[0].y);

                for (let i = 0; i < fullSegments; i++) {
                    ctx.lineTo(animatedStars[i + 1].x, animatedStars[i + 1].y);
                }

                if (fullSegments < totalSegments) {
                    const p1 = animatedStars[fullSegments];
                    const p2 = animatedStars[fullSegments + 1];
                    const curX = p1.x + (p2.x - p1.x) * partialSegment;
                    const curY = p1.y + (p2.y - p1.y) * partialSegment;
                    ctx.lineTo(curX, curY);
                }

                ctx.strokeStyle = `rgba(255, 243, 176, ${0.75 * Math.min(1, heartDrawProgress * 1.5)})`;
                ctx.lineWidth = 1.7;
                ctx.stroke();
                ctx.restore();
            }

            // Плавный текст про исполнение желаний внутри сердца
            if (wishTextAlpha > 0) {
                const heartCenterY = viewH * 0.245;
                ctx.save();
                ctx.font = 'italic 15px "Cormorant Garamond", serif';
                ctx.fillStyle = `rgba(255, 248, 231, ${wishTextAlpha})`;
                ctx.textAlign = 'center';
                ctx.fillText('Пусть всё загаданное', viewW * 0.5, heartCenterY - 4);
                ctx.fillText('обязательно сбудется ✨', viewW * 0.5, heartCenterY + 16);
                ctx.restore();
            }

            // Отрисовка 7 звёзд, остающихся в контуре сердца
            animatedStars.forEach((star, idx) => {
                const pulse = Math.sin(time + idx) * 1.6 + 9.5;
                const halo = ctx.createRadialGradient(star.x, star.y, 0.5, star.x, star.y, pulse * 2.2);
                halo.addColorStop(0, 'rgba(255, 243, 176, 0.95)');
                halo.addColorStop(0.5, 'rgba(192, 132, 252, 0.48)');
                halo.addColorStop(1, 'rgba(244, 213, 141, 0)');

                ctx.beginPath();
                ctx.arc(star.x, star.y, pulse * 2.2, 0, Math.PI * 2);
                ctx.fillStyle = halo;
                ctx.fill();

                drawStarFlare(star.x, star.y, 21, 0.95);

                ctx.beginPath();
                ctx.arc(star.x, star.y, 3.6, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
            });
        }
    }

    requestAnimationFrame(animateSky);
}

// Запуск при загрузке
resizeCanvas();
animateSky();
