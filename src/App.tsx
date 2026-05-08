import { useState, useCallback, useEffect } from 'react';
import './App.css';
import Board from './components/Board';
import Menu from './components/Menu';
import type {
  Player,
  Position,
  GameSettings,
} from './logic/gameLogic';
import {
  createInitialBoard,
  getValidMoves,
  applyMove,
  checkWinner,
} from './logic/gameLogic';
import { getBestMove } from './logic/aiLogic';

function App() {
  const [settings, setSettings] = useState<GameSettings | null>(null);
  const [board, setBoard] = useState(createInitialBoard(8));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('black');
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [validMoves, setValidMoves] = useState<Position[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Position; to: Position } | null>(null);
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [message, setMessage] = useState<string>('หมากหนีบไทย');

  useEffect(() => {
    if (settings?.isAiEnabled && currentPlayer !== settings.playerSide && !winner) {
      const timer = setTimeout(() => {
        const aiMove = getBestMove(board, currentPlayer, settings.movementRule, settings.difficulty);
        if (aiMove) {
          executeMove(aiMove.from, aiMove.to);
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, settings, board, winner]);

  const executeMove = (from: Position, to: Position) => {
    const { newBoard, capturedCount } = applyMove(board, from, to);
    
    setBoard(newBoard);
    setLastMove({ from, to });
    setSelectedPos(null);
    setValidMoves([]);

    const nextPlayer = currentPlayer === 'white' ? 'black' : 'white';
    const winResult = checkWinner(newBoard, nextPlayer, settings?.movementRule || 'step');

    if (winResult) {
      setWinner(winResult);
    } else {
      setCurrentPlayer(nextPlayer);
      const playerText = nextPlayer === 'white' ? 'ขาว' : 'ดำ';
      const aiText = settings?.isAiEnabled && nextPlayer !== settings.playerSide ? ' (AI...)' : '';
      setMessage(`ตา: ฝ่าย${playerText}${aiText}${capturedCount > 0 ? ` (+${capturedCount})` : ''}`);
    }
  };

  const handleSquareClick = useCallback(
    (r: number, c: number) => {
      if (winner) return;
      if (settings?.isAiEnabled && currentPlayer !== settings.playerSide) return;

      const clickedPiece = board[r][c];

      if (clickedPiece === currentPlayer) {
        setSelectedPos({ r, c });
        setValidMoves(getValidMoves(board, { r, c }, currentPlayer, settings?.movementRule));
        return;
      }

      if (selectedPos && validMoves.some((m) => m.r === r && m.c === c)) {
        executeMove(selectedPos, { r, c });
        return;
      }

      setSelectedPos(null);
      setValidMoves([]);
    },
    [board, currentPlayer, selectedPos, validMoves, winner, settings]
  );

  const startGame = (newSettings: GameSettings) => {
    setSettings(newSettings);
    setBoard(createInitialBoard(newSettings.initialPieceCount));
    setCurrentPlayer('black');
    setSelectedPos(null);
    setValidMoves([]);
    setLastMove(null);
    setWinner(null);
    setMessage(`ตา: ฝ่ายดำ${newSettings.isAiEnabled && 'black' !== newSettings.playerSide ? ' (AI...)' : ''}`);
  };

  const resetToMenu = () => setSettings(null);

  if (!settings) {
    return (
      <div className="app-shell">
        <header>
          <h1>MAK NEEB</h1>
        </header>
        <div className="menu-container">
          <Menu onStart={startGame} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header>
        <h1>MAK NEEB</h1>
      </header>

      <div className="glass-panel status-bar">
        <div className="turn-indicator">
          <div className={`turn-dot ${currentPlayer}`} />
          <span className="turn-text">{winner ? 'จบเกม!' : message}</span>
        </div>
        <button className="icon-button" onClick={resetToMenu}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </button>
      </div>

      <Board
        board={board}
        selectedPos={selectedPos}
        validMoves={validMoves}
        lastMove={lastMove}
        onSquareClick={handleSquareClick}
      />

      {winner && (
        <div className="winner-overlay">
          <h2>{winner === 'draw' ? 'เสมอ!' : `ฝ่าย${winner === 'white' ? 'ขาว' : 'ดำ'} ชนะ!`}</h2>
          <button className="start-button" onClick={resetToMenu}>เล่นอีกครั้ง</button>
        </div>
      )}

      <div className="glass-panel info-card">
        <h3>กติกา: {settings.movementRule} ({settings.difficulty})</h3>
        <ul>
          <li>หนีบติดกัน | เข้าคั่นกลาง | เหลือ 1 = แพ้</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
