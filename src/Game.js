// grid of 12 * 20 
import react, {useEffect, useState, useRef} from "react";
import Board from './board';

const Game = () => {
    const [squares, setSquares] = useState(
        Array.from({length:12}, () => Array.from({length : 20}, () => ({src : null})))
    )
    const fruitImage = 'https://th.bing.com/th/id/OIP._0zySmJubAPpAQYqWYDewwHaFx?rs=1&pid=ImgDetMain';
    
    const initialSnake = [
        {row : 5, col : 5},
        {row : 5, col : 4},
        {row : 5, col : 3}
    ]

    const[direction, setDirection] = useState(null);
    const[snake, setSnake] = useState(initialSnake);
    const[fruitPosition, setFruitPosition] = useState(null);
    const[gameOver,setGameOver] = useState(false);
    const[score, setScore] = useState(0);
    const [showTrophy, setShowTrophy] = useState(false);
    const [bestScore, setBestScore] = useState(0);
    const[gameStarted, setGameStarted] = useState(false);

    const isBoardInitialized = useRef(false);

    const getRandomIndex = () => {
        const rows = squares.length;
        const cols = squares[0].length;
        const randomRowIndex = Math.floor(Math.random() * rows);
        const randomColIndex = Math.floor(Math.random() * cols);
        return {randomRowIndex, randomColIndex};
    }

    const placeFruitRandomly = (board) => {
        let {randomRowIndex, randomColIndex} = getRandomIndex();
        const newBoard = [...board];
        newBoard[randomRowIndex] = [...newBoard[randomRowIndex]];
        newBoard[randomRowIndex][randomColIndex] = {...newBoard[randomRowIndex][randomColIndex], src : fruitImage};
        return {newBoard, fruitPosition : {row : randomRowIndex, col : randomColIndex}}
    }
    
    const initialiseBoard = () => {
        if (isBoardInitialized.current) {
            return;
        }
        isBoardInitialized.current = true;
        console.log("initialising board again after the replay")
        setSquares ((previousSquares) => {
            const {newBoard, fruitPosition} = placeFruitRandomly(previousSquares);
            setFruitPosition((prevFruitPosition) => {
                if (!prevFruitPosition) return fruitPosition;  
                return prevFruitPosition;
            });
            return newBoard;
        })
    }
   
    useEffect(() => {
        initialiseBoard();
    },[]);

    useEffect(() => {
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        }
    }, [snake]);

    const handleKeyDown = (event) => {
        if (!gameStarted) {
            if (event.key === 'ArrowLeft') {
                return; 
            }
            setGameStarted(true);
        }

        if (event.key == 'ArrowUp' && direction != 'down') {
            setDirection('up');
        } else if (event.key == 'ArrowDown' && direction != 'up') {
            setDirection('down');
        } else if (event.key == 'ArrowLeft' && direction != 'right') { 
            setDirection('left');
        } else if (event.key == 'ArrowRight' && direction != 'left') {
            setDirection('right');
        }
    }
    
    const moveSnake = (direction) => {
        setSnake((previousSnake) => {
            let head = {...previousSnake[0]};

            if (direction === 'up') head.row -= 1;
            if (direction === 'down') head.row += 1;
            if (direction === 'left') head.col -= 1;
            if (direction === 'right') head.col += 1;

            if (head.row < 0 || head.row >= squares.length || head.col < 0 || head.col >= squares[0].length) {
                console.log("row is ", head.row, "col s", head.col, "snake hits the boundary")
                GameOver();
                return previousSnake;
            }
    
            for (let i = 1; i < previousSnake.length; i++) {
                let position = previousSnake[i];
                if (position.row == head.row && position.col == head.col) {
                    console.log("snake touches its own body")
                    GameOver();
                    return previousSnake;
                }
            }

            const newSnake = [head, ...previousSnake]; 

            if (head.row === fruitPosition?.row && head.col === fruitPosition?.col) {
                console.log("check fruit pos", fruitPosition)
                setScore(score + 1);
                console.log("Fruit eaten! Snake is growing.");

                setSquares((previousSquares) => {
                console.log("Board updated only once")
                const newBoard = previousSquares.map((row) => [...row]);
                console.log("newboard",newBoard)

                if (fruitPosition) {
                    console.log("check how many fruits present")
                    newBoard[fruitPosition.row][fruitPosition.col] = {
                        ...newBoard[fruitPosition.row][fruitPosition.col],
                        src: null, 
                    };
                } 
                let randomRowIndex, randomColIndex ;
                do {
                    ({ randomRowIndex, randomColIndex } = getRandomIndex());
                } while (snake.some(segment => segment.row === randomRowIndex && segment.col === randomColIndex));
                newBoard[randomRowIndex][randomColIndex] = {
                    ...newBoard[randomRowIndex][randomColIndex],
                    src: fruitImage, 
                };

                setFruitPosition({row: randomRowIndex, col: randomColIndex });

                return newBoard;
            });
                return newSnake;
            } else {
                newSnake.pop();
                return newSnake;
            }
        });
    };


    const GameOver = () => {
        console.log("game is over")
        setGameOver(true);
        setBestScore((prevScore) => {
            return score > prevScore ? score : prevScore;
        })
        if (score > 0) {
            setShowTrophy(true)
        }
    }

    const restartGame = () => {
        setSquares(Array.from({length:12}, () => Array.from({length : 20}, () => ({src : null}))));
        setSnake(initialSnake);
        setScore(0);
        setGameOver(false);
        setFruitPosition(null);
        setDirection(null);
        setGameStarted(false);

        isBoardInitialized.current = false;
    }

    useEffect(() => {
        if (!isBoardInitialized.current && !gameOver) {
            initialiseBoard();
        }
    }, [gameOver]);


    useEffect(() => {
        if (!gameStarted || gameOver) {
            return; 
        }
            const intervalId = setInterval(() => {
                moveSnake(direction);
            }, 200);
            return () => clearInterval(intervalId);
    }, [gameStarted, direction, gameOver]);

    return (
        <>
        <div className={`game-background ${gameOver ? "blurred" : ""}`}>
            <div className = "game-container">
                <div className="brown-box">
                    <div className="score-board">
                        <img className = "fruit-image" src = {fruitImage} />
                        <div className = 'score'>{score}</div>
                    </div>
                    {showTrophy && <div className = "score-board">
                        <img className="fruit-image" src = "https://th.bing.com/th/id/OIP.2NkmdMG4mAZgAr8mlxnO2gHaKK?rs=1&pid=ImgDetMain" />
                        <div className = 'score'>{bestScore}</div>
                    </div>}
                </div>
                <div className = "game-border">
                    <Board squares = {squares} snake = {snake} gameOver = {gameOver} />
                </div>
            </div>
        </div>

        {gameOver && (
            <div className = "game-over-overlay">
            <div className="overlay-content">
                <div className="end-board">
                    <img className = "fruit-image" src = {fruitImage} />
                    <div className = 'score'>{score}</div>
                </div>
                <div className = "end-board">
                    <img className="fruit-image" src = "https://th.bing.com/th/id/OIP.2NkmdMG4mAZgAr8mlxnO2gHaKK?rs=1&pid=ImgDetMain" />
                    <div className = 'score'>{bestScore}</div>
                </div>
            </div>
            <Board squares = {squares.slice(0, 3)}  snake = {snake} gameOver = {gameOver} />
            <div className = "restart-game" onClick = {restartGame} >
                <img className = "restart-image" src = "https://snake-game.io/game/snake/images/refresh_white_24dp.png" />
                <button className = "restart-button" > Replay </button>
            </div>
            </div>
        )}
    </>
    ) 
}

export default Game;

