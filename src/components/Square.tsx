import React from 'react';
import type { Piece } from '../logic/gameLogic';

interface SquareProps {
  piece: Piece;
  isHighlighted: boolean;
  isSelected: boolean;
  isValidMove: boolean;
  isLight: boolean;
  onClick: () => void;
}

const Square: React.FC<SquareProps> = ({
  piece,
  isHighlighted,
  isSelected,
  isValidMove,
  isLight,
  onClick,
}) => {
  return (
    <div
      className={`square ${isLight ? 'light' : 'dark'} ${isSelected ? 'selected' : ''} ${
        isHighlighted ? 'highlighted' : ''
      }`}
      onClick={onClick}
    >
      {isValidMove && <div className="move-hint" />}
      {piece && (
        <div className={`piece ${piece}`}>
          <div className="piece-inner" />
        </div>
      )}
    </div>
  );
};

export default Square;
