const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const SHOW_HIT = false;

const DATA = {
    about: `
        <h2>About Me</h2>
        <p>Yahan apna introduction likhein.</p>
        <h3>Education</h3>
        <p>Yahan apni education likhein.</p>
        <h3>Interests</h3>
        <p>Yahan apni interests likhein.</p>
    `,
    email: 'you@example.com',
    skills: [
        ['HTML & CSS', 'Creating responsive and beautiful websites.'],
        ['JavaScript', 'Adding interactive features and animations.'],
        ['Illustrator', 'Creating illustrations and graphic designs.'],
        ['Photoshop', 'Image editing and visual design.'],
        ['Figma', 'Website layouts, UI design and prototypes.']
    ],

projects: [
    [ 'Kanji App','An interactive Japanese Kanji learning app.', '#f1b4b4', 'projects/Kanji app/index.html'],
    ['Kimono Website','A Japanese kimono website.','#ffe08a','projects/abhiii/first.html'],
    ['Cafe Website','A creative cafe website.','#c3b8ee','projects/cafe/cafe website/index.html'],
    ['Illustrator Design','My original artwork created in Adobe Illustrator.','#cfe28f','projects/pic.png'],
]

};

const NAMES = {
    about: 'ABOUT ME',
    skills: 'MY SKILLS',
    projects: 'MY PROJECTS',
    contact: 'CONTACT'
};

/* ================= DOORS ================= */

const DOORS = {
    about: {
        p: [[198, 118], [230, 133], [230, 280], [198, 296]],
        hinge: 'left',
        labelX: 212, labelY: 106, labelAngle: 22.8, labelSize: 3.5
    },
    skills: {
        p: [[271, 158], [284, 162], [284, 247], [271, 253]],
        hinge: 'left',
        labelX: 277, labelY: 147, labelAngle: 15, labelSize: 3
    },
    projects: {
        p: [[507, 134], [540, 119], [540, 294], [507, 279]],
        hinge: 'right',
        labelX: 524, labelY: 105, labelAngle: -22.5, labelSize: 3
    },
    contact: {
        p: [[451, 162], [464, 158], [464, 253], [451, 247]],
        hinge: 'right',
        labelX: 458, labelY: 147, labelAngle: -15, labelSize: 3
    }
};

const pts = points => points.map(p => p.join(',')).join(' ');

let inHall = false;
let busy = false;
let currentScene = null;
let targetScale = 1;
let currentScale = 1;
let walkMotion = 0;
let hovered = null;

const doorEls = {};

/* ================= LOADER ================= */

const progress = { value: 0 };

const imageLoading = Promise.all(
    $$('img').map(img => img.decode().catch(() => null))
);

gsap.to(progress, {
    value: 100,
    duration: 2,
    ease: 'power1.inOut',

    onUpdate() {
        const n = Math.round(progress.value);
        $('#pct').textContent = n + '%';
        $('.fill').style.clipPath = `inset(${100 - n}% 0 0 0)`;
    },

    onComplete() {
        imageLoading.then(() => {
            gsap.timeline()
                .to('#loader', {
                    autoAlpha: 0,
                    duration: .8,
                    onComplete: () => {
                        $('#loader').style.display = 'none';
                    }
                })
                .from('#hstage', {
                    clipPath: 'inset(0 100% 0 0)',
                    duration: 1.5,
                    ease: 'power2.inOut',
                    clearProps: 'clipPath'
                })
                .from('#handle', {
                    scale: 0,
                    ease: 'back.out(3)'
                })
                .to('#hint', {
                    autoAlpha: 1
                });
        });
    }
});

/* ================= HOUSE -> HALL ================= */

$('#handle').addEventListener('click', () => {
    const st = $('#hstage');

    const S = Math.min(
        innerWidth / (st.clientWidth * .2039),
        innerHeight / (st.clientHeight * .504)
    ) * 1.2;

    gsap.set('.wash', { display: 'none' });
    gsap.set('#doorHit .leaf, .glow', {
        visibility: 'visible'
    });
    gsap.set('#handle', { autoAlpha: 0 });

    gsap.timeline({ onComplete: enterHall })
        .to('#hint', {
            autoAlpha: 0,
            duration: .3
        })
        .to('.leaf.l', {
            rotateY: 78,
            duration: 1.4,
            ease: 'power3.inOut'
        }, 0)
        .to('.leaf.r', {
            rotateY: -78,
            duration: 1.4,
            ease: 'power3.inOut'
        }, 0)
        .to(st, {
            scale: S,
            transformOrigin: '50.4% 51.35%',
            duration: 2,
            ease: 'power3.in'
        }, .5)
        .to('#flash', {
            autoAlpha: 1,
            duration: .5
        }, '-=.5');
});

function view(scale) {
    const k = $('#stage').clientWidth / 736;

    return {
        scale,
        x: (1 - scale) * 370 * k,
        y: (1 - scale) * 205 * k
    };
}

function enterHall() {
    $('#house').style.display = 'none';
    $('#hall').style.display = 'block';

    gsap.set('#hz', view(1));

    gsap.timeline({
        onComplete() {
            inHall = true;
        }
    })
        .to('#flash', {
            autoAlpha: 0,
            duration: 1
        }, 0)
        .fromTo('#stage',
            { scale: 1.2 },
            {
                scale: 1,
                duration: 1.5,
                ease: 'power3.out'
            }, .2)
        .fromTo('#char',
            { autoAlpha: 0, y: 25 },
            {
                autoAlpha: 1,
                y: 0,
                duration: 1.2
            }, .8)
        .to('#hint2', {
            autoAlpha: 1
        }, 1.2);
}

/* ================= SVG SETUP ================= */

const svg = $('#hs');
svg.style.pointerEvents = 'all';

svg.insertAdjacentHTML('afterbegin', `
    <defs>
        <radialGradient id="doorGlow" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stop-color="#fff7d6"/>
            <stop offset="60%" stop-color="#ffd36b"/>
            <stop offset="100%" stop-color="#ffb400"/>
        </radialGradient>
    </defs>
`);/* ================= DOOR GEOMETRY ================= */

function animateDoorPoints(door, progress) {
    const P = door.p;

    const ang = progress * 80 * Math.PI / 180;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const hingeIdx = door.hinge === 'left' ? [0, 3] : [1, 2];
    const freeIdx = door.hinge === 'left' ? [1, 2] : [0, 3];

    const hx = (
        P[hingeIdx[0]][0] + P[hingeIdx[1]][0]
    ) / 2;

    const cy = (
        Math.min(...P.map(p => p[1])) +
        Math.max(...P.map(p => p[1]))
    ) / 2;

    const D = 260;
    const out = P.map(p => [...p]);

    freeIdx.forEach(i => {
        const off = P[i][0] - hx;
        const depth = Math.abs(off) * sinA;
        const f = D / (D + depth);

        out[i] = [
            hx + off * cosA * f,
            cy + (P[i][1] - cy) * f
        ];
    });

    return out;
}

function signDraw(key) {
    const d = DOORS[key];
    const g = $(`.dr[data-k="${key}"] .door-sign`);

    const w = NAMES[key].length * d.labelSize * .55 + d.labelSize;
    const h = d.labelSize * 1.5;

    g.setAttribute(
        'transform',
        `translate(${d.labelX} ${d.labelY}) skewY(${d.labelAngle})`
    );

    const r = $('rect', g);

    r.setAttribute('x', -w / 2);
    r.setAttribute('y', -h / 2);
    r.setAttribute('width', w);
    r.setAttribute('height', h);
    r.setAttribute('rx', h / 2);

    $('text', g).setAttribute('font-size', d.labelSize);
}

/* ================= HIT TEST ================= */

function pointInPoly(poly, x, y) {
    let inside = false;

    for (
        let i = 0, j = poly.length - 1;
        i < poly.length;
        j = i++
    ) {
        const [xi, yi] = poly[i];
        const [xj, yj] = poly[j];

        if (
            (yi > y) !== (yj > y) &&
            x < (xj - xi) * (y - yi) / (yj - yi) + xi
        ) {
            inside = !inside;
        }
    }

    return inside;
}

function doorAt(e) {
    const pt = svg.createSVGPoint();

    pt.x = e.clientX;
    pt.y = e.clientY;

    const p = pt.matrixTransform(
        svg.getScreenCTM().inverse()
    );

    return Object.keys(DOORS).find(key =>
        pointInPoly(DOORS[key].p, p.x, p.y)
    );
}

