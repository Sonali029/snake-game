import react from "react";
//in square instead of value an image will be shown at a random index
const Square = ({src, className}) => {
    return (
    <div className = {`square ${className}`}>
        <div className = 'box'>
            {src ? <img src = {src} className = 'image' /> : ''}
        </div>
    </div>
    ) 
}

export default Square;