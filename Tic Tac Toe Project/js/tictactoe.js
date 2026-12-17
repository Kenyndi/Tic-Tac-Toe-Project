//This variable keeps track of whose turn it is.
let activePlayer = 'X';
//Store each move as its square number followed by the player's mark.
let selectedSquares = [];
//Keep the live status message updated for sighted and screen-reader users.
let gameStatus = document.getElementById('game-status');
//Track whether the round has ended or the computer is taking its turn.
let gameOver = false;
let computerThinking = false;
//Store timer and animation IDs so restarting cancels all pending work.
let computerTimeoutId = null;
let resetTimeoutId = null;
let animationFrameId = null;

//Add keyboard support so every playable square can be used without a mouse.
document.querySelectorAll('td').forEach(square => {
    square.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            placeXOrO(square.id);
        }
    });
});

//Let the player restart at any time, including while the computer is thinking.
document.getElementById('restart-game').addEventListener('click', resetGame);

//Play a sound effect from the supplied local media file.
function audio(audioURL) {
    const sound = new Audio(audioURL);
    sound.play().catch(error => console.error(`Unable to play ${audioURL}:`, error));
}

//Block board input while the computer is choosing a move or a result is shown.
function disableClick() {
    document.querySelectorAll('td').forEach(square => {
        square.style.pointerEvents = 'none';
    });
}

//Restore pointer input after the computer has made its move or the game resets.
function enableClick() {
    document.querySelectorAll('td').forEach(square => {
        square.style.pointerEvents = 'auto';
    });
}

//Place the current player's mark and start the computer's turn when needed.
function placeXOrO(squareNumber, isComputerMove = false) {
    if (gameOver || (computerThinking && !isComputerMove)) { return false; }

    //Ignore invalid or already occupied squares without changing the turn.
    const square = document.getElementById(squareNumber);
    if (!square || selectedSquares.some(move => move.startsWith(squareNumber))) {
        return false;
    }

    //Use the matching image as the square's mark.
    const markImage = activePlayer === 'X'
        ? 'images/images.png'
        : 'images/images (1).png';
    square.style.backgroundImage = `url("${markImage}")`;
    square.setAttribute('aria-label', `${activePlayer} in square ${Number(squareNumber) + 1}`);
    selectedSquares.push(squareNumber + activePlayer);

    //Check for a win or tie before passing the turn to the next player.
    checkWinConditions();
    audio('./media/place.mp3');
    if (gameOver) { return true; }

    //Switch turns. X is the human player and O is the computer opponent.
    activePlayer = activePlayer === 'X' ? 'O' : 'X';
    if (activePlayer === 'O') {
        gameStatus.textContent = 'Computer is thinking...';
        computerThinking = true;
        disableClick();
        computerTimeoutId = setTimeout(() => {
            computerTimeoutId = null;
            computersTurn();
        }, 800);
    } else {
        gameStatus.textContent = 'Your turn: X';
    }

    return true;
}

//Choose one unoccupied square at random for the computer's move.
function computersTurn() {
    if (gameOver) { return; }

    //Build a list of free squares so a full board cannot cause an endless loop.
    const availableSquares = Array.from({ length: 9 }, (_, index) => String(index))
        .filter(squareNumber =>
            !selectedSquares.some(move => move.startsWith(squareNumber))
        );
    if (availableSquares.length === 0) { return; }

    //Play the computer's selected move and return control to the human player.
    const pickASquare = availableSquares[
        Math.floor(Math.random() * availableSquares.length)
    ];
    placeXOrO(pickASquare, true);
    if (!gameOver) {
        computerThinking = false;
        enableClick();
    }
}

//This function parses the selectedSquares array to search for win conditions.
//drawLine() is called to draw a line on the screen when a condition is met.
function checkWinConditions() {
    // X 0, 1, 2 condition.
    if (arrayIncludes('0X', '1X', '2X')) { drawLine(50, 100, 558, 100); }
    // X 3, 4, 5 condition.
    else if (arrayIncludes('3X', '4X', '5X')) { drawLine(50, 304, 558, 304); }
    // X 6, 7, 8 condition.
    else if (arrayIncludes('6X', '7X', '8X')) { drawLine(50, 508, 558, 508); }
    // X 0, 3, 6 condition.
    else if (arrayIncludes('0X', '3X', '6X')) { drawLine(100, 50, 100, 558); }
    // X 1, 4, 7 condition.
    else if (arrayIncludes('1X', '4X', '7X')) { drawLine(304, 50, 304, 558); }
    // X 2, 5, 8 condition.
    else if (arrayIncludes('2X', '5X', '8X')) { drawLine(508, 50, 508, 558); }
    // X 6, 4, 2 condition.
    else if (arrayIncludes('6X', '4X', '2X')) { drawLine(100, 508, 510, 90); }
    // X 0, 4, 8 condition.
    else if (arrayIncludes('0X', '4X', '8X')) { drawLine(100, 100, 520, 520); }
    // O 0, 1, 2 condition.
    else if (arrayIncludes('0O', '1O', '2O')) { drawLine(50, 100, 558, 100); }
    // O 3, 4, 5 condition.
    else if (arrayIncludes('3O', '4O', '5O')) { drawLine(50, 304, 558, 304); }
    // O 6, 7, 8 condition.
    else if (arrayIncludes('6O', '7O', '8O')) { drawLine(50, 508, 558, 508); }
    // O 0, 3, 6 condition.
    else if (arrayIncludes('0O', '3O', '6O')) { drawLine(100, 50, 100, 558); }
    // O 1, 4, 7 condition.
    else if (arrayIncludes('1O', '4O', '7O')) { drawLine(304, 50, 304, 558); }
    // O 2, 5, 8 condition.
    else if (arrayIncludes('2O', '5O', '8O')) { drawLine(508, 50, 508, 558); }
    // O 6, 4, 2 condition.
    else if (arrayIncludes('6O', '4O', '2O')) { drawLine(100, 508, 510, 90); }
    // O 0, 4, 8 condition.
    else if (arrayIncludes('0O', '4O', '8O')) { drawLine(100, 100, 520, 520); }
    //If none of the above conditions are met and 9 squares are selected, the code executes.
    else if (selectedSquares.length === 9) {
        gameOver = true;
        computerThinking = false;
        gameStatus.textContent = "It's a tie! Starting a new game...";
        //Play the tie sound and reset after giving the player time to see the result.
        audio('./media/tie.mp3');
        resetTimeoutId = setTimeout(resetGame, 2500);
    }

    //This function checks if an array includes 3 strings. It is used to check
    //each win condition.
    function arrayIncludes(squareA, squareB, squareC) {
        //These 3 variables will be used to check for 3 in a row.
        const a = selectedSquares.includes(squareA);
        const b = selectedSquares.includes(squareB);
        const c = selectedSquares.includes(squareC);
        //If all 3 strings are included, return true so the drawLine condition executes.
        if (a === true && b === true && c === true) { return true; }
    }
}

//This function utilizes HTML canvas to draw win lines.
function drawLine(coordX1, coordY1, coordX2, coordY2) {
    gameOver = true;
    computerThinking = false;
    gameStatus.textContent = `${activePlayer} wins! Starting a new game...`;
    //This line accesses our HTML canvas element.
    const canvas = document.getElementById('win-lines');
    //This line gives us access to methods and properties to use on canvas.
    const c = canvas.getContext('2d');
    //This line indicates where the start of a line's x axis is.
    let x1 = coordX1,
        //This line indicates where the start of a line's y axis is.
        y1 = coordY1,
        //This line indicates where the end of a line's x axis is.
        x2 = coordX2,
        //This line indicates where the end of a line's y axis is.
        y2 = coordY2,
        //This variable stores temporary x axis data we update in our animation loop.
        x = x1,
        //This variable stores temporary y axis data we update in our animation loop.
        y = y1;

    //This function interacts with the canvas.
    function animateLineDrawing() {
        //Schedule the next frame so the winning line animates smoothly.
        animationFrameId = requestAnimationFrame(animateLineDrawing);
        //This method clears content from the last loop iteration.
        c.clearRect(0, 0, 608, 608);
        //This method starts a new path.
        c.beginPath();
        //This method moves us to a starting point in our line.
        c.moveTo(x1, y1);
        //This method indicates the end point in our line.
        c.lineTo(x, y);
        //This method sets the width of our line.
        c.lineWidth = 10;
        //This method sets the color of our line.
        c.strokeStyle = 'rgba(70, 255, 33, .8)';
        //This method draws everything we laid out above.
        c.stroke();
        //This condition checks if we've reached the endpoints.
        if (x1 <= x2 && y1 <= y2) {
            //This condition adds 10 to the previous end x endpoint.
            if (x < x2) { x += 10; }
            //This condition adds 10 to the previous end y endpoint.
            if (y < y2) { y += 10; }
            //This condition is similar to the one above.
            //This is necessary for the 6, 4, 2 win conditions.
            if (x >= x2 && y >= y2) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        }
        //This condition is similar to the one above.
        //This is necessary for the 6, 4, 2 win condition.
        if (x1 <= x2 && y1 >= y2) {
            if (x < x2) { x += 10; }
            if (y > y2) { y -= 10; }
            if (x >= x2 && y <= y2) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        }
    }

    //This function clears our canvas after our win line is drawn.
    function clear() {
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        c.clearRect(0, 0, 608, 608);
    }

    //This line disallows clicking while the win sound is playing.
    disableClick();
    //This line plays the win sound.
    audio('./media/winGame.mp3');
    //This line calls our main animation loop.
    animateLineDrawing();
    //Keep the result visible briefly, then clear the board for another game.
    resetTimeoutId = setTimeout(function () {
        clear();
        resetGame();
    }, 2500);
}

//Clear the board and all pending game actions so a new round starts cleanly.
function resetGame() {
    if (computerTimeoutId !== null) {
        clearTimeout(computerTimeoutId);
        computerTimeoutId = null;
    }
    if (resetTimeoutId !== null) {
        clearTimeout(resetTimeoutId);
        resetTimeoutId = null;
    }
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }

    //Remove each mark and restore its accessible square label.
    //This for loop iterates through each HTML square element.
    for (let i = 0; i < 9; i++) {
        //This variable gets the HTML element i.
        let square = document.getElementById(String(i));
        //This removes our element's backgroundImage.
        square.style.backgroundImage = '';
        square.setAttribute('aria-label', `Square ${i + 1}`);
    }

    //Reset the turn, board state, status, and winning-line canvas.
    selectedSquares = [];
    activePlayer = 'X';
    gameOver = false;
    computerThinking = false;
    gameStatus.textContent = 'Your turn: X';
    document.getElementById('win-lines').getContext('2d').clearRect(0, 0, 608, 608);
    enableClick();
}