/* ================= BUILD DOORS ================= */

Object.entries(DOORS).forEach(([key, door], index) => {
    svg.insertAdjacentHTML('beforeend', `
        <g class="dr" data-k="${key}">
            <polygon
                class="door-opening"
                points="${pts(door.p)}">
            </polygon>

            <polygon
                class="lf"
                points="${pts(door.p)}">
            </polygon>

            <g class="door-sign">
                <g class="sign-float">
                    <rect></rect>
                    <text class="door-label">${NAMES[key]}</text>
                </g>
            </g>
        </g>
    `);

    const el = svg.lastElementChild;

    el.leaf = el.querySelector('.lf');
    el.sign = el.querySelector('.door-sign');
    el.opening = el.querySelector('.door-opening');

    el.opening.style.fill = 'url(#doorGlow)';

    gsap.set(el.opening, { opacity: 0 });

    el.leaf.style.fill = 'transparent';
    el.leaf.style.stroke = 'none';

    el.swing = { progress: 0 };

    el.applySwing = value => {
        el.leaf.setAttribute(
            'points',
            pts(animateDoorPoints(door, value))
        );
    };

    el.float = gsap.to(
        el.querySelector('.sign-float'),
        {
            y: -1.5,
            duration: 3 + index * .35,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        }
    );

    signDraw(key);
    doorEls[key] = el;
});

/* DEBUG */

if (SHOW_HIT) {
    Object.entries(DOORS).forEach(([key, door]) => {
        svg.insertAdjacentHTML('beforeend', `
            <polygon
                points="${pts(door.p)}"
                fill="rgba(255,0,0,0.25)"
                stroke="red"
                stroke-width="0.6"
                style="pointer-events:none">
            </polygon>
        `);
    });
}

/* ================= HOVER ================= */

function peek(key, on) {
    const el = doorEls[key];

    if (!el || el.classList.contains('open')) return;

    el.classList.toggle('peeking', on);

    el.leaf.style.fill = 'transparent';
    el.leaf.style.stroke = on ? '#2a2733' : 'none';

    gsap.to(el.opening, {
        opacity: on ? .55 : 0,
        duration: .4
    });

    gsap.to(el.swing, {
        progress: on ? .12 : 0,
        duration: .45,
        ease: on ? 'power2.out' : 'power2.inOut',
        overwrite: true,

        onUpdate() {
            el.applySwing(el.swing.progress);
        }
    });
}

svg.addEventListener('pointermove', e => {
    if (!inHall || busy || currentScene) {
        svg.style.cursor = 'default';
        return;
    }

    const key = doorAt(e) || null;

    svg.style.cursor = key ? 'pointer' : 'default';

    if (key === hovered) return;

    if (hovered) peek(hovered, false);

    hovered = key;

    if (key) peek(key, true);
});

svg.addEventListener('pointerleave', () => {
    if (hovered) peek(hovered, false);
    hovered = null;
});


/* ================= DOOR CLICK ================= */

svg.addEventListener('click', e => {
    if (!inHall || busy || currentScene) return;

    const key = doorAt(e);

    if (key) openDoor(key);
});

/* ================= SPARKLES ================= */

function sparkle(cx, cy) {
    for (let i = 0; i < 16; i++) {
        const c = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'circle'
        );

        c.setAttribute('cx', cx);
        c.setAttribute('cy', cy);

        c.setAttribute(
            'r',
            (Math.random() * 1.2 + .4).toFixed(2)
        );

        c.setAttribute('fill', '#fff7d6');
        c.style.pointerEvents = 'none';

        svg.appendChild(c);

        gsap.to(c, {
            attr: {
                cx: cx + (Math.random() - .5) * 30,
                cy: cy - Math.random() * 30
            },
            opacity: 0,
            duration: 1.4 + Math.random(),
            delay: .3 + Math.random() * .4,
            ease: 'power2.out',
            onComplete: () => c.remove()
        });
    }
}

/* ================= OPEN DOOR ================= */

function openDoor(key) {
    if (busy) return;

    busy = true;

    const el = doorEls[key];
    const door = DOORS[key];

    const xs = door.p.map(p => p[0]);
    const ys = door.p.map(p => p[1]);

    const cx = (
        Math.min(...xs) + Math.max(...xs)
    ) / 2;

    const cy = (
        Math.min(...ys) + Math.max(...ys)
    ) / 2;

    const stage = $('#stage').getBoundingClientRect();
    const k = $('#stage').clientWidth / 736;

    const doorH = Math.max(...ys) - Math.min(...ys);
    const doorW = Math.max(...xs) - Math.min(...xs);

    const scale = gsap.utils.clamp(
        1.5,
        8,
        Math.min(
            innerHeight * .8 / (doorH * k),
            innerWidth * .7 / (doorW * k)
        )
    );

    hovered = null;

    el.float.pause();
    el.classList.remove('peeking');
    el.classList.add('open');

    el.leaf.style.fill = 'transparent';
    el.leaf.style.stroke = '#2a2733';

    gsap.to('#char', {
        autoAlpha: 0,
        duration: .5
    });

    gsap.to('#hint2', {
        autoAlpha: 0,
        duration: .3
    });

    sparkle(cx, cy);

    gsap.timeline({
        onComplete() {
            showScene(key);

            gsap.to('#flash', {
                autoAlpha: 0,
                duration: .8,
                delay: .2
            });
        }
    })
        .to(el.swing, {
            progress: 1,
            duration: 1.6,
            ease: 'power2.inOut',

            onUpdate() {
                el.applySwing(el.swing.progress);
            }
        }, 0)
        .to(el.opening, {
            opacity: 1,
            duration: 1.1,
            ease: 'power2.in'
        }, .2)
        .to(el.sign, {
            opacity: 0,
            duration: .3
        }, 0)
        .to('#hall', {
            x: -3,
            duration: .06,
            repeat: 5,
            yoyo: true,
            ease: 'none'
        }, 1.1)
        .to('#hz', {
            scale,
            x: innerWidth / 2 - stage.left - cx * k * scale,
            y: innerHeight / 2 - stage.top - cy * k * scale,
            duration: 1.8,
            ease: 'power3.inOut'
        }, .5)
        .to('#flash', {
            autoAlpha: 1,
            duration: .5
        }, 1.3);
}/* ================= WALKING ================= */

function walk(amount) {
    if (!inHall || busy || currentScene) return;

    targetScale = gsap.utils.clamp(
        1,
        2.8,
        targetScale + amount
    );
}

window.addEventListener('wheel', e => {
    walk(e.deltaY * .0012);
}, { passive: true });

let touchY = 0;

window.addEventListener('touchstart', e => {
    touchY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchmove', e => {
    const nextY = e.touches[0].clientY;

    walk((touchY - nextY) * .004);

    touchY = nextY;
}, { passive: true });

window.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') walk(.25);
    if (e.key === 'ArrowDown') walk(-.25);
    if (e.key === 'Escape') closeScene();
});

/* ================= WALK ANIMATION ================= */

gsap.ticker.add(() => {
    if (!inHall || busy) return;

    const diff = targetScale - currentScale;

    currentScale += diff * .07;

    walkMotion += (
        (Math.abs(diff) > .002 ? 1 : 0) - walkMotion
    ) * .12;

    gsap.set('#hz', view(currentScale));

    gsap.set('#char', {
        y: -Math.abs(Math.sin(currentScale * 70)) * 10 * walkMotion,
        rotation: Math.sin(currentScale * 70) * 2 * walkMotion
    });

    const walkP = gsap.utils.clamp(
        0,
        1,
        (currentScale - 1) / 1.8
    );

    gsap.set('#hint2', {
        autoAlpha: inHall && !currentScene ? 1 - walkP : 0
    });

    Object.values(doorEls).forEach(el => {
        if (el.classList.contains('open')) return;

        el.applySwing(
            Math.max(walkP, el.swing.progress)
        );
    });
});

/* ================= ABOUT ME: 3D CLOUD JOURNEY ================= */

let aboutScene3D = null;
let aboutCamera3D = null;
let aboutRenderer3D = null;

let aboutCloudObjects = [];
let aboutTextObjects = [];

let aboutTargetZ = 0;
let aboutCurrentZ = 0;

let aboutAnimationFrame = null;
let aboutInitialized = false;
let aboutTouchY = 0;

/* CREATE TEXT IN 3D SPACE */

function makeAboutTextSprite(title, subtitle) {
    const canvas = document.createElement('canvas');

    canvas.width = 1200;
    canvas.height = 420;

    const ctx = canvas.getContext('2d');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 88px Mulish, Arial, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#526c83';
    ctx.fillStyle = '#ffffff';

    ctx.strokeText(title, 600, 165);
    ctx.fillText(title, 600, 165);

    if (subtitle) {
        ctx.font = '34px Mulish, Arial, sans-serif';
        ctx.fillStyle = '#526c83';
        ctx.fillText(subtitle, 600, 275);
    }

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false
    });

    const sprite = new THREE.Sprite(material);

    sprite.scale.set(18, 6.3, 1);

    return sprite;
}

/* INITIALIZE THREE.JS SCENE */

function initAbout3D() {
    if (aboutInitialized) {
        aboutTargetZ = 0;
        aboutCurrentZ = 0;
        aboutCamera3D.position.z = 0;
        return;
    }

    const canvas = $('#aboutCanvas');

    aboutScene3D = new THREE.Scene();

    aboutScene3D.background = new THREE.Color('#dff2fb');

    aboutScene3D.fog = new THREE.Fog(
        '#dff2fb',
        45,
        190
    );

    aboutCamera3D = new THREE.PerspectiveCamera(
        65,
        innerWidth / innerHeight,
        0.1,
        300
    );

    aboutCamera3D.position.set(0, 0, 0);

    aboutRenderer3D = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false
    });

    aboutRenderer3D.setPixelRatio(
        Math.min(devicePixelRatio, 2)
    );

    aboutRenderer3D.setSize(
        innerWidth,
        innerHeight
    );

    const light = new THREE.AmbientLight(
        0xffffff,
        1.2
    );

    aboutScene3D.add(light);

    /* LOAD CLOUD IMAGE */

    const loader = new THREE.TextureLoader();

    loader.load(
        'images/cloud.png',

        texture => {
            const cloudPositions = [
                [-9, 4, -12, 12],
                [9, 2, -20, 10],
                [-10, -3, -30, 13],
                [10, 4, -40, 12],
                [-8, 3, -52, 11],
                [9, -3, -64, 13],
                [-10, 4, -76, 12],
                [10, 2, -88, 13],
                [-9, -3, -101, 12],
                [9, 4, -114, 13],
                [-10, 2, -127, 12],
                [8, -3, -140, 13],
                [-5, 4, -153, 11],
                [7, 3, -166, 13]
            ];

            cloudPositions.forEach(([x, y, z, size], i) => {
                const material = new THREE.SpriteMaterial({
                    map: texture,
                    transparent: true,
                    opacity: 0.95,
                    depthWrite: false
                });

                const cloud = new THREE.Sprite(material);

                cloud.position.set(x, y, z);

                cloud.scale.set(
                    size,
                    size * (255 / 373),
                    1
                );

                cloud.userData.baseX = x;
                cloud.userData.phase = i * 0.7;

                aboutScene3D.add(cloud);
                aboutCloudObjects.push(cloud);
            });
        },

        undefined,

        () => {
            console.warn('Could not load images/cloud.png');
        }
    );

    /* 3D TEXT STOPS */

    const textStops = [
        [0, 'WELCOME TO MY WORLD', 'SCROLL TO EXPLORE'],
        [-34, 'HELLO, I’M RABIYA', 'A CREATIVE WEB DESIGNER'],
        [-72, 'DESIGN & CREATIVITY', 'Turning ideas into digital experiences'],
        [-110, 'MY JOURNEY', 'Learning, creating and exploring'],
        [-148, 'ALWAYS CREATING', 'Thank you for visiting my portfolio']
    ];

    textStops.forEach(([z, title, subtitle]) => {
        const textSprite = makeAboutTextSprite(
            title,
            subtitle
        );

        textSprite.position.set(0, 0, z - 12);

        aboutScene3D.add(textSprite);
        aboutTextObjects.push(textSprite);
    });

    aboutInitialized = true;

    /* ANIMATION LOOP */

    const animate = () => {
        aboutAnimationFrame = requestAnimationFrame(animate);

        aboutCurrentZ += (
            aboutTargetZ - aboutCurrentZ
        ) * 0.075;

        aboutCamera3D.position.z = aboutCurrentZ;

        const time = performance.now() * 0.00035;

        aboutCloudObjects.forEach(cloud => {
            cloud.position.x =
                cloud.userData.baseX +
                Math.sin(time + cloud.userData.phase) * 0.65;

            cloud.position.y +=
                Math.sin(time * 1.4 + cloud.userData.phase) * 0.0015;
        });

        aboutRenderer3D.render(
            aboutScene3D,
            aboutCamera3D
        );
    };

    animate();
}
/* MOVE CAMERA FORWARD */

function moveAboutForward(amount) {
    if (
        currentScene !== 'aboutScene' ||
        !aboutInitialized
    ) {
        return;
    }

    aboutTargetZ = THREE.MathUtils.clamp(
        aboutTargetZ - amount,
        -158,
        0
    );
}

/* MOUSE WHEEL */

$('#aboutScene').addEventListener('wheel', e => {
    if (currentScene !== 'aboutScene') return;

    e.preventDefault();

    moveAboutForward(e.deltaY * 0.075);

}, { passive: false });

/* TOUCH START */

$('#aboutScene').addEventListener('touchstart', e => {
    aboutTouchY = e.touches[0].clientY;
}, { passive: true });

/* TOUCH MOVE */

$('#aboutScene').addEventListener('touchmove', e => {
    if (currentScene !== 'aboutScene') return;

    e.preventDefault();

    const nextY = e.touches[0].clientY;

    moveAboutForward(
        (aboutTouchY - nextY) * 0.12
    );

    aboutTouchY = nextY;

}, { passive: false });

/* RESIZE */

window.addEventListener('resize', () => {
    if (!aboutCamera3D || !aboutRenderer3D) return;

    aboutCamera3D.aspect = innerWidth / innerHeight;

    aboutCamera3D.updateProjectionMatrix();

    aboutRenderer3D.setSize(
        innerWidth,
        innerHeight
    );
});

/* ================= SCENES ================= */

function showPanel(key) {
    if (key === 'about') {
        $('#sec').innerHTML = DATA.about;
    }

    if (key === 'contact') {
        $('#sec').innerHTML = `
            <h2>Contact</h2>
            <p>Thank you for visiting my portfolio! Feel free to contact me.</p>

            <h3>Let's Connect</h3>

            <p>Email: ${DATA.email}</p>

            <p>
                <a class="btn" href="mailto:${DATA.email}">
                    Send me an email
                </a>
            </p>
        `;
    }

    $('#content').scrollTop = 0;
}

/* OPEN SCENE */

function showScene(key) {
    let id;

    if (key === 'projects') {
        id = 'win';
    }
    else if (key === 'skills') {
        id = 'sky';
    }
    else if (key === 'about') {
        id = 'aboutScene';
    }
    else {
        id = 'panel';
        showPanel(key);
    }

    currentScene = id;

    gsap.set('#' + id, {
        display: id === 'panel' ? 'grid' : 'block',
        clipPath: 'circle(0% at 50% 50%)'
    });

    gsap.to('#' + id, {
        clipPath: 'circle(150% at 50% 50%)',
        duration: 1.1,
        ease: 'power3.inOut'
    });

    if (id === 'panel') {
        gsap.from('#sec', {
            y: 30,
            autoAlpha: 0,
            duration: 1,
            delay: .4
        });

        gsap.from('#panel .side img', {
            rotateY: -65,
            autoAlpha: 0,
            duration: 1.2,
            delay: .3,
            ease: 'power3.out'
        });
    }

    /* UPDATED PROJECT ANIMATION */

    if (id === 'win') {
        gsap.from('.project-heading', {
            y: -30,
            autoAlpha: 0,
            duration: .8,
            ease: 'power2.out'
        });

        gsap.from('.project-hanger', {
            y: -60,
            autoAlpha: 0,
            stagger: .15,
            duration: 1,
            delay: .2,
            ease: 'back.out(1.5)'
        });
    }

    if (id === 'sky') {
        gsap.from('.tv-item', {
            scale: 0,
            autoAlpha: 0,
            stagger: .12,
            delay: .4,
            ease: 'back.out(2)'
        });
    }

    if (id === 'aboutScene') {
        initAbout3D();
    }
}

function closeScene() {
    if (!currentScene) return;

    const id = currentScene;

    gsap.to('#' + id, {
        clipPath: 'circle(0% at 50% 50%)',
        duration: .8,
        ease: 'power3.inOut',

        onComplete() {
            gsap.set('#' + id, {
                display: 'none',
                clearProps: 'clipPath'
            });

            $('#content').scrollTop = 0;

            gsap.set('#skillPopup', {
                autoAlpha: 0,
                clearProps: 'transform'
            });

            gsap.set('#skillsShade', {
                autoAlpha: 0
            });

            if (id === 'aboutScene') {
                aboutTargetZ = 0;
                aboutCurrentZ = 0;

                if (aboutCamera3D) {
                    aboutCamera3D.position.z = 0;
                }
            }

            currentScene = null;

            Object.values(doorEls).forEach(el => {
                el.classList.remove('open', 'peeking');

                el.swing.progress = 0;
                el.applySwing(0);

                el.leaf.style.fill = 'transparent';
                el.leaf.style.stroke = 'none';

                gsap.set(el.opening, { opacity: 0 });
                gsap.set(el.sign, { clearProps: 'opacity' });

                el.float.resume();
            });

            gsap.set('#hall', {
                clearProps: 'transform'
            });

            gsap.to('#hz', {
                ...view(currentScale),
                duration: 1.1,
                ease: 'power3.inOut',

                onComplete() {
                    busy = false;
                }
            });

            gsap.to(['#char', '#hint2'], {
                autoAlpha: 1,
                duration: .8
            });
        }
    });
}

$$('.back').forEach(button => {
    button.type = 'button';
    button.addEventListener('click', closeScene);
});

/* =====================================
   PROJECTS - HANGING CLOTHESLINE
===================================== */


/* ==========================================
   PROJECTS - COMPLETE COLOUR REVEAL SYSTEM
========================================== */

const projectTrack = $('#projectTrack');
const projectScene = $('#win');

if (projectTrack && projectScene) {

    const positions = [
        { left: 13, top: 34 },
        { left: 38, top: 40 },
        { left: 63, top: 33 },
        { left: 87, top: 39 }
    ];

    /* CREATE PROJECTS */

    DATA.projects.forEach((project, index) => {

        const pos = positions[index] || {
            left: 15 + index * 20,
            top: 35
        };

        const hanger = document.createElement('div');

        hanger.className = 'project-hanger';

        hanger.style.left = pos.left + '%';
        hanger.style.top = pos.top + '%';

        hanger.innerHTML = `
            <div class="project-swing">

                <div class="project-string"></div>

                <div class="project-clip"></div>

                <button
                    class="project-card"
                    type="button"
                    aria-expanded="false"
                >

                    <div
                        class="project-art"
                        style="--project-color:${project[2]}"
                    >

                        <span class="project-number">
                            PROJECT 0${index + 1}
                        </span>

                        <strong>${project[0]}</strong>

                    </div>

                    <span class="project-card-title">
                        ${project[0]}
                    </span>

                    <span class="project-tap">
                        CLICK TO EXPLORE
                    </span>

                    <span class="project-description">
                        ${project[1]}
                    </span>

                </button>

            </div>
        `;

        projectTrack.appendChild(hanger);

    });

    const cards = [
        ...projectTrack.querySelectorAll('.project-card')
    ];

    /* MOUSE PROXIMITY */

    projectScene.addEventListener('pointermove', event => {

        const rect = projectScene.getBoundingClientRect();

        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;

        projectScene.style.setProperty(
            '--mouse-x',
            mouseX + 'px'
        );

        projectScene.style.setProperty(
            '--mouse-y',
            mouseY + 'px'
        );

        cards.forEach(card => {

            const cardRect = card.getBoundingClientRect();

            const x = cardRect.left + cardRect.width / 2;
            const y = cardRect.top + cardRect.height / 2;

            const distance = Math.hypot(
                event.clientX - x,
                event.clientY - y
            );

            card.classList.toggle(
                'is-near',
                distance < 230
            );

        });

    });

    /* RESET COLOUR */

    projectScene.addEventListener('pointerleave', () => {

        projectScene.style.setProperty(
            '--mouse-x',
            '-500px'
        );

        projectScene.style.setProperty(
            '--mouse-y',
            '-500px'
        );

        cards.forEach(card => {
            card.classList.remove('is-near');
        });

    });

    /* CLICK PROJECT */


/* CARD CLICK - OPEN PROJECT WEBSITE */

$$('.project-card').forEach((card, index) => {
    card.addEventListener('click', () => {
        const projectUrl = DATA.projects[index][3];

        if (projectUrl) {
            window.location.href = projectUrl;
        }
    });
});


    /* HANGING ANIMATION */

    projectTrack.querySelectorAll('.project-swing')
        .forEach((item, index) => {

            gsap.to(item, {

                rotation: index % 2 === 0 ? 2 : -2,

                duration: 3 + index * .4,

                repeat: -1,

                yoyo: true,

                ease: 'sine.inOut'

            });

        });

}


/* ================= CLOSE SKILL POPUP ================= */

/* ================= SKILLS POPUP ================= */

/* ================= SKILLS MONITORS ================= */

const tvWorld = $('#tvWorld');

const skillCards = [
    {
        title: 'HTML & CSS',
        image: 'images/skill-html.png',
        category: 'WEB DEVELOPMENT',
        description: 'Creating responsive and beautiful websites.'
    },
    {
        title: 'Figma',
        image: 'images/skill-figma.png',
        category: 'UI / UX DESIGN',
        description: 'Website layouts, UI design and prototypes.'
    },
    {
        title: 'Illustrator',
        image: 'images/skill-illustrator.png',
        category: 'GRAPHIC DESIGN',
        description: 'Creating illustrations and graphic designs.'
    },
    {
        title: 'Python',
        image: 'images/skill-python.png',
        category: 'PROGRAMMING',
        description: 'Learning programming with Python.'
    },
    {
        title: 'Languages',
        image: 'images/lang-english.png',
        category: 'LANGUAGES',
        description: 'Multilingual communication and web localization.'
    }
];

if (tvWorld) {
    tvWorld.innerHTML = '';

    skillCards.forEach((skill) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tv-item';
        btn.innerHTML = `<img src="${skill.image}" alt="${skill.title}">`;
        tvWorld.appendChild(btn);
    });
}



const skillsShade = $('#skillsShade');
const skillPopup = $('#skillPopup');
const skillTitle = $('#skillTitle');
const skillDescription = $('#skillDescription');
const skillDate = $('#skillDate');
const skillCategory = $('#skillCategory');
const skillPreviewImage = $('#skillPreviewImage');
const skillClose = $('#skillClose');

if (tvWorld) {
    tvWorld.innerHTML = '';

    skillCards.forEach((skill, index) => {
        const item = document.createElement('button');

        item.type = 'button';
        item.className = 'tv-item';
        item.dataset.skill = index;
        item.setAttribute('aria-label', skill.title);

        item.innerHTML = `
            <img src="${skill.image}" alt="${skill.title}">
        `;

        item.addEventListener('click', () => {
            openSkill(index);
        });

        tvWorld.appendChild(item);
    });
}

/* ================= OPEN SKILL POPUP ================= */

function openSkill(index) {
    const skill = skillCards[index];

    if (!skill) return;

    skillTitle.textContent = skill.title;
    skillDescription.textContent = skill.description;
    skillDate.textContent = String(index + 1).padStart(2, '0');

    if (skillCategory) {
        skillCategory.textContent = skill.category;
    }

    if (skillPreviewImage) {
        skillPreviewImage.src = skill.image;
        skillPreviewImage.alt = skill.title;
        skillPreviewImage.style.display = 'block';
    }

    skillsShade.classList.add('active');
    skillPopup.classList.add('active');
}

/* ================= CLOSE SKILL POPUP ================= */

function closeSkillPopup() {
    skillsShade.classList.remove('active');
    skillPopup.classList.remove('active');
}

skillsShade.addEventListener('click', closeSkillPopup);
skillClose.addEventListener('click', closeSkillPopup);