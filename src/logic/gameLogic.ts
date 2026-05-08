export type Player = 'white' | 'black';
export type Piece = Player | null;
export type BoardState = Piece[][];
export type MovementRule = 'step' | 'slide';
export type PieceCount = 8 | 16;

export type Difficulty = 'easy' | 'medium' | 'hard' | 'extreme';

export interface GameSettings {
  movementRule: MovementRule;
  isAiEnabled: boolean;
  playerSide: Player;
  initialPieceCount: PieceCount;
  difficulty: Difficulty;
}

export const BOARD_SIZE = 8;

export const createInitialBoard = (pieceCount: PieceCount = 16): BoardState => {
  const board: BoardState = Array(BOARD_SIZE)
    .fill(null)
    .map(() => Array(BOARD_SIZE).fill(null));

  const rows = pieceCount === 16 ? 2 : 1;

  // Player White (Top)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      board[r][c] = 'white';
    }
  }

  // Player Black (Bottom)
  for (let r = BOARD_SIZE - rows; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      board[r][c] = 'black';
    }
  }

  return board;
};

export interface Position {
  r: number;
  c: number;
}

export const getValidMoves = (
  board: BoardState,
  pos: Position,
  currentPlayer: Player,
  movementRule: MovementRule = 'step'
): Position[] => {
  const piece = board[pos.r][pos.c];
  if (piece !== currentPlayer) return [];

  const moves: Position[] = [];
  const directions = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
  ];

  for (const d of directions) {
    let next: Position = { r: pos.r + d.r, c: pos.c + d.c };
    
    while (
      next.r >= 0 &&
      next.r < BOARD_SIZE &&
      next.c >= 0 &&
      next.c < BOARD_SIZE
    ) {
      if (board[next.r][next.c] === null) {
        moves.push({ ...next });
        
        if (movementRule === 'step') break;
        
        next.r += d.r;
        next.c += d.c;
      } else {
        break;
      }
    }
  }

  return moves;
};

export const applyMove = (
  board: BoardState,
  from: Position,
  to: Position
): { newBoard: BoardState; capturedCount: number } => {
  const newBoard = board.map((row) => [...row]);
  const player = newBoard[from.r][from.c];
  if (!player) return { newBoard, capturedCount: 0 };
  
  const opponent = player === 'white' ? 'black' : 'white';

  newBoard[to.r][to.c] = player;
  newBoard[from.r][from.c] = null;

  let capturedCount = 0;
  const capturedPositions: Position[] = [];

  // 1. Multiple Pinning Logic (Mass Capture) - No gaps allowed
  const directions = [
    { r: -1, c: 0 },
    { r: 1, c: 0 },
    { r: 0, c: -1 },
    { r: 0, c: 1 },
  ];

  for (const d of directions) {
    const sequence: Position[] = [];
    let current: Position = { r: to.r + d.r, c: to.c + d.c };

    while (
      current.r >= 0 &&
      current.r < BOARD_SIZE &&
      current.c >= 0 &&
      current.c < BOARD_SIZE
    ) {
      const pieceAtCurrent = newBoard[current.r][current.c];
      if (pieceAtCurrent === opponent) {
        sequence.push({ ...current });
      } else if (pieceAtCurrent === player) {
        // Found a sandwich! (No gaps because we break on null)
        if (sequence.length > 0) {
          sequence.forEach((p) => capturedPositions.push(p));
        }
        break;
      } else {
        // Empty space - No capture possible in this direction
        break;
      }
      current.r += d.r;
      current.c += d.c;
    }
  }

  // 2. Inverse Capture Logic (Khao Kan) - Extended to support blocks of friendly pieces
  const axisPairs = [
    [ { r: -1, c: 0 }, { r: 1, c: 0 } ], // Vertical
    [ { r: 0, c: -1 }, { r: 0, c: 1 } ], // Horizontal
  ];

  for (const pair of axisPairs) {
    const boundaryEnemies: Position[] = [];
    let isKhaoKanPossible = true;

    for (const d of pair) {
      let current: Position = { r: to.r + d.r, c: to.c + d.c };
      let foundBoundary = false;

      while (
        current.r >= 0 && current.r < BOARD_SIZE &&
        current.c >= 0 && current.c < BOARD_SIZE
      ) {
        const pieceAtCurrent = newBoard[current.r][current.c];
        
        if (pieceAtCurrent === player) {
          // Still in the friendly block, continue
          current.r += d.r;
          current.c += d.c;
        } else if (pieceAtCurrent === opponent) {
          // Found the boundary enemy!
          boundaryEnemies.push({ ...current });
          foundBoundary = true;
          break;
        } else {
          // Found empty space - Khao Kan impossible in this direction
          break;
        }
      }
      
      if (!foundBoundary) {
        isKhaoKanPossible = false;
        break;
      }
    }

    if (isKhaoKanPossible && boundaryEnemies.length === 2) {
      boundaryEnemies.forEach((p) => capturedPositions.push(p));
    }
  }

  // 3. Corner Capture Logic
  const corners = [
    { pos: { r: 0, c: 0 }, adj: [{ r: 0, c: 1 }, { r: 1, c: 0 }] },
    { pos: { r: 0, c: 7 }, adj: [{ r: 0, c: 6 }, { r: 1, c: 7 }] },
    { pos: { r: 7, c: 0 }, adj: [{ r: 6, c: 0 }, { r: 7, c: 1 }] },
    { pos: { r: 7, c: 7 }, adj: [{ r: 6, c: 7 }, { r: 7, c: 6 }] },
  ];

  for (const corner of corners) {
    const piece = newBoard[corner.pos.r][corner.pos.c];
    if (piece === opponent) {
      const isBlocked = corner.adj.every(
        (adjPos) => newBoard[adjPos.r][adjPos.c] === player
      );
      if (isBlocked) {
        capturedPositions.push(corner.pos);
      }
    }
  }

  const uniqueCaptures = Array.from(new Set(capturedPositions.map(p => `${p.r},${p.c}`)))
    .map(s => {
      const [r, c] = s.split(',').map(Number);
      return { r, c };
    });

  uniqueCaptures.forEach(p => {
    newBoard[p.r][p.c] = null;
    capturedCount++;
  });

  return { newBoard, capturedCount };
};

export const checkWinner = (
  board: BoardState,
  nextPlayer: Player,
  movementRule: MovementRule = 'step'
): Player | 'draw' | null => {
  let whiteCount = 0;
  let blackCount = 0;
  let nextPlayerCanMove = false;

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const piece = board[r][c];
      if (piece === 'white') {
        whiteCount++;
        if (nextPlayer === 'white' && getValidMoves(board, { r, c }, 'white', movementRule).length > 0) {
          nextPlayerCanMove = true;
        }
      } else if (piece === 'black') {
        blackCount++;
        if (nextPlayer === 'black' && getValidMoves(board, { r, c }, 'black', movementRule).length > 0) {
          nextPlayerCanMove = true;
        }
      }
    }
  }

  if (whiteCount <= 1) return 'black';
  if (blackCount <= 1) return 'white';

  if (!nextPlayerCanMove) {
    return nextPlayer === 'white' ? 'black' : 'white';
  }

  return null;
};
