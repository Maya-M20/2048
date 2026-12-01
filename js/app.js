const gameBoard = document.querySelector("#game-board");
const shiftLeftButton = document.querySelector("#shift-left");
const shiftRightButton = document.querySelector("#shift-right");
const shiftUpButton = document.querySelector("#shift-up");
const shiftDownButton = document.querySelector("#shift-down");
const scoreElement = document.querySelector("#score");
const undoButton = document.querySelector("#undo");
const endGameButton = document.querySelector('#end-game');
const playerNameInput = document.querySelector("#player-name");
const saveResultButton = document.querySelector("#save-result");
const newGameButton = document.querySelector("#new-game");
const leaderboardList = document.querySelector("#leaderboard-list");
const gameOverModal = document.querySelector("#game-over");
const gameOverMessage = document.querySelector("#game-over-message");
const saveRecordForm = document.querySelector("#save-record-form");
const newGameModalButton = document.querySelector("#new-game-modal");
const leaderboardModal = document.querySelector("#leaderboard");
const closeLeaderboardButton = document.querySelector("#close-leaderboard");
const showLeaderBoardButton = document.querySelector("#show-leaderboard");

let score = 0;
let board = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
];
let copyBoard;
let copyScore;

let leaderboard = [];

function saveGame() {
    let gameState = {
        board: board,
        score: score
    };

    localStorage.setItem("gameState", JSON.stringify(gameState));
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));
}

function loadGame() {
    let savedGame = localStorage.getItem("gameState");
    let savedLeaderboard = localStorage.getItem("leaderboard");

    if (savedLeaderboard !== null) {
        leaderboard = JSON.parse(savedLeaderboard);
    } else {
        leaderboard = [];
    }

    if (savedGame !== null) {
        let gameState = JSON.parse(savedGame);

        board = gameState.board;
        score = gameState.score;

        renderBoard();
    } else {
        board = [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0]
        ];

        score = 0;

        let initialTile = Math.floor(Math.random() * 3) + 1;

        for (let i = 0; i < initialTile; i++) {
            addRandomTile();
        }
        saveGame();
    }
    renderBoard();
}

function createBoard() {

    for (let row = 0; row < 4; row++) {

        for (let col = 0; col < 4; col++) {
            const cell = document.createElement("div");

            cell.classList.add("cell");

            gameBoard.appendChild(cell);
        }
    }
}

function renderBoard() {

    let cells = gameBoard.children;
    let index = 0;

    for (let row = 0; row < 4; row++) {

        for (let col = 0; col < 4; col++) {

            let value = board[row][col];

            cells[index].className = "cell";

            if (value === 0) {
                cells[index].textContent = "";
            } 
            else {
                cells[index].textContent = value;
                cells[index].classList.add(`value-${value}`);
            }

            index++;
        }
    }
    scoreElement.textContent = score;
}

function getEmptyCells() {
    let emptyCells = [];
    for (let row = 0; row < 4; row++){
        for (let col = 0; col < 4; col++){
            if (board[row][col] == 0){
                emptyCells.push({row: row, col: col});
            }
        }
    }
    return emptyCells;
}

function hasEmptyCells() {
    return getEmptyCells().length > 0;
}

function hasPossibleMoves() {
    if (hasEmptyCells()) {
        return true;
    }

    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 4; col++) {

            if (col < 3 && board[row][col] === board[row][col + 1]) {
                return true;
            }

            if (row < 3 && board[row][col] === board[row + 1][col]) {
                return true;
            }
        }
    }

    return false;
}

function addRandomTile(){
    let emptyCells = getEmptyCells();

    if (emptyCells.length === 0) {
        return;
    }

    let randomIndex = Math.floor(Math.random() * emptyCells.length);
    let randomCell = emptyCells[randomIndex];
    let cellValue;

    if (Math.random() < 0.7){
        cellValue = 2;
    }
    else {
        cellValue = 4;
    }

    board[randomCell.row][randomCell.col] = cellValue;

    renderBoard();
}

function shiftLeft(row){
    let newRow = row.filter(item => item != 0);

    for (let i = 0; i < newRow.length - 1; i++) {
        if (newRow[i] === newRow[i + 1]) {
            newRow[i] *= 2;
            score += newRow[i];
            newRow.splice(i + 1, 1);
            if (i > 0){
                i--;
            };
            i--;
        }
    }

     while (newRow.length < 4) {
        newRow.push(0);
    }

    return newRow;
}

function shiftRight(row){
    return shiftLeft(row.reverse()).reverse();
}

function shiftUp(col){
    return shiftLeft(col);
}

function shiftDown(col){
    return shiftRight(col);
}

function addToLeaderBoard(playerName, playerScore) {
    let newRecord = {
        name: playerName,
        score: playerScore,
        date: new Date().toLocaleDateString()
    };

    leaderboard.push(newRecord);
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 10);

    saveGame();
    renderLeaderboard();
}

function endGame() {
    gameOverModal.style.display = "flex";

    gameOverMessage.textContent = "Game over";
    saveRecordForm.style.display = "flex";
}

function checkGameOver() {
    if (!hasPossibleMoves()) {
        endGame();
    }
}

function newGame() {
    score = 0;

    board = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];

    copyBoard = null;
    copyScore = null;

    let initialTile = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < initialTile; i++) {
        addRandomTile();
    }
    document.querySelector("#game-over").style.display = "none";
    playerNameInput.value = "";

    renderBoard();
    saveGame();
}

function renderLeaderboard() {
    leaderboardList.innerHTML = "";
    for (let i = 0; i < leaderboard.length; i++) {
        let record = leaderboard[i];

        let listItem = document.createElement("li");

        listItem.textContent =`${record.name} — ${record.score} points — ${record.date}`;

        leaderboardList.appendChild(listItem);
    }
}


createBoard();

shiftLeftButton.addEventListener('click', () => {
    let previousBoard = board.map(row => [...row]);
    let previousScore = score;
    for (let row = 0; row < 4; row++){
        board[row] = shiftLeft(board[row]);
    }

    if (JSON.stringify(previousBoard) !== JSON.stringify(board)){
        copyBoard = previousBoard;
        copyScore = previousScore;
        addRandomTile();
        checkGameOver();
    }
    
    saveGame();
})

shiftRightButton.addEventListener('click', () => {
    let previousBoard = board.map(row => [...row]);
    let previousScore = score;
    for (let row = 0; row < 4; row++){
        board[row] = shiftRight(board[row]);
    }

    if (JSON.stringify(previousBoard) !== JSON.stringify(board)){
        copyBoard = previousBoard;
        copyScore = previousScore;
        addRandomTile();
        checkGameOver();
    }
    
    saveGame();
})

shiftUpButton.addEventListener('click', () => {
    let previousBoard = board.map(row => [...row]);
    let previousScore = score;
    let cols = board[0]?.length ?? 0;
    board = Array.from({ length: cols }, (_, colIndex) =>
        board.map((row) => row[colIndex])
    );

    for (let row = 0; row < 4; row++){
        board[row] = shiftLeft(board[row]);
    }

    cols = board[0]?.length ?? 0;
    board = Array.from({ length: cols }, (_, colIndex) =>
        board.map((row) => row[colIndex])
    );

    if (JSON.stringify(previousBoard) !== JSON.stringify(board)){
        copyBoard = previousBoard;
        copyScore = previousScore;
        addRandomTile();
        checkGameOver();
    }
    
    saveGame();
})

shiftDownButton.addEventListener('click', () => {
    let previousBoard = board.map(row => [...row]);
    let previousScore = score;
    let cols = board[0]?.length ?? 0;
    board = Array.from({ length: cols }, (_, colIndex) =>
        board.map((row) => row[colIndex])
    );

    for (let row = 0; row < 4; row++){
        board[row] = shiftRight(board[row]);
    }

    cols = board[0]?.length ?? 0;
    board = Array.from({ length: cols }, (_, colIndex) =>
        board.map((row) => row[colIndex])
    );

    if (JSON.stringify(previousBoard) !== JSON.stringify(board)){
        copyBoard = previousBoard;
        copyScore = previousScore;
        addRandomTile();
        checkGameOver();
    }
    
    saveGame();
})

undoButton.addEventListener('click', () => {
    if (copyBoard === undefined || copyBoard === null) {
        return;
    }

    board = copyBoard.map(row => [...row]);
    score = copyScore;

    renderBoard();
    saveGame();

    copyBoard = null;
    copyScore = null;
})

saveResultButton.addEventListener("click", () => {
    let playerName = playerNameInput.value.trim();

    addToLeaderBoard(playerName, score);

    saveRecordForm.style.display = "none";
    gameOverMessage.textContent = "Your record is saved";
});

endGameButton.addEventListener('click', () => {
    endGame();
})

newGameButton.addEventListener('click', () => {
    newGame();
})

newGameModalButton.addEventListener('click', () => {
    newGame();
});

showLeaderBoardButton.addEventListener('click', () => {
    leaderboardModal.style.display = "flex";
    renderLeaderboard();
})

closeLeaderboardButton.addEventListener('click', () => {
    leaderboardModal.style.display = "none";
})

document.addEventListener("keydown", (event) => {
    if (event.key.startsWith("Arrow")) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft") {
        shiftLeftButton.click();
    }

    if (event.key === "ArrowRight") {
        shiftRightButton.click();
    }

    if (event.key === "ArrowUp") {
        shiftUpButton.click();
    }

    if (event.key === "ArrowDown") {
        shiftDownButton.click();
    }
});

loadGame();
