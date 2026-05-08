import React from 'react';
import Square from './Square';
import type { BoardState, Position } from '../logic/gameLogic';

interface BoardProps {
  board: BoardState;
  selectedPos: Position | null;
  validMoves: Position[];
  lastMove: { from: Position; to: Position } | null;
  onSquareClick: (r: number, c: number) => void;
}

const Board: React.FC<BoardProps> = ({
  board,
  selectedPos,
  validMoves,
  lastMove,
  onSquareClick,
}) => {
  const isSelected = (r: number, c: number) =>
    selectedPos?.r === r && selectedPos?.c === c;

  const isValidMove = (r: number, c: number) =>
    validMoves.some((m) => m.r === r && m.c === c);
  
  const isLastMoveOrigin = (r: number, c: number) =>
    lastMove?.from.r === r && lastMove?.from.c === c;

  const isLastMoveTarget = (r: number, c: number) =>
    lastMove?.to.r === r && lastMove?.to.c === c;

  return (
    <div className="board-container">
      {board.map((row, r) => (
        <div key={r} className="board-row">
          {row.map((piece, c) => (
            <Square
              key={`${r}-${c}`}
              piece={piece}
              isLight={(r + c) % 2 === 0}
              isSelected={isSelected(r, c)}
              isValidMove={isValidMove(r, c)}
              isHighlighted={isLastMoveOrigin(r, c) || isLastMoveTarget(r, c)}
              onClick={() => onSquareClick(r, c)}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default Board;
