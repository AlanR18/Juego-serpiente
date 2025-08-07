const playBoard = document.querySelector(".play-board");
const scoreElement = document.querySelector(".score");
const highScoreElement = document.querySelector(".high-score");

// Elementos de control móvil
const upBtn = document.getElementById("upBtn");
const downBtn = document.getElementById("downBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

let GameOver = false;
let foodX, foodY;
let snakeX = 5, snakeY = 5;
let snakeBody = [];
let velocityX = 0, velocityY = 0; 
let setIntervalId; 
let score = 0;
let isPaused = false;

// Comida Obtenida 
let highScore = localStorage.getItem("high-score") || 0;
highScoreElement.innerHTML = `High Score: ${highScore}`;

// Detectar si es dispositivo móvil
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;

// Ajustar velocidad según el dispositivo
const gameSpeed = isMobile ? 150 : 125; // Más lento en móvil para mejor control

//Posicion de la comida 
const changeFoodPosition = () => {
    foodX = Math.floor(Math.random() * 30) + 1;
    foodY = Math.floor(Math.random() * 30) + 1;
}

//Termina El juego y Recargar la pagina cuando termine  
const handleGameOver = () => {
    clearInterval(setIntervalId);   
    
    // Mensaje más amigable para móvil
    setTimeout(() => {
        if(confirm(`Game Over! Score: ${score}\n¿Quieres jugar otra vez?`)) {
            location.reload();
        } else {
            location.reload(); // Recarga de todas formas
        }
    }, 100);
}

// Función para cambiar dirección (unificada para teclado y táctil)
const setDirection = (newVelocityX, newVelocityY) => {
    // Evitar movimientos opuestos
    if ((newVelocityX === 1 && velocityX === -1) || 
        (newVelocityX === -1 && velocityX === 1) ||
        (newVelocityY === 1 && velocityY === -1) || 
        (newVelocityY === -1 && velocityY === 1)) {
        return;
    }
    
    velocityX = newVelocityX;
    velocityY = newVelocityY;
}

// Fase de las direcciones (teclado)
const changeDirection = (e) => {
    if (e.key === "ArrowUp" && velocityY !== 1){
        setDirection(0, -1);
    } else if (e.key === "ArrowDown" && velocityY !== -1){
        setDirection(0, 1);
    } else if (e.key === "ArrowLeft" && velocityX !== 1){
        setDirection(-1, 0);
    } else if (e.key === "ArrowRight" && velocityX !== -1){
        setDirection(1, 0);
    } else if (e.key === " " || e.key === "Escape") {
        // Pausa con espacio o escape
        togglePause();
    }
}

// Función de pausa
const togglePause = () => {
    if (GameOver) return;
    
    isPaused = !isPaused;
    
    if (isPaused) {
        clearInterval(setIntervalId);
        // Mostrar indicador de pausa
        playBoard.style.opacity = "0.5";
    } else {
        setIntervalId = setInterval(initGame, gameSpeed);
        playBoard.style.opacity = "1";
    }
}

//Inicia El juego 
const initGame = () => {
    if(GameOver) return handleGameOver();
    if(isPaused) return;
    
    let htmlMarkup = `<div class="food" style="grid-area: ${foodY} / ${foodX}" ></div>`;

    if (snakeX === foodX && snakeY === foodY){
        changeFoodPosition();
        snakeBody.push([foodX, foodY]);
        score++; 

        highScore = score > highScore ? score : highScore;
        localStorage.setItem("high-score", highScore);
        scoreElement.innerHTML = `Score: ${score}`;
        highScoreElement.innerHTML = `High Score: ${highScore}`;

        // Vibración en móvil cuando come
        if ('vibrate' in navigator && isMobile) {
            navigator.vibrate(50);
        }
    }

    for(let i = snakeBody.length - 1; i > 0; i--) {
        snakeBody[i] = snakeBody[i - 1];
    }

    snakeBody[0] = [snakeX, snakeY];

    snakeX += velocityX;
    snakeY += velocityY;
    
    // Verificar colisiones con paredes
    if(snakeX <= 0 || snakeX > 30 || snakeY <= 0 || snakeY > 30 ){
        GameOver = true; 
    }

    // Verificar colisiones con el cuerpo
    for (let i = 0; i < snakeBody.length; i++) {
        htmlMarkup += `<div class="head" style="grid-area: ${snakeBody[i][1]} / ${snakeBody[i][0]}" ></div>`;
        if(i !== 0 && snakeBody[0][1] === snakeBody[i][1] && snakeBody[0][0] === snakeBody[i][0]){
            GameOver = true;
        }
    }

    playBoard.innerHTML = htmlMarkup;
}

// Event listeners para controles táctiles
if (upBtn) {
    upBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        setDirection(0, -1);
    });
    upBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setDirection(0, -1);
    });
}

if (downBtn) {
    downBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        setDirection(0, 1);
    });
    downBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setDirection(0, 1);
    });
}

if (leftBtn) {
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        setDirection(-1, 0);
    });
    leftBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setDirection(-1, 0);
    });
}

if (rightBtn) {
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        setDirection(1, 0);
    });
    rightBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setDirection(1, 0);
    });
}

// Gestos de deslizamiento para móvil
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

const minSwipeDistance = 30;

playBoard.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
}, { passive: true });

playBoard.addEventListener('touchend', (e) => {
    if (!e.changedTouches[0]) return;
    
    touchEndX = e.changedTouches[0].clientX;
    touchEndY = e.changedTouches[0].clientY;
    
    handleSwipe();
}, { passive: true });

const handleSwipe = () => {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
        return; // Movimiento muy pequeño, ignorar
    }
    
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Movimiento horizontal
        if (deltaX > 0) {
            setDirection(1, 0); // Derecha
        } else {
            setDirection(-1, 0); // Izquierda
        }
    } else {
        // Movimiento vertical
        if (deltaY > 0) {
            setDirection(0, 1); // Abajo
        } else {
            setDirection(0, -1); // Arriba
        }
    }
}

// Manejar cambios de orientación
window.addEventListener('orientationchange', () => {
    setTimeout(() => {
        // Reajustar canvas de partículas
        const canvas = document.getElementById('particleCanvas');
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    }, 100);
});

// Manejar visibilidad de la página (pausa automática cuando se minimiza)
document.addEventListener('visibilitychange', () => {
    if (document.hidden && !GameOver && !isPaused) {
        togglePause();
    }
});

// Prevenir zoom en iOS
document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
});

// Prevenir scroll bounce en iOS
document.addEventListener('touchmove', (e) => {
    if (e.target === playBoard || playBoard.contains(e.target)) {
        e.preventDefault();
    }
}, { passive: false });

// Inicialización del juego
changeFoodPosition();
initGame();  
setIntervalId = setInterval(initGame, gameSpeed);
document.addEventListener("keydown", changeDirection);

// Inicio automático del juego en móvil después de un toque
if (isMobile && velocityX === 0 && velocityY === 0) {
    const startGameOnTouch = () => {
        if (velocityX === 0 && velocityY === 0) {
            setDirection(1, 0); // Empezar moviéndose a la derecha
        }
        document.removeEventListener('touchstart', startGameOnTouch);
    };
    document.addEventListener('touchstart', startGameOnTouch, { once: true });
}