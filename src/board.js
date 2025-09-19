import react from "react";
import Square from './square';

const Board = ({squares, snake, gameOver}) => {
    const renderSquare = (row, col) => {
        const isSnake = snake.some(segment => segment.row === row && segment.col === col);
        let tileClassName = (row + col) % 2 == 0 ? 'light-yellow' : 'light-green';
        if (isSnake) {
            tileClassName += ' snake';
        }
        return (
        <Square className = {tileClassName} key = {`${row}-${col}`} src = {squares[row][col].src}  />
        )
    }

    return (
        <div className = {`grid-container ${gameOver ? "game-over" : "playing"}`}>
            {squares.map((row, rowIndex) => (
                <div className = 'grid-row' key = {rowIndex}>
                    {row.map((cell, colIndex) => renderSquare(rowIndex, colIndex))}
                </div>
            ))}
        </div>
    )
}

export default Board;
