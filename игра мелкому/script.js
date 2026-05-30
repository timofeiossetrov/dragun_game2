(function(){
    // ----- НАСТРОЙКИ -----
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreSpan = document.getElementById('scoreValue');
    const resetBtn = document.getElementById('resetButton');

    // Размеры
    const W = 800, H = 450;
    canvas.width = W;
    canvas.height = H;

    // 3 полосы движения (Y-координаты центров дракона)
    const LANES = [110, 225, 340];
    
    // Игровые параметры
    let currentLane = 1;
    let score = 0;
    let gameRunning = true;
    let animationId = null;
    
    // Массив препятствий
    let obstacles = [];
    
    // Настройки генерации
    let frameCounter = 0;
    let spawnGapFrames = 55;
    let baseSpeed = 3.8;
    let speed = baseSpeed;
    
    // Визуальные константы
    const DRAGON_SIZE = 42;
    const DRAGON_COLLIDE_RADIUS = 18;
    
    // ---------- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ----------
    function updateScoreUI() {
        scoreSpan.innerText = Math.floor(score);
    }
    
    function resetGame() {
        gameRunning = true;
        score = 0;
        currentLane = 1;
        obstacles = [];
        frameCounter = 0;
        speed = baseSpeed;
        updateScoreUI();
        spawnGapFrames = 50;
    }
    
    function spawnObstacle() {
        if (!gameRunning) return;
        const lane = Math.floor(Math.random() * 3);
        const types = ['stone', 'log', 'thorn'];
        const type = types[Math.floor(Math.random() * types.length)];
        let width = 32, height = 32;
        if (type === 'log') {
            width = 42;
            height = 28;
        } else if (type === 'thorn') {
            width = 30;
            height = 34;
        }
        obstacles.push({
            x: W,
            laneIndex: lane,
            width: width,
            height: height,
            type: type,
        });
    }
    
    function checkCollision() {
        if (!gameRunning) return false;
        
        const dragonX = 70;
        const dragonY = LANES[currentLane];
        const dragonR = DRAGON_COLLIDE_RADIUS;
        
        for (let i = 0; i < obstacles.length; i++) {
            const obs = obstacles[i];
            const obsYCenter = LANES[obs.laneIndex];
            const obsLeft = obs.x;
            const obsRight = obs.x + obs.width;
            const obsTop = obsYCenter - obs.height/2;
            const obsBottom = obsYCenter + obs.height/2;
            
            const closestX = Math.max(obsLeft, Math.min(dragonX, obsRight));
            const closestY = Math.max(obsTop, Math.min(dragonY, obsBottom));
            const dx = closestX - dragonX;
            const dy = closestY - dragonY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < dragonR) {
                gameRunning = false;
                return true;
            }
        }
        return false;
    }
    
    function updateGame() {
        if (!gameRunning) return;
        
        // Движение препятствий
        for (let i = 0; i < obstacles.length; i++) {
            obstacles[i].x -= speed;
        }
        obstacles = obstacles.filter(obs => obs.x + obs.width > 0);
        
        // Начисление очков
        for (let i = 0; i < obstacles.length; i++) {
            const obs = obstacles[i];
            if (!obs.rewardGiven && obs.x + obs.width < 70) {
                obs.rewardGiven = true;
                score += 15;
                updateScoreUI();
            }
        }
        
        score += 0.15;
        updateScoreUI();
        
        // Спавн
        frameCounter++;
        let dynamicGap = Math.max(35, spawnGapFrames - Math.floor(score / 650));
        if (frameCounter >= dynamicGap) {
            frameCounter = 0;
            spawnObstacle();
        }
        
        // Сложность
        let newSpeed = baseSpeed + Math.floor(score / 550);
        if (newSpeed > 8) newSpeed = 8;
        speed = newSpeed;
        
        checkCollision();
    }
    
    // ---------- ОТРИСОВКА ----------
    function drawBackground() {
        const gradSky = ctx.createLinearGradient(0, 0, 0, H);
        gradSky.addColorStop(0, "#c1e2fc");
        gradSky.addColorStop(0.65, "#f3d572");
        ctx.fillStyle = gradSky;
        ctx.fillRect(0, 0, W, H);
        
        ctx.fillStyle = "rgba(255,255,240,0.85)";
        drawCloud(150, 50, 55);
        drawCloud(550, 90, 70);
        drawCloud(720, 30, 45);
        drawCloud(60, 380, 65);
        drawCloud(400, 410, 80);
        
        ctx.fillStyle = "#78a55a";
        ctx.beginPath();
        ctx.moveTo(0, 330);
        ctx.bezierCurveTo(150, 290, 300, 340, 450, 305);
        ctx.lineTo(450, 450);
        ctx.lineTo(0, 450);
        ctx.fill();
        ctx.fillStyle = "#5f8b3e";
        ctx.beginPath();
        ctx.moveTo(350, 340);
        ctx.bezierCurveTo(500, 300, 650, 360, 800, 310);
        ctx.lineTo(800, 450);
        ctx.lineTo(350, 450);
        ctx.fill();
        
        ctx.beginPath();
        ctx.strokeStyle = "#ffec99";
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 20]);
        for(let i=0; i<LANES.length; i++) {
            let y = LANES[i];
            ctx.beginPath();
            ctx.moveTo(0, y-18);
            ctx.lineTo(W, y-18);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, y+18);
            ctx.lineTo(W, y+18);
            ctx.stroke();
        }
        ctx.setLineDash([]);
    }
    
    function drawCloud(x, y, size) {
        ctx.beginPath();
        ctx.ellipse(x, y, size*0.7, size*0.5, 0, 0, Math.PI*2);
        ctx.ellipse(x+size*0.5, y-size*0.1, size*0.6, size*0.5, 0, 0, Math.PI*2);
        ctx.ellipse(x-size*0.5, y-size*0.05, size*0.55, size*0.45, 0, 0, Math.PI*2);
        ctx.fill();
    }
    
    function drawDragon(x, y) {
        ctx.save();
        ctx.shadowBlur = 4;
        ctx.shadowColor = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(x, y, 20, 18, 0, 0, Math.PI*2);
        ctx.fillStyle = "#e35112";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x-8, y-4, 10, 9, 0, 0, Math.PI*2);
        ctx.fillStyle = "#f07c2e";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x-2, y+5, 12, 10, 0, 0, Math.PI*2);
        ctx.fillStyle = "#f7bc45";
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x+11, y-5, 14, 13, 0, 0, Math.PI*2);
        ctx.fillStyle = "#e35112";
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(x+17, y-9, 3.5, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "#0f2f1f";
        ctx.beginPath();
        ctx.arc(x+18, y-10, 1.8, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(x+8, y-9, 2.8, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "#0f2f1f";
        ctx.beginPath();
        ctx.arc(x+9, y-10, 1.5, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = "#b0460c";
        ctx.beginPath();
        ctx.moveTo(x+23, y-16);
        ctx.lineTo(x+29, y-24);
        ctx.lineTo(x+19, y-20);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x+14, y-17);
        ctx.lineTo(x+18, y-26);
        ctx.lineTo(x+10, y-21);
        ctx.fill();
        ctx.fillStyle = "#c96f2e";
        ctx.beginPath();
        ctx.moveTo(x-6, y-10);
        ctx.quadraticCurveTo(x-20, y-30, x-28, y-8);
        ctx.quadraticCurveTo(x-16, y-10, x-6, y-10);
        ctx.fill();
        ctx.fillStyle = "#e38a48";
        ctx.beginPath();
        ctx.moveTo(x-2, y-8);
        ctx.quadraticCurveTo(x-12, y-34, x-26, y-12);
        ctx.quadraticCurveTo(x-13, y-12, x-2, y-8);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x-18, y+2);
        ctx.quadraticCurveTo(x-34, y+8, x-38, y+0);
        ctx.quadraticCurveTo(x-30, y-2, x-18, y+2);
        ctx.fillStyle = "#df631c";
        ctx.fill();
        ctx.fillStyle = "#ffb347";
        for(let i=-1; i<=1; i++){
            ctx.beginPath();
            ctx.arc(x+ (i*6) , y+2, 2, 0, Math.PI*2);
            ctx.fill();
        }
        ctx.restore();
        
        if(Math.floor(Date.now() / 200) % 3 === 0){
            ctx.fillStyle = "#ff7b2c";
            ctx.beginPath();
            ctx.moveTo(x+24, y-4);
            ctx.lineTo(x+32, y-6);
            ctx.lineTo(x+28, y-2);
            ctx.fill();
        }
    }
    
    function drawObstacle(obs) {
        const laneY = LANES[obs.laneIndex];
        const x = obs.x;
        const yTop = laneY - obs.height/2;
        ctx.shadowBlur = 3;
        ctx.shadowColor = "rgba(0,0,0,0.4)";
        if (obs.type === 'stone') {
            ctx.fillStyle = "#6b4e3a";
            ctx.beginPath();
            ctx.ellipse(x+obs.width/2, laneY, obs.width/2, obs.height/2, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = "#4d3727";
            ctx.beginPath();
            ctx.ellipse(x+obs.width*0.4, laneY-4, 5, 6, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.fillStyle = "#9b7653";
            ctx.beginPath();
            ctx.ellipse(x+obs.width*0.7, laneY+2, 4, 5, 0, 0, Math.PI*2);
            ctx.fill();
        } 
        else if (obs.type === 'log') {
            ctx.fillStyle = "#8b5a2b";
            ctx.fillRect(x, yTop, obs.width, obs.height);
            ctx.fillStyle = "#ba874a";
            for(let i=0;i<3;i++) ctx.fillRect(x+5+i*10, yTop+5, 3, obs.height-10);
            ctx.fillStyle = "#5a3a1a";
            ctx.beginPath();
            ctx.ellipse(x+obs.width-4, laneY, 5, 12, 0, 0, Math.PI*2);
            ctx.fill();
        }
        else {
            ctx.fillStyle = "#5c3e1f";
            ctx.beginPath();
            ctx.moveTo(x+5, yTop+obs.height/2);
            ctx.lineTo(x+obs.width-8, yTop+obs.height*0.3);
            ctx.lineTo(x+obs.width-4, yTop+obs.height-6);
            ctx.lineTo(x+12, yTop+obs.height-4);
            ctx.fill();
            ctx.fillStyle = "#3b2a18";
            for(let i=0;i<4;i++){
                ctx.beginPath();
                ctx.moveTo(x+10+i*7, yTop-3);
                ctx.lineTo(x+6+i*7, yTop-12);
                ctx.lineTo(x+14+i*7, yTop-7);
                ctx.fill();
            }
        }
        ctx.shadowBlur = 0;
    }
    
    function drawLanesUI(){
        ctx.globalAlpha = 0.13;
        for(let i=0;i<LANES.length;i++){
            ctx.fillStyle = i === currentLane ? "#ffd966" : "#aad4cf";
            ctx.fillRect(0, LANES[i]-22, W, 44);
        }
        ctx.globalAlpha = 1;
    }
    
    function drawGameOverlay() {
        if (!gameRunning) {
            ctx.font = "bold 36monospace";
            ctx.fillStyle = "#ff3a2f";
            ctx.fillText("💀  GAME OVER  💀", W/2-150, H/2-50);
            ctx.font = "20px monospace";
            ctx.fillStyle = "#f7e5c2";
            ctx.fillText("Нажми «ЗАНОВО», чтобы продолжить", W/2-175, H/2+30);
            ctx.font = "bold 18px monospace";
            ctx.fillStyle = "#ffb347";
            ctx.fillText("Дракон разбился...", W/2-90, H/2+80);
        }
    }
    
    function drawScoreAndSpeed() {
        ctx.font = "bold 20px 'Segoe UI', monospace";
        ctx.fillStyle = "#1e2a1a";
        ctx.fillText("🐉  СЧЁТ: "+Math.floor(score), 20, 45);
        ctx.fillStyle = "#d4c27a";
        ctx.fillText("⚡ "+speed.toFixed(1), W-80, 45);
    }
    
    function render() {
        drawBackground();
        drawLanesUI();
        for (let obs of obstacles) drawObstacle(obs);
        drawDragon(70, LANES[currentLane]);
        drawScoreAndSpeed();
        drawGameOverlay();
    }
    
    // --- УПРАВЛЕНИЕ ---
    function moveLaneUp() { if (gameRunning && currentLane > 0) currentLane--; }
    function moveLaneDown() { if (gameRunning && currentLane < LANES.length-1) currentLane++; }
    
    function handleKey(e) {
        const key = e.key;
        if (key === 'ArrowUp' || key === 'w' || key === 'W') {
            e.preventDefault();
            moveLaneUp();
        }
        else if (key === 'ArrowDown' || key === 's' || key === 'S') {
            e.preventDefault();
            moveLaneDown();
        }
        if (key === 'r' || key === 'R') {
            e.preventDefault();
            resetGame();
        }
    }
    
    function handleTouchCanvas(e) {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const scaleY = canvas.height / rect.height;
        let touchY = 0;
        if (e.touches) {
            touchY = (e.touches[0].clientY - rect.top) * scaleY;
        } else {
            touchY = (e.clientY - rect.top) * scaleY;
        }
        if (!gameRunning) return;
        let bestIdx = 0;
        let minDist = Math.abs(touchY - LANES[0]);
        for(let i=1;i<LANES.length;i++){
            let d = Math.abs(touchY - LANES[i]);
            if(d<minDist){ minDist=d; bestIdx=i; }
        }
        if(bestIdx !== currentLane){
            if(bestIdx > currentLane) moveLaneDown();
            else moveLaneUp();
        }
    }
    
    // --- ЦИКЛ ИГРЫ ---
    function gameLoop() {
        updateGame();
        render();
        animationId = requestAnimationFrame(gameLoop);
    }
    
    // --- ПОДПИСКИ И СТАРТ ---
    window.addEventListener('keydown', handleKey);
    canvas.addEventListener('touchstart', handleTouchCanvas);
    canvas.addEventListener('mousedown', handleTouchCanvas);
    resetBtn.addEventListener('click', () => resetGame());
    
    gameLoop();
})();