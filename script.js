document.addEventListener("DOMContentLoaded", () => {
    const cells = document.querySelectorAll('.cell');
    const statusText = document.getElementById('status');
    const resetBtn = document.getElementById('resetBtn');
    const probXText = document.getElementById('probX');
    const probOText = document.getElementById('probO');
    const probDrawText = document.getElementById('probDraw');

    let board = ["", "", "", "", "", "", "", "", ""];
    let currentPlayer = "X"; // Tú eres X
    let gameActive = true;

    const winConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    // --- Lógica de Interacción ---
    function handleCellClick(e) {
        const index = parseInt(e.target.getAttribute('data-index'));

        if (board[index] !== "" || !gameActive || currentPlayer === "O") return;

        makeMove(index, "X");

        if (gameActive) {
            statusText.innerText = "Computadora pensando...";
            setTimeout(computerMove, 600); // Pequeña pausa para que parezca natural
        }
    }

    function makeMove(index, player) {
        board[index] = player;
        cells[index].innerText = player;
        cells[index].classList.add('taken');
        
        if (checkWin(board, player)) {
            statusText.innerText = player === "X" ? "¡Ganaste!" : "La CPU ganó";
            gameActive = false;
            updateUIProbabilities(player === "X" ? [100, 0, 0] : [0, 0, 100]);
            return;
        }

        if (!board.includes("")) {
            statusText.innerText = "¡Empate!";
            gameActive = false;
            updateUIProbabilities([0, 100, 0]);
            return;
        }

        currentPlayer = player === "X" ? "O" : "X";
        statusText.innerText = currentPlayer === "X" ? "Tu turno" : "Turno de CPU";
        calculateLiveStats();
    }

    // --- Inteligencia Artificial (Minimax) ---
    function computerMove() {
        if (!gameActive) return;

        let bestScore = -Infinity;
        let move;

        for (let i = 0; i < 9; i++) {
            if (board[i] === "") {
                board[i] = "O";
                let score = minimax(board, 0, false);
                board[i] = "";
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        makeMove(move, "O");
    }

    function minimax(tempBoard, depth, isMaximizing) {
        if (checkWin(tempBoard, "O")) return 10;
        if (checkWin(tempBoard, "X")) return -10;
        if (!tempBoard.includes("")) return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === "") {
                    tempBoard[i] = "O";
                    let score = minimax(tempBoard, depth + 1, false);
                    tempBoard[i] = "";
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === "") {
                    tempBoard[i] = "X";
                    let score = minimax(tempBoard, depth + 1, true);
                    tempBoard[i] = "";
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    // --- Cálculo de Probabilidades (Simulación) ---
    function calculateLiveStats() {
        let results = { X: 0, O: 0, Draw: 0, Total: 0 };

        function simulate(tempBoard, nextPlayer) {
            if (checkWin(tempBoard, "X")) { results.X++; results.Total++; return; }
            if (checkWin(tempBoard, "O")) { results.O++; results.Total++; return; }
            if (!tempBoard.includes("")) { results.Draw++; results.Total++; return; }

            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === "") {
                    tempBoard[i] = nextPlayer;
                    simulate(tempBoard, nextPlayer === "X" ? "O" : "X");
                    tempBoard[i] = ""; 
                }
            }
        }

        simulate([...board], currentPlayer);
        
        const pX = ((results.X / results.Total) * 100).toFixed(0);
        const pDraw = ((results.Draw / results.Total) * 100).toFixed(0);
        const pO = ((results.O / results.Total) * 100).toFixed(0);
        
        updateUIProbabilities([pX, pDraw, pO]);
    }

    function checkWin(b, p) {
        return winConditions.some(c => c.every(i => b[i] === p));
    }

    function updateUIProbabilities([x, d, o]) {
        probXText.innerText = x + "%";
        probDrawText.innerText = d + "%";
        probOText.innerText = o + "%";
    }

    function resetGame() {
        board = ["", "", "", "", "", "", "", "", ""];
        currentPlayer = "X";
        gameActive = true;
        statusText.innerText = "Tu turno (X)";
        cells.forEach(cell => {
            cell.innerText = "";
            cell.classList.remove('taken');
        });
        calculateLiveStats();
    }

    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetBtn.addEventListener('click', resetGame);

    calculateLiveStats(); // Cálculo inicial
});