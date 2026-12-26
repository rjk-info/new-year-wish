const $=s=>document.querySelector(s),art=$('article'),ctx=$('canvas').getContext('2d'),canvas=ctx.canvas,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let page=0,choice='',timer,hide;
const names=['Greeting','Present','Letter','Stars','Fireworks'],icon='<svg viewBox="0 0 24 24"><path d="M2 9h20v4H2zM4 13v9h16v-9M12 9v13M12 9C-4 9 9-7 12 9C28 9 15-7 12 9"/></svg>';
const midnight=Date.parse('2027-01-01T00:00:00+05:30');
// Set this to false when the surprise is ready for its midnight release.
const previewMode = false;
const advanceDelay = 10000;
let pending, delay;

function scheduleAdvance(action) {
    clearTimeout(pending);
    function advance() {
        if (document.hidden) {
            pending = setTimeout(advance, 500);
            return;
        }
        action();
    }
    pending = setTimeout(advance, advanceDelay);
}
function locked() {
    return !previewMode && Date.now() < midnight;
}
function shower(){if(reduce)return;for(let n=0;n<48;n++){let bit=document.createElement('i');bit.className='conf';bit.style.cssText='left:'+Math.random()*92+'%;background:'+['#ffbc61','#ff7194','#fff4ac','#8ee9ff'][n%4]+';animation-delay:'+Math.random()+'s';$('main').append(bit);setTimeout(()=>bit.remove(),4300)}}
function show(i){if(i&&locked())return;resetTeddy();clearTimeout(pending);clearTimeout(delay);page=i;$('main').dataset.step=i;
$('main').classList.remove('is-unwrapping');
bearGiftAction = undefined;
$('#teddy-tip').textContent = [
    'Drag Teddy anywhere', 'Tap the gift Teddy is holding', 'A hug from Teddy',
    'Tap Teddy for help', 'Dance with Teddy',
][i];
document.querySelectorAll('.meteor').forEach(x=>x.remove());clearInterval(timer);$('#bubble').hidden=true;art.innerHTML='';art.getAnimations().forEach(a=>a.cancel());if(!reduce)art.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:440});
function el(tag,t,c='',fn){let e=document.createElement(tag);e.textContent=t;e.className=c;if(fn)e.onclick=fn;art.append(e);return e}
let next=t=>el('button',t,'cta',()=>show(i+1));
if (i === 0) {
    el('div', 'Warm wishes', 'tag');
    const heading = el('h1', 'Happy New Year comes in…', 'countdown-title');
    el('div', '2027', 'year');
    const countdown = el('div', '', 'timer');
    countdown.setAttribute('role', 'timer');
    countdown.setAttribute('aria-label', 'Time until New Year 2027');
    countdown.innerHTML = ['Days', 'Hours', 'Minutes', 'Seconds']
        .map(unit => '<div><b></b>' + unit + '</div>').join('');
    const digits = [...countdown.querySelectorAll('b')];
    const open = next('Open Your Surprise');
    const lockIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg>';
    const openLabel = open.textContent;
    open.disabled = locked();
    open.innerHTML = (open.disabled ? lockIcon : icon) + openLabel;
    const hint = el('small', '', 'hint');
    hint.id = 'surprise-timing';
    open.setAttribute('aria-describedby', hint.id);
    let ready = false;

    function tick() {
        const secondsLeft = Math.max(0, Math.ceil((midnight - Date.now()) / 1000));
        if (secondsLeft === 0) {
            if (ready) return;
            ready = true;
            heading.textContent = 'Happy New Year!';
            heading.classList.remove('countdown-title');
            countdown.hidden = true;
            open.disabled = false;
            open.innerHTML = icon + openLabel;
            $('footer').querySelectorAll('button').forEach(button => {
                button.disabled = false;
            });
            burst();
            hint.textContent = ('Click to open now, or wait ' + advanceDelay / 1000 + ' seconds.');
            scheduleAdvance(() => show(1));
            return;
        }

        if (ready) clearTimeout(pending);
        ready = false;
        heading.textContent = 'Happy New Year comes in…';
        heading.classList.add('countdown-title');
        countdown.hidden = false;
        if (open.disabled !== locked()) {
            open.disabled = locked();
            open.innerHTML = (open.disabled ? lockIcon : icon) + openLabel;
        }
        hint.textContent = open.disabled ? 'Your surprise opens at midnight.' : '';
        const values = [
            Math.floor(secondsLeft / 86400),
            Math.floor(secondsLeft / 3600) % 24,
            Math.floor(secondsLeft / 60) % 60,
            secondsLeft % 60,
        ];
        digits.forEach((digit, index) => {
            const value = String(values[index]).padStart(2, '0');
            if (digit.textContent === value) return;
            digit.textContent = value;
            if (!reduce) {
                digit.getAnimations().forEach(animation => animation.cancel());
                digit.animate(
                    [{ transform: 'translateY(-0.2em)', opacity: 0.55 }, { transform: 'none', opacity: 1 }],
                    { duration: 240, easing: 'ease-out' }
                );
            }
        });
    }

    tick();
    timer = setInterval(tick, 250);
}
if (i === 1) {
    el('div', 'Special delivery', 'tag');
    el('h2', 'A little something for you');
    el('p', 'Teddy brought you a gift.');
    function unwrapGift() {
        if (open.disabled) return;
        clearTimeout(pending);
        open.disabled = true;
        bearGiftAction = undefined;
        $('main').classList.add('is-unwrapping');
        playEffect(effects.gift);
        shower();
        burst();
        delay = setTimeout(() => show(2), reduce ? 0 : 660);
    }
    const open = el('button', 'Unwrap my gift', 'cta', unwrapGift);
    bearGiftAction = unwrapGift;
    scheduleAdvance(unwrapGift);
}
if (i === 2) {
    const card = el('div', '', 'paper');
    card.append(
        el('div', 'A New Year wish', 'tag'),
        el('h2', 'Just for you'),
        el('p', "Happy New Year! May 2027 bring good health to your family, more evenings with your favourite people, and the courage to begin that one thing you've been dreaming about. I'm cheering for you, all year long."),
        el('div', 'Warm wishes', 'sign')
    );
    next('Make a wish');
    scheduleAdvance(() => show(3));
}
if (i === 3) {
    for (let k = 0; k < 3; k++) {
        const meteor = el('i', '', 'meteor');
        meteor.style.animationDelay = k + 's';
        meteor.style.top = 5 + k * 9 + '%';
        $('main').append(meteor);
    }
    el('h2', 'Pick a star');
    const row = el('div', '', 'star-row');
    const wishes = [
        'May you find the courage to start something you love.',
        'May the people you miss be a little closer this year.',
        'May an ordinary day turn into your favourite memory.',
    ];
    const buttons = wishes.map((wish, index) => {
        const button = el('button', '✦', 'star', () => {
            clearTimeout(pending);
            choice = wish;
            button.classList.add('chosen');
            buttons.forEach(star => star.disabled = true);
            burst();
            delay = setTimeout(() => show(4), reduce ? 0 : 540);
        });
        button.setAttribute('aria-label', 'Star ' + (index + 1));
        button.style.setProperty('--star-delay', index * .4 + 's');
        const number = document.createElement('span');
        number.textContent = index + 1;
        number.setAttribute('aria-hidden', 'true');
        button.append(number);
        row.append(button);
        return button;
    });
    el('p', 'Choose any one of the three stars.', 'star-tip');
    scheduleAdvance(() => {
        choice = '';
        show(4);
    });
}
if (i === 4) {
    shower();
    el('div', 'Warm wishes', 'tag');
    el('h2', 'Happy New Year!');
    el('p', choice || 'May your brightest wish come true.');
    el('button', 'More fireworks', 'cta', () => { shower(); burst(); });
    el('div', '').style.height = '20px';
    el('button', 'Replay', 'glass', () => { choice = ''; show(0); });
    burst();
}
$('footer').innerHTML='';names.forEach((n,k)=>{let b=document.createElement('button');b.setAttribute('aria-label',n);b.innerHTML='<i class="'+(i===k?'on':'')+'"></i>';b.disabled=k>0&&locked();b.onclick=()=>show(k);$('footer').append(b)})}
let bearGiftAction;
const bear = $('.bear');
const reaction = $('.bear-reaction');
const restingArm = $('.resting-arm');
const bearSlot = $('.bear-slot');
const bearStage = bear.closest('main');
let grab;
let restTimer;
let returnMotion;
let ignorePointerClick = false;

function setTeddyOffset(x = 0, y = 0) {
    bear.style.setProperty('--travel-x', x + 'px');
    bear.style.setProperty('--travel-y', y + 'px');
}

function teddyOffset() {
    const bounds = bear.getBoundingClientRect();
    const slot = bearSlot.getBoundingClientRect();
    return { x: bounds.left - slot.left, y: bounds.top - slot.top };
}

function setTeddyLook(x = 0, y = 0) {
    bear.style.setProperty('--teddy-x', x * 27 + 'px');
    bear.style.setProperty('--teddy-y', y * 12 + 'px');
    bear.style.setProperty('--teddy-tilt', x * 10 + 'deg');
    bear.style.setProperty('--look-x', x * 16 + 'px');
    bear.style.setProperty('--look-y', y * 10 + 'px');
}

function resetTeddy() {
    clearTimeout(restTimer);
    returnMotion?.cancel();
    returnMotion = undefined;
    const pointerId = grab?.id;
    grab = undefined;
    if (pointerId !== undefined && bear.hasPointerCapture(pointerId)) {
        bear.releasePointerCapture(pointerId);
    }
    bear.classList.remove('is-dragging');
    delete bear.dataset.pose;
    setTeddyOffset();
    setTeddyLook();
}

function returnTeddy() {
    const { x, y } = teddyOffset();
    $('#bubble').hidden = true;
    if (reduce || Math.hypot(x, y) < 3) {
        resetTeddy();
        return;
    }
    bear.dataset.pose = 'return';
    setTeddyOffset();
    const duration = Math.min(850, 520 + Math.abs(y) * .55);
    const motion = bear.animate([
        { transform: 'translate(' + x + 'px, ' + y + 'px)', easing: 'cubic-bezier(.44,0,.86,.58)' },
        { transform: 'translate(0, 0)', offset: .78, easing: 'ease-out' },
        { transform: 'translateY(-8px)', offset: .9, easing: 'ease-in' },
        { transform: 'translate(0, 0)' },
    ], { duration });
    returnMotion = motion;
    motion.onfinish = () => {
        if (returnMotion === motion) resetTeddy();
    };
}

function teddyDrop(x, y) {
    const year = page === 0 ? $('.year') : null;
    const yearBounds = year?.getBoundingClientRect();
    // The year spans its column, so use the visible numeral area near its center.
    const yearHalfWidth = yearBounds ? Math.min(yearBounds.width / 2, parseFloat(getComputedStyle(year).fontSize) * 1.12) : 0;
    const nearYear = yearBounds && y >= yearBounds.top && y <= yearBounds.bottom &&
        Math.abs(x - (yearBounds.left + yearBounds.width / 2)) <= yearHalfWidth;
    const top = y < innerHeight * .26;
    const side = x < innerWidth * .25 || x > innerWidth * .75;

    if (nearYear) {
        bear.dataset.pose = 'welcome';
        const bubble = $('#bubble');
        bubble.textContent = 'Welcome, 2027!';
        bubble.hidden = false;
    } else {
        bear.dataset.pose = top && !side ? 'sleep' : 'sit';
    }
    restTimer = setTimeout(returnTeddy, nearYear || top || side ? 2500 : 1250);
}

bear.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || grab) return;
    ignorePointerClick = false;
    clearTimeout(restTimer);
    const bounds = bear.getBoundingClientRect();
    const offset = teddyOffset();
    returnMotion?.cancel();
    returnMotion = undefined;
    setTeddyOffset(offset.x, offset.y);
    grab = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        holdX: event.clientX - bounds.left,
        holdY: event.clientY - bounds.top,
        moved: false,
    };
    bear.setPointerCapture(event.pointerId);
});

bear.addEventListener('pointermove', event => {
    if (grab) {
        if (grab.id !== event.pointerId) return;
        const distance = Math.hypot(event.clientX - grab.startX, event.clientY - grab.startY);
        if (!grab.moved && distance < 8) return;
        if (!grab.moved) {
            grab.moved = true;
            bear.classList.add('is-dragging');
            bear.dataset.pose = 'carry';
            setTeddyLook();
            reaction.getAnimations().forEach(animation => animation.cancel());
            restingArm.getAnimations().forEach(animation => animation.cancel());
            $('#bubble').hidden = true;
        }
        const slot = bearSlot.getBoundingClientRect();
        const stage = bearStage.getBoundingClientRect();
        const left = Math.max(0, stage.left) + 8;
        const top = Math.max(0, stage.top) + 8;
        const right = Math.max(left, Math.min(innerWidth, stage.right) - slot.width - 8);
        const bottom = Math.max(top, Math.min(innerHeight, stage.bottom) - slot.height - 8);
        const x = Math.max(left, Math.min(right, event.clientX - grab.holdX));
        const y = Math.max(top, Math.min(bottom, event.clientY - grab.holdY));
        setTeddyOffset(x - slot.left, y - slot.top);
        return;
    }

    if (reduce || bear.dataset.pose || event.pointerType !== 'mouse') return;
    const bounds = bear.getBoundingClientRect();
    setTeddyLook((event.clientX - bounds.left) / bounds.width - .5,
        (event.clientY - bounds.top) / bounds.height - .5);
});

bear.addEventListener('pointerleave', () => {
    if (!grab) setTeddyLook();
});

function releaseTeddy(event) {
    if (grab?.id !== event.pointerId) return;
    const moved = grab.moved;
    ignorePointerClick = moved;
    grab = undefined;
    bear.classList.remove('is-dragging');
    if (moved && event.type === 'pointerup') {
        teddyDrop(event.clientX, event.clientY);
    } else if (bear.dataset.pose) {
        restTimer = setTimeout(returnTeddy, moved ? 0 : 1000);
    }
}
bear.addEventListener('pointerup', releaseTeddy);
bear.addEventListener('pointercancel', releaseTeddy);
bear.addEventListener('lostpointercapture', releaseTeddy);
window.addEventListener('resize', () => {
    if (bear.dataset.pose || grab) resetTeddy();
});

bear.addEventListener('click', event => {
    if (ignorePointerClick && event.detail !== 0) {
        ignorePointerClick = false;
        return;
    }
    if (bearGiftAction) {
        bearGiftAction();
        return;
    }
    clearTimeout(hide);
    const bubble = $('#bubble');
    const greetings = [
        Date.now() < midnight ? 'See you at midnight!' : 'Happy New Year!',
        'This one is for you!',
        "I missed you. I\u2019m glad you\u2019re here. \u2665",
        'Pick any star to make a wish!',
        'Come dance with me!',
    ];
    bubble.textContent = greetings[page];
    bubble.hidden = false;
    if (!reduce) {
        reaction.getAnimations().forEach(animation => animation.cancel());
        restingArm.getAnimations().forEach(animation => animation.cancel());
        reaction.animate([
            { transform: 'none' },
            { transform: 'translateY(-7px) scale(1.045, .96)', offset: .15 },
            { transform: 'translateY(-29px) rotate(-7deg) scale(.98, 1.03)', offset: .42 },
            { transform: 'translateY(-12px) rotate(5deg)', offset: .68 },
            { transform: 'none' },
        ], { duration: 720, easing: 'ease-in-out' });
        restingArm.animate([
            { transform: 'rotate(0deg)' },
            { transform: 'rotate(36deg)', offset: .35 },
            { transform: 'rotate(21deg)', offset: .53 },
            { transform: 'rotate(36deg)', offset: .68 },
            { transform: 'rotate(0deg)' },
        ], { duration: 720, easing: 'ease-in-out' });
        bubble.getAnimations().forEach(animation => animation.cancel());
        bubble.animate(
            [{ transform: 'scale(0.8) translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1.35)' }
        );
    }
    hide = setTimeout(() => bubble.hidden = true, 3500);
    burst();
});
let w,h,flakes=[],parts=[],last=0;function size(){w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;flakes=Array.from({length:Math.floor(w*h/2400)},()=>[Math.random()*w,Math.random()*h,Math.random()*1.8+.4])}
function fire(x,y){let color=['#ffda84','#ffa2ad','#b8e9ff'][Math.floor(Math.random()*3)];for(let i=0;i<66;i++){let a=i*2.4,v=(1+Math.random()*3)*Math.min(1,w/700);parts.push([x,y,Math.cos(a)*v,Math.sin(a)*v,1,color])}}
function burst() {
    const scene = page;
    if (reduce) {
        if (scene === 4) playFirework(true);
        return;
    }
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            if (page !== scene) return;
            fire(w * (.08 + Math.random() * .84), h * (.1 + Math.random() * .46));
            if (scene === 4 && i === 0) playFirework(true);
        }, i * 230);
    }
}
function draw(t){ctx.clearRect(0,0,w,h);for(let f of flakes){let [x,y,r]=f;ctx.fillStyle='#fff5db';ctx.globalAlpha=.6+.36*Math.sin(t/710+x);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();if(r>2){ctx.fillRect(x-6,y-.6,12,1.2);ctx.fillRect(x-.6,y-6,1.2,12)}else if(r>1.4)f[1]=(y+.24)%h}
if(t-last>(page===4?1650:2250)){fire(w*(Math.random()<.5?.1:.9),h*(.18+Math.random()*.24));if(page===4)playFirework();last=t}
for(let p of parts){let [x,y,v,u,l,c]=p;ctx.globalAlpha=l;ctx.strokeStyle=c;ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-v*4,y-u*4);ctx.stroke();p[0]+=v;p[1]+=u;p[2]*=.98;p[3]=u*.98+.017;p[4]-=.011}parts=parts.filter(p=>p[4]>0);if(!reduce)requestAnimationFrame(draw)}
const soundToggle = $('.sound-toggle');
const effects = {
    welcome: new Audio('audio/welcome.wav'),
    click: new Audio('audio/click.wav'),
    gift: new Audio('audio/gift-open.wav'),
    firework: new Audio('audio/firework.wav'),
};
Object.values(effects).forEach(effect => { effect.preload = 'auto'; });
let effectsEnabled = true;
let soundActivated = false;
let welcomePlayed = false;
let lastFirework = -Infinity;

function playEffect(effect) {
    if (!effectsEnabled || !soundActivated) return;
    effect.currentTime = 0;
    effect.play().catch(() => {});
}

function playFirework(force = false) {
    const now = performance.now();
    if (!effectsEnabled || !soundActivated || (!force && now - lastFirework < 1400)) return;
    lastFirework = now;
    playEffect(effects.firework);
}

function updateSoundButton() {
    const active = soundActivated && effectsEnabled;
    soundToggle.setAttribute('aria-pressed', String(active));
    soundToggle.textContent = !soundActivated ? 'Play sound' : active ? 'Sound on' : 'Sound off';
}

function activateSound() {
    soundActivated = true;
    updateSoundButton();
    if (page !== 0 || welcomePlayed) return;
    playWelcome();
}

soundToggle.addEventListener('click', () => {
    if (soundActivated) effectsEnabled = !effectsEnabled;
    if (effectsEnabled) {
        activateSound();
    } else {
        Object.values(effects).forEach(effect => effect.pause());
        updateSoundButton();
    }
});

$('main').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button === soundToggle || button.disabled) return;
    if (button === bear && ignorePointerClick && event.detail !== 0) return;
    if (effectsEnabled) activateSound();
    playEffect(effects.click);
}, { capture: true });

size();show(0);draw(0);new ResizeObserver(()=>{size();if(reduce)draw(0)}).observe(canvas)

// Browsers may require a tap before allowing the welcome effect.
function playWelcome() {
    effects.welcome.play().then(() => {
        if (!effectsEnabled) return;
        welcomePlayed = true;
        soundActivated = true;
        updateSoundButton();
    }).catch(() => {});
}
playWelcome();
