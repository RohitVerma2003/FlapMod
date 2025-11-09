let MINBAR = 50, MAXBAR = 100, BARWIDTH = 40, BAR_GAP = 120, RADIUS = 18;
let PIPE_DRAW_WIDTH = 80;
let mario = new Audio("./mario.mp3");
mario.loop = true;

document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("gameCanvas");
    const ctx = canvas.getContext("2d");

    function computeGameScale() {
        const baseWidth = 800;  // your original design width
        const scale = canvas.clientWidth / baseWidth;

        BARWIDTH = 40 * scale;
        PIPE_DRAW_WIDTH = 80 * scale;
        RADIUS = 18 * scale;
        BAR_GAP = 120 * scale;
    }


    /* ---------------- Fix Canvas Blur ---------------- */
    function fixCanvasBlur() {
        const ratio = window.devicePixelRatio || 1;
        const cssWidth = canvas.clientWidth;
        const cssHeight = canvas.clientHeight;
        canvas.width = cssWidth * ratio;
        canvas.height = cssHeight * ratio;
        ctx.scale(ratio, ratio);
    }

    computeGameScale()
    fixCanvasBlur();

    /* ---------------- GAME STATE ---------------- */
    let gameState = "start"; // "start", "play", "end"
    let score = 0;

    /* ---------------- Bird ---------------- */
    class Bird {
        constructor() {
            this.image = new Image();
            this.image.src = "./image.png"
            this.sound = new Audio('./modiji.mp3')
            this.reset();
        }

        reset() {
            this.x = canvas.clientWidth / 4;
            this.y = canvas.clientHeight / 2;
            this.velocity = 0;
            this.gravity = 0.2;
        }

        update() {
            this.velocity += this.gravity;
            this.y += this.velocity;
        }

        jump(force) {
            this.velocity = -force;
        }

        draw() {
            const size = RADIUS * 3; // adjust scaling (3x radius)
            ctx.drawImage(this.image, this.x - size / 2, this.y - size / 2, size, size);
        }
    }

    const bird = new Bird();

    /* ---------------- Bars ---------------- */
    class Bar {
        constructor(x) {
            this.gap = Math.floor(Math.random() * 80) + 110;
            this.length = Math.floor(Math.random() * (MAXBAR - MINBAR + 1)) + MINBAR;
            this.x = x;

            this.image = new Image();
            this.image.src = "./RG.png"; // your pipe image
        }

        update() {
            this.x -= 1.5;
        }

        draw() {
            let topHeight = canvas.clientHeight - this.length - this.gap;
            let offset = (PIPE_DRAW_WIDTH - BARWIDTH) / 2; // center the image over collision area

            // TOP PIPE (flipped)
            ctx.save();
            ctx.translate(this.x + BARWIDTH / 2, topHeight / 2);
            ctx.rotate(Math.PI);
            ctx.drawImage(this.image, -PIPE_DRAW_WIDTH / 2, -topHeight / 2, PIPE_DRAW_WIDTH, topHeight);
            ctx.restore();

            // BOTTOM PIPE (normal)
            ctx.drawImage(
                this.image,
                this.x - offset,
                topHeight + this.gap,
                PIPE_DRAW_WIDTH,
                this.length
            );
        }

    }


    let bars = [];
    /* ---------------- Input ---------------- */
    function manualJump() {
        if (gameState === "start") startGame();
        else if (gameState === "play") bird.jump(4);
        else if (gameState === "end") restartGame();
    }

    document.addEventListener("mousedown", manualJump);
    document.addEventListener("keydown", (e) => { if (e.code === "Space") manualJump(); });

    /* ---------------- Game Control ---------------- */
    function startGame() {
        mario.currentTime = 0;
        mario.play();
        gameState = "play";
        score = 0;
        bars = [];
        bird.reset();
    }

    function restartGame() {
        gameState = "start";
    }

    /* ---------------- Collision Detection ---------------- */
    function checkCollision() {
        // Hit top or bottom
        if (bird.y - RADIUS < 0 || bird.y + RADIUS > canvas.clientHeight) {
            bird.sound.play();
            mario.pause();
            gameState = "end";
            return;
        }

        // Hit pipes
        for (let bar of bars) {
            let topHeight = canvas.clientHeight - bar.length - bar.gap;
            if (
                bird.x + RADIUS > bar.x &&
                bird.x - RADIUS < bar.x + BARWIDTH
            ) {
                if (bird.y - RADIUS < topHeight || bird.y + RADIUS > topHeight + bar.gap) {
                    mario.pause();
                    bird.sound.play();
                    gameState = "end";
                }
            }
        }
    }

    /* ---------------- Game Loop ---------------- */
    function play() {
        ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

        if (gameState === "start") {
            drawStartScreen();
        }

        if (gameState === "play") {
            bird.update();
            bird.draw();

            // Bars
            for (let bar of bars) {
                bar.update();
                bar.draw();
            }

            // Remove passed
            if (bars.length && bars[0].x <= -BARWIDTH) {
                bars.shift();
                score++; // score when passing pipe
            }

            // Spawn new
            if (bars.length === 0 || bars[bars.length - 1].x < canvas.clientWidth - (BARWIDTH + BAR_GAP)) {
                bars.push(new Bar(canvas.clientWidth));
            }

            checkCollision();
            drawScore();
        }

        if (gameState === "end") {
            drawEndScreen();
        }

        requestAnimationFrame(play);
    }

    function drawStartScreen() {
        ctx.fillStyle = "#444";
        ctx.font = "28px sans-serif";
        ctx.fillText("Click or Press Space to Start", 100, canvas.clientHeight / 2);
    }

    function drawEndScreen() {
        ctx.fillStyle = "#900";
        ctx.font = "30px sans-serif";
        ctx.fillText("GAME OVER", 130, canvas.clientHeight / 2 - 20);

        ctx.fillStyle = "#333";
        ctx.font = "24px sans-serif";
        ctx.fillText("Score: " + score, 160, canvas.clientHeight / 2 + 10);

        ctx.fillText("Click or Press Space to Restart", 50, canvas.clientHeight / 2 + 50);
    }

    function drawScore() {
        ctx.fillStyle = "#000";
        ctx.font = "24px sans-serif";
        ctx.fillText(score, canvas.clientWidth / 2, 40);
    }

    play();
});
