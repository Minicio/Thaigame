import type {
  BoardState,
  Player,
  Position,
  MovementRule,
  Difficulty,
} from './gameLogic';
import {
  getValidMoves,
  applyMove,
  BOARD_SIZE,
} from './gameLogic';

const evaluateBoard = (board: BoardState, aiPlayer: Player, difficulty: Difficulty): number => {
  let score = 0;
  const opponent = aiPlayer === 'white' ? 'black' : 'white';

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const piece = board[r][c];
      if (piece === aiPlayer) {
        score += 100; // Piece value
        
        // Position bonus
        if (difficulty !== 'easy') {
          // Centrality bonus
          score += (3 - Math.abs(3.5 - r)) * 5;
          score += (3 - Math.abs(3.5 - c)) * 5;
          
          // Corner safety
          if ((r === 0 || r === 7) && (c === 0 || c === 7)) {
            score += 20;
          }
        }
      } else if (piece === opponent) {
        score -= 100;
        
        if (difficulty !== 'easy') {
          score -= (3 - Math.abs(3.5 - r)) * 5;
          score -= (3 - Math.abs(3.5 - c)) * 5;
          
          if ((r === 0 || r === 7) && (c === 0 || c === 7)) {
            score -= 20;
          }
        }
      }
    }
  }

  return score;
};

export const getBestMove = (
  board: BoardState,
  aiPlayer: Player,
  movementRule: MovementRule,
  difficulty: Difficulty
): { from: Position; to: Position } | null => {
  let depth = 2;
  switch (difficulty) {
    case 'easy': depth = 1; break;
    case 'medium': depth = 2; break;
    case 'hard': depth = 3; break;
    case 'extreme': depth = 5; break; // Unbeatable depth
  }

  const result = minimax(board, depth, true, aiPlayer, -Infinity, Infinity, movementRule, difficulty);
  return result.move;
};

const minimax = (
  board: BoardState,
  depth: number,
  isMaximizing: boolean,
  aiPlayer: Player,
  alpha: number,
  beta: number,
  movementRule: MovementRule,
  difficulty: Difficulty
): { score: number; move: { from: Position; to: Position } | null } => {
  const opponent = aiPlayer === 'white' ? 'black' : 'white';
  const currentPlayer = isMaximizing ? aiPlayer : opponent;

  if (depth === 0) {
    return { score: evaluateBoard(board, aiPlayer, difficulty), move: null };
  }

  let bestMove: { from: Position; to: Position } | null = null;
  const moves = getAllValidMoves(board, currentPlayer, movementRule);

  if (moves.length === 0) {
    return { score: isMaximizing ? -10000 : 10000, move: null };
  }

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      const { newBoard } = applyMove(board, move.from, move.to);
      const evalResult = minimax(newBoard, depth - 1, false, aiPlayer, alpha, beta, movementRule, difficulty);
      if (evalResult.score > maxEval) {
        maxEval = evalResult.score;
        bestMove = move;
      }
      alpha = Math.max(alpha, evalResult.score);
      if (beta <= alpha) break;
    }
    return { score: maxEval, move: bestMove };
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      const { newBoard } = applyMove(board, move.from, move.to);
      const evalResult = minimax(newBoard, depth - 1, true, aiPlayer, alpha, beta, movementRule, difficulty);
      if (evalResult.score < minEval) {
        minEval = evalResult.score;
        bestMove = move;
      }
      beta = Math.min(beta, evalResult.score);
      if (beta <= alpha) break;
    }
    return { score: minEval, move: bestMove };
  }
};

const getAllValidMoves = (
  board: BoardState,
  player: Player,
  movementRule: MovementRule
): { from: Position; to: Position }[] => {
  const allMoves: { from: Position; to: Position }[] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === player) {
        const moves = getValidMoves(board, { r, c }, player, movementRule);
        for (const to of moves) {
          allMoves.push({ from: { r, c }, to });
        }
      }
    }
  }
  return allMoves.sort(() => Math.random() - 0.5);
};
