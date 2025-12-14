const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('statusText');
const restartBtn = document.getElementById('restartBtn');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');
const scoreDrawEl = document.getElementById('scoreDraw');
const oPlayerNameEl = document.getElementById('oPlayerName');
const modeBtns = document.querySelectorAll('.mode-btn');

const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
    [0, 4, 8], [2, 4, 6]             
];

let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isRunning = false;
let gameMode = "pve";
let scores = { X: 0, O: 0, Draw: 0 };

initializeGame();

function initializeGame() {
    cells.forEach(cell => cell.addEventListener('click', cellClicked));
    restartBtn.addEventListener('click', restartGame);
    
    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            setGameMode(btn.dataset.mode);
        });
    });

    statusText.textContent = `Хід гравця ${currentPlayer}`;
    isRunning = true;
}

function setGameMode(mode) {
    gameMode = mode;
    oPlayerNameEl.textContent = mode === 'pve' ? 'Бот' : 'Гравець O';
    resetScores();
    restartGame();
}

function cellClicked() {
    const cellIndex = this.getAttribute("data-index");

    if (options[cellIndex] != "" || !isRunning) {
        return;
    }

    updateCell(this, cellIndex);
    checkWinner();
}

function updateCell(cell, index) {
    options[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
}

function changePlayer() {
    currentPlayer = (currentPlayer == "X") ? "O" : "X";
    statusText.textContent = `Хід гравця ${currentPlayer}`;

    if (gameMode === 'pve' && currentPlayer === 'O' && isRunning) {
        setTimeout(botMove, 500);
    }
}

function checkWinner() {
    let roundWon = false;

    for (let i = 0; i < winConditions.length; i++) {
        const condition = winConditions[i];
        const cellA = options[condition[0]];
        const cellB = options[condition[1]];
        const cellC = options[condition[2]];

        if (cellA == "" || cellB == "" || cellC == "") {
            continue;
        }
        if (cellA == cellB && cellB == cellC) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = `Перемога гравця ${currentPlayer}! 🎉`;
        updateScore(currentPlayer);
        isRunning = false;
    } else if (!options.includes("")) {
        statusText.textContent = `Нічия! 🤝`;
        updateScore('Draw');
        isRunning = false;
    } else {
        changePlayer();
    }
}

function updateScore(winner) {
    scores[winner]++;
    if (winner === 'X') scoreXEl.textContent = scores.X;
    else if (winner === 'O') scoreOEl.textContent = scores.O;
    else scoreDrawEl.textContent = scores.Draw;
}

function restartGame() {
    currentPlayer = "X";
    options = ["", "", "", "", "", "", "", "", ""];
    statusText.textContent = `Хід гравця ${currentPlayer}`;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('x', 'o');
    });
    isRunning = true;
}

function resetScores() {
    scores = { X: 0, O: 0, Draw: 0 };
    scoreXEl.textContent = 0;
    scoreOEl.textContent = 0;
    scoreDrawEl.textContent = 0;
}

function botMove() {
    if (!isRunning) return;

    let moveIndex;

    moveIndex = findBestMove("O"); 
    
    if (moveIndex === null) {
        moveIndex = findBestMove("X");
    }

    if (moveIndex === null && options[4] === "") {
        moveIndex = 4;
    }

    if (moveIndex === null) {
        let available = [];
        options.forEach((cell, index) => {
            if (cell === "") available.push(index);
        });
        const randomIndex = Math.floor(Math.random() * available.length);
        moveIndex = available[randomIndex];
    }

    const cell = document.querySelector(`.cell[data-index="${moveIndex}"]`);
    updateCell(cell, moveIndex);
    checkWinner();
}

function findBestMove(playerSymbol) {
    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        const valA = options[a];
        const valB = options[b];
        const valC = options[c];

        if (valA === playerSymbol && valB === playerSymbol && valC === "") return c;
        if (valA === playerSymbol && valC === playerSymbol && valB === "") return b;
        if (valB === playerSymbol && valC === playerSymbol && valA === "") return a;
    }
    return null;
}