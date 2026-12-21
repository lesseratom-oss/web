
// ======================================
// THE PLAYROOM - ANIMATED HOUSE RPG
// ======================================

const canvas = document.getElementById("house-map");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const TILE = 32;

// ======================================
// CHARACTER
// ======================================

const character = {
    x: 700,
    y: 550,
    speed: 190,
    direction: "down",
    moving: false,
    walkTime: 0,
    idleTime: 0
};

const keys = {};

const mascot = new Image();
mascot.src = "assets/img/mascot.png";

// Walking animation sprites
const characterSprites = {
    down: [],
    up: [],
    left: [],
    right: []
};

const spritePrefixes = {
    down: "f",
    up: "b",
    left: "l",
    right: "r"
};

for (const direction in spritePrefixes) {
    for (let i = 1; i <= 6; i++) {
        const sprite = new Image();

        sprite.src =
            `assets/img/character/${spritePrefixes[direction]}${i}.png`;

        characterSprites[direction].push(sprite);
    }
}

// ======================================
// NEW CHARACTER POSES
// ======================================

const poseImages = {
    sofa: new Image(),
    bed: new Image(),
    shelf: new Image(),
    desk: new Image()
};

poseImages.sofa.src = "assets/img/character/sit.png";
poseImages.bed.src = "assets/img/character/sleep.png";
poseImages.shelf.src = "assets/img/character/read.png";
poseImages.desk.src = "assets/img/character/computer.png";

// Position and size of each complete pose image.
// These can be adjusted later if needed.

const posePositions = {
    sofa: {
        x: 80,
        y: 70,
        w: 190,
        h: 172
    },

    bed: {
        x: 642,
        y: 55,
        w: 195,
        h: 200
    },

    shelf: {
        x: 80,
        y: 400,
        w: 150,
        h: 127
    },

    desk: {
        x: 625,
        y: 320,
        w: 215,
        h: 123
    }
};

let activePose = null;

const dialogue = document.getElementById("character-dialogue-text");
const characterName = document.getElementById("character-name");
const atticButton = document.getElementById("attic-button");

let lastTime = 0;

// ======================================
// FURNITURE
// ======================================

const furniture = [
    {
        name: "Pink Sofa",
        x: 95, y: 145, w: 160, h: 75,
        message: "My favorite sofa! It's so soft and fluffy.",
        type: "sofa"
    },
    {
        name: "Coffee Table",
        x: 285, y: 160, w: 90, h: 55,
        message: "A little table for my afternoon tea!",
        type: "table"
    },
    {
        name: "Pink Bed",
        x: 650, y: 130, w: 175, h: 105,
        message: "Five more minutes, please...",
        type: "bed"
    },
    {
        name: "Bookshelf",
        x: 95, y: 405, w: 120, h: 120,
        message: "So many books! Which one should I read?",
        type: "shelf"
    },
    {
        name: "Computer Desk",
        x: 650, y: 405, w: 165, h: 90,
        message: "My computer! I spend way too much time here.",
        type: "desk"
    },
    {
        name: "Game Console",
        x: 740, y: 510, w: 90, h: 45,
        message: "Let's play something!",
        type: "console"
    }
];

// ======================================
// NAVIGATION
// ======================================

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".page").forEach(page => {
            page.classList.remove("active");
        });

        button.classList.add("active");

        const page = document.getElementById(button.dataset.page);

        if (page) page.classList.add("active");
    });
});

// ======================================
// DRAWING HELPERS
// ======================================

function rect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function stroke(x, y, w, h, color = "#986b7e", width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.strokeRect(x, y, w, h);
}

function roundedRect(x, y, w, h, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
}

function label(value, x, y, size = 16, color = "#805b70") {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px Nunito, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(value, x, y);
}

function line(x1, y1, x2, y2, color, width = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

// ======================================
// TILE FLOOR
// ======================================

function drawTile(x, y, color, detail) {
    rect(x, y, TILE, TILE, color);

    rect(x + 4, y + 4, 4, 4, detail);
    rect(x + 22, y + 20, 5, 4, detail);

    stroke(x, y, TILE, TILE, "rgba(130,90,110,0.13)", 1);
}

function drawFloor() {
    const rooms = [
        { x: 40, y: 40, w: 420, h: 260, a: "#efd2b8", b: "#e9c4a5", d: "#f8e4d0" },
        { x: 480, y: 40, w: 440, h: 260, a: "#f5cce0", b: "#edbad4", d: "#ffe8f2" },
        { x: 40, y: 320, w: 420, h: 280, a: "#d9c8ed", b: "#cbb7e2", d: "#eee3fa" },
        { x: 480, y: 320, w: 440, h: 280, a: "#f4cbd8", b: "#eebacb", d: "#ffe5ed" }
    ];

    rect(0, 0, WIDTH, HEIGHT, "#d98eae");

    rooms.forEach((room, roomIndex) => {
        for (let y = room.y; y < room.y + room.h; y += TILE) {
            for (let x = room.x; x < room.x + room.w; x += TILE) {
                const col = Math.floor((x - room.x) / TILE);
                const row = Math.floor((y - room.y) / TILE);

                if (roomIndex === 2) {
                    drawTile(x, y, room.a, room.d);

                    if ((row + col) % 4 === 0) {
                        label("✦", x + 16, y + 22, 10, "#ad91ca");
                    }
                } else {
                    const color = (row + col) % 2 === 0
                        ? room.a
                        : room.b;

                    drawTile(x, y, color, room.d);
                }
            }
        }
    });
}

// ======================================
// WALLS AND DOORS
// ======================================

function drawWalls() {
    rect(0, 0, 960, 40, "#d98eae");
    rect(0, 0, 40, 640, "#d98eae");
    rect(920, 0, 40, 640, "#d98eae");
    rect(0, 600, 960, 40, "#d98eae");

    rect(0, 34, 960, 6, "#f8c9dc");
    rect(34, 0, 6, 640, "#f8c9dc");
    rect(920, 34, 6, 566, "#f8c9dc");

    // Vertical dividers
    rect(460, 40, 12, 170, "#c98ba8");
    rect(460, 270, 12, 30, "#c98ba8");

    rect(460, 320, 12, 110, "#c98ba8");
    rect(460, 490, 12, 110, "#c98ba8");

    // Horizontal dividers
    rect(40, 300, 170, 12, "#c98ba8");
    rect(270, 300, 190, 12, "#c98ba8");

    rect(480, 300, 160, 12, "#c98ba8");
    rect(700, 300, 220, 12, "#c98ba8");

    // Doorway decorations
    rect(210, 296, 60, 20, "#b97e9b");
    rect(640, 296, 60, 20, "#b97e9b");
    rect(455, 210, 22, 60, "#f0c2d7");
    rect(455, 430, 22, 60, "#f0c2d7");

    drawWindow(125, 40);
    drawWindow(690, 40);
    drawWindow(130, 582);

    drawWallPicture(300, 48, "♡");
    drawWallPicture(815, 48, "✿");

    // Locked attic door
    rect(865, 320, 40, 65, "#956a88");
    rect(870, 325, 30, 55, "#b88aa7");
    stroke(870, 325, 30, 55, "#805d79");
    roundedRect(892, 350, 5, 5, 3, "#f8e1a7");
    label("?", 885, 345, 18, "#fff4fa");
}

function drawWindow(x, y) {
    rect(x - 5, y - 5, 100, 22, "#fff0e9");
    rect(x, y, 90, 12, "#a9d9e8");
    stroke(x, y, 90, 12, "#fffaf5", 3);

    rect(x + 43, y, 4, 12, "#fffaf5");
    rect(x, y + 5, 90, 3, "#fffaf5");

    rect(x - 8, y - 4, 10, 23, "#e99cbd");
    rect(x + 88, y - 4, 10, 23, "#e99cbd");
}

function drawWallPicture(x, y, symbol) {
    rect(x, y, 55, 42, "#fff4e9");
    stroke(x, y, 55, 42, "#c88da9", 3);
    label(symbol, x + 27, y + 29, 23, "#d77fa8");
}

// ======================================
// RUGS
// ======================================

function drawRugs() {
    roundedRect(80, 225, 310, 52, 12, "#e9a9c7");
    stroke(88, 233, 294, 36, "#fff0f6", 3);
    label("♡", 235, 258, 23, "#fff0f6");

    roundedRect(570, 245, 270, 40, 10, "#c9a9df");
    stroke(580, 252, 250, 25, "#f9efff", 2);

    roundedRect(245, 440, 160, 105, 12, "#b99bce");
    stroke(255, 450, 140, 85, "#f7e9ff", 3);
    label("✿", 325, 500, 27, "#fff4fa");

    roundedRect(515, 455, 105, 100, 12, "#f2b3cb");
    stroke(525, 465, 85, 80, "#fff0f6", 2);
    label("♡", 567, 510, 25, "#fff0f6");
}

// ======================================
// PLANTS AND FLOWERS
// ======================================

function drawPlant(x, y) {
    rect(x + 8, y + 22, 25, 23, "#c78d9c");
    rect(x + 5, y + 20, 31, 6, "#e6b0ba");

    ctx.fillStyle = "#92b98d";

    ctx.beginPath();
    ctx.ellipse(x + 20, y + 12, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x + 8, y + 13, 9, 13, -0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x + 32, y + 13, 9, 13, 0.7, 0, Math.PI * 2);
    ctx.fill();
}

function drawFlowers(x, y) {
    const colors = ["#f5a8ca", "#e9b4e8", "#fff0a8"];

    for (let i = 0; i < colors.length; i++) {
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.arc(x + i * 12, y, 5, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawRoomLabels() {
    label("♡ LIVING ROOM ♡", 240, 88, 18);
    label("♡ BEDROOM ♡", 700, 88, 18);
    label("♡ LIBRARY ♡", 240, 355, 18);
    label("♡ GAME ROOM ♡", 700, 355, 18);
}

// ======================================
// FURNITURE DRAWING
// ======================================

function drawSofa(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x + 5, y + 7, item.w, item.h, 12, "#c48ba5");
    roundedRect(x, y, item.w, item.h, 12, "#dc8eb5");
    roundedRect(x + 10, y + 10, 140, 48, 9, "#f4bfd6");

    roundedRect(x + 18, y + 14, 55, 38, 8, "#ffe4ef");
    roundedRect(x + 86, y + 14, 55, 38, 8, "#ffe4ef");

    label("♡", x + 45, y + 39, 19, "#df92b4");
    label("♡", x + 113, y + 39, 19, "#df92b4");

    roundedRect(x - 3, y + 4, 18, 62, 7, "#d67fa8");
    roundedRect(x + 145, y + 4, 18, 62, 7, "#d67fa8");
}

function drawTable(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x + 5, y + 7, item.w, item.h, 9, "#b77f8d");
    roundedRect(x, y, item.w, item.h, 9, "#d9a1ad");
    stroke(x, y, item.w, item.h, "#b77f8d");

    ctx.fillStyle = "#fff6ed";
    ctx.beginPath();
    ctx.arc(x + 43, y + 25, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff6ed";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 55, y + 25, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    label("♡", x + 43, y + 29, 12, "#d78eaa");
}

function drawBed(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x + 6, y + 8, item.w, item.h, 12, "#b889ad");
    roundedRect(x, y, item.w, item.h, 12, "#d9a7d4");

    roundedRect(x + 10, y + 10, 155, 78, 10, "#fce6f3");
    roundedRect(x + 16, y + 15, 58, 32, 8, "#ffffff");
    roundedRect(x + 85, y + 15, 58, 32, 8, "#ffffff");

    label("♡", x + 88, y + 72, 24, "#d68ebd");
}

function drawShelf(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x, y, item.w, item.h, 5, "#9f77a7");

    const colors = [
        "#eaa0bd", "#e7d0a5", "#a9c7aa",
        "#b4a0dc", "#f2c1d5", "#e8b2a0"
    ];

    for (let row = 0; row < 3; row++) {
        rect(x + 7, y + 37 + row * 27, 106, 5, "#f6d9e7");

        for (let col = 0; col < 5; col++) {
            rect(
                x + 10 + col * 20,
                y + 8 + row * 27,
                13,
                27,
                colors[(row + col) % colors.length]
            );
        }
    }
}

function drawDesk(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x, y + 55, item.w, 28, 5, "#d79bbd");
    roundedRect(x + 35, y + 5, 95, 55, 5, "#ad85ad");

    rect(x + 42, y + 11, 81, 43, "#9ed5e5");
    rect(x + 48, y + 16, 69, 32, "#d9f3f6");

    label("♡", x + 82, y + 38, 19, "#d78bb0");

    rect(x + 70, y + 60, 25, 12, "#98749a");
    roundedRect(x + 52, y + 72, 60, 7, 3, "#f5d5e6");
}

function drawConsole(item) {
    const x = item.x;
    const y = item.y;

    roundedRect(x, y, item.w, item.h, 8, "#aa91d5");
    roundedRect(x + 10, y + 8, 70, 28, 6, "#e9dcff");

    label("♡", x + 45, y + 28, 17, "#9c79bd");
}

function drawFurniture() {
    furniture.forEach(item => {

        // Hide the original furniture when its
        // complete pose image is being displayed.
        if (activePose && activePose.type === item.type) {
            return;
        }

        if (item.type === "sofa") drawSofa(item);
        if (item.type === "table") drawTable(item);
        if (item.type === "bed") drawBed(item);
        if (item.type === "shelf") drawShelf(item);
        if (item.type === "desk") drawDesk(item);
        if (item.type === "console") drawConsole(item);
    });
}

// ======================================
// CHARACTER ANIMATION
// ======================================

function drawFallbackCharacter(x, y) {
    roundedRect(x - 14, y - 15, 28, 30, 7, "#e98db7");
    roundedRect(x - 12, y - 31, 24, 22, 8, "#f5d0b9");
    roundedRect(x - 14, y - 34, 28, 9, 5, "#754a68");

    rect(x - 7, y - 23, 3, 3, "#59404f");
    rect(x + 5, y - 23, 3, 3, "#59404f");
}

function drawCharacter() {

    // If she is using a special pose, draw that
    // complete image instead of the walking sprite.

    if (activePose) {
        const pose = poseImages[activePose.type];
        const position = posePositions[activePose.type];

        if (
            pose &&
            pose.complete &&
            pose.naturalWidth > 0
        ) {
            ctx.imageSmoothingEnabled = false;

            ctx.drawImage(
                pose,
                position.x,
                position.y,
                position.w,
                position.h
            );
        }

        return;
    }

    const x = character.x;
    const y = character.y;

    const frames = characterSprites[character.direction];

    const frameIndex = character.moving
        ? Math.floor(character.walkTime * 10) % 6
        : 0;

    const sprite = frames[frameIndex];

    const bounce = character.moving
        ? Math.abs(Math.sin(character.walkTime * 10)) * 2
        : Math.sin(character.idleTime * 3) * 1.5;

    const drawY = y - bounce;

    // Character shadow
    ctx.fillStyle = "rgba(100,60,80,0.18)";
    ctx.beginPath();
    ctx.ellipse(x, y - 3, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Walking sprite
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;

        ctx.drawImage(
            sprite,
            x - 32,
            drawY - 64,
            64,
            64
        );
    } else if (mascot.complete && mascot.naturalWidth > 0) {
        ctx.drawImage(
            mascot,
            x - 24,
            drawY - 48,
            48,
            48
        );
    } else {
        drawFallbackCharacter(x, drawY);
    }
}

// ======================================
// COLLISION
// ======================================

const walls = [
    { x: 460, y: 40, w: 12, h: 170 },
    { x: 460, y: 270, w: 12, h: 30 },

    { x: 460, y: 320, w: 12, h: 110 },
    { x: 460, y: 490, w: 12, h: 110 },

    { x: 40, y: 300, w: 170, h: 12 },
    { x: 270, y: 300, w: 190, h: 12 },

    { x: 480, y: 300, w: 160, h: 12 },
    { x: 700, y: 300, w: 220, h: 12 },

    // Locked attic door
    { x: 865, y: 320, w: 40, h: 65 }
];

function isBlocked(x, y) {
    const radius = 13;

    const furnitureBlocked = furniture.some(item => {
        return (
            x + radius > item.x &&
            x - radius < item.x + item.w &&
            y + radius > item.y &&
            y - radius < item.y + item.h
        );
    });

    const wallBlocked = walls.some(wall => {
        return (
            x + radius > wall.x &&
            x - radius < wall.x + wall.w &&
            y + radius > wall.y &&
            y - radius < wall.y + wall.h
        );
    });

    return furnitureBlocked || wallBlocked;
}

// ======================================
// INTERACTION
// ======================================

// Find the closest furniture using distance
// from the character to the furniture's edges.

function nearestFurniture() {
    let nearest = null;
    let nearestDistance = Infinity;

    furniture.forEach(item => {
        const closestX = Math.max(
            item.x,
            Math.min(character.x, item.x + item.w)
        );

        const closestY = Math.max(
            item.y,
            Math.min(character.y, item.y + item.h)
        );

        const distance = Math.hypot(
            character.x - closestX,
            character.y - closestY
        );

        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = item;
        }
    });

    return nearestDistance < 65 ? nearest : null;
}

// Display dialogue
function showMessage(name, message) {
    if (characterName) {
        characterName.textContent = name;
    }

    if (dialogue) {
        dialogue.textContent = message;
    }
}

// Start or stop a special pose
function interact() {

    // If already in a pose, get up.
    if (activePose) {
        activePose = null;
        character.moving = false;

        showMessage(
            "Little One",
            "Okay! What should I do next?"
        );

        return;
    }

    const item = nearestFurniture();

    if (!item) {
        showMessage(
            "Little One",
            "Hmm... There's nothing interesting here. Yet!"
        );

        return;
    }

    // Furniture with special poses
    const poseTypes = ["sofa", "bed", "shelf", "desk"];

    if (poseTypes.includes(item.type)) {

        const pose = poseImages[item.type];

        // Check whether the image has loaded.
        if (!pose.complete || pose.naturalWidth === 0) {
            showMessage(
                item.name,
                "Oops! I can't find my special pose image. Check the image filename!"
            );

            return;
        }

        activePose = {
            type: item.type
        };

        character.moving = false;

        if (item.type === "sofa") {
            showMessage(
                "Little One",
                "Ahhh... This sofa is so comfy! ♡"
            );
        }

        if (item.type === "bed") {
            showMessage(
                "Little One",
                "Just a little nap... zzz..."
            );
        }

        if (item.type === "shelf") {
            showMessage(
                "Little One",
                "I love getting lost in a good book! ♡"
            );
        }

        if (item.type === "desk") {
            showMessage(
                "Little One",
                "Time to check my computer!"
            );
        }

        return;
    }

    // Other furniture just displays a message.
    showMessage(item.name, item.message);
}

// Clicking furniture displays its description.
// Clicking empty floor does not teleport the character.

canvas.addEventListener("click", event => {
    if (activePose) return;

    const bounds = canvas.getBoundingClientRect();

    const mx =
        (event.clientX - bounds.left) *
        canvas.width / bounds.width;

    const my =
        (event.clientY - bounds.top) *
        canvas.height / bounds.height;

    const item = furniture.find(item =>
        mx >= item.x &&
        mx <= item.x + item.w &&
        my >= item.y &&
        my <= item.y + item.h
    );

    if (item) {
        showMessage(item.name, item.message);
    }
});

// ======================================
// CHARACTER MOVEMENT
// ======================================

function moveCharacter(deltaTime) {

    // Don't move while sitting, sleeping,
    // reading, or using the computer.

    if (activePose) {
        character.moving = false;
        return;
    }

    let dx = 0;
    let dy = 0;

    if (keys.w || keys.arrowup) dy--;
    if (keys.s || keys.arrowdown) dy++;
    if (keys.a || keys.arrowleft) dx--;
    if (keys.d || keys.arrowright) dx++;

    character.moving = dx !== 0 || dy !== 0;

    if (!character.moving) return;

    const length = Math.hypot(dx, dy);

    dx /= length;
    dy /= length;

    if (Math.abs(dx) > Math.abs(dy)) {
        character.direction = dx < 0 ? "left" : "right";
    } else {
        character.direction = dy < 0 ? "up" : "down";
    }

    character.walkTime += deltaTime;

    const distance = character.speed * deltaTime;

    const nextX = character.x + dx * distance;
    const nextY = character.y + dy * distance;

    // Check horizontal movement
    if (
        nextX > 55 &&
        nextX < 905 &&
        !isBlocked(nextX, character.y)
    ) {
        character.x = nextX;
    }

    // Check vertical movement
    if (
        nextY > 60 &&
        nextY < 575 &&
        !isBlocked(character.x, nextY)
    ) {
        character.y = nextY;
    }
}

// ======================================
// KEYBOARD CONTROLS
// ======================================

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if ([
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    // E interacts with furniture or gets up.
    if (!keys[key] && key === "e") {
        interact();
    }

    // Escape also gets her up.
    if (key === "escape" && activePose) {
        activePose = null;
        character.moving = false;

        showMessage(
            "Little One",
            "Back to exploring! ♡"
        );
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    character.moving = false;
});

// ======================================
// ATTIC BUTTON
// ======================================

if (atticButton) {
    atticButton.addEventListener("click", () => {
        if (characterName) {
            characterName.textContent = "Little One";
        }

        if (dialogue) {
            dialogue.textContent =
                "That door has been locked for ages... I wonder what's hiding up there?";
        }
    });
}

// ======================================
// DRAW THE HOUSE
// ======================================

function drawHouse() {
    drawFloor();
    drawWalls();
    drawRugs();
    drawRoomLabels();

    drawPlant(400, 100);
    drawPlant(870, 100);
    drawPlant(400, 550);
    drawPlant(870, 550);

    drawFlowers(420, 190);
    drawFlowers(850, 430);

    drawFurniture();
    drawCharacter();
}

// ======================================
// GAME LOOP
// ======================================

function gameLoop(timestamp) {
    const deltaTime = Math.min(
        (timestamp - lastTime) / 1000 || 0,
        0.05
    );

    lastTime = timestamp;

    moveCharacter(deltaTime);

    if (!character.moving) {
        character.idleTime += deltaTime;
    }

    drawHouse();

    requestAnimationFrame(gameLoop);
}

// ======================================
// START GAME
// ======================================

drawHouse();
requestAnimationFrame(gameLoop);
