import React from 'react';
import type { GameSettings, MovementRule, Player, PieceCount, Difficulty } from '../logic/gameLogic';
import { motion } from 'framer-motion';

interface MenuProps {
  onStart: (settings: GameSettings) => void;
}

const Menu: React.FC<MenuProps> = ({ onStart }) => {
  const [movementRule, setMovementRule] = React.useState<MovementRule>('slide');
  const [isAiEnabled, setIsAiEnabled] = React.useState(true);
  const [playerSide, setPlayerSide] = React.useState<Player>('black');
  const [initialPieceCount, setInitialPieceCount] = React.useState<PieceCount>(8);
  const [difficulty, setDifficulty] = React.useState<Difficulty>('hard');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart({ movementRule, isAiEnabled, playerSide, initialPieceCount, difficulty });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel menu-container"
    >
      <h2>ตั้งค่าการเล่น</h2>
      <form onSubmit={handleSubmit}>
        <div className="setting-group">
          <span className="setting-label">โหมดการเล่น</span>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${isAiEnabled ? 'active' : ''}`}
              onClick={() => setIsAiEnabled(true)}
            >
              เล่นกับบอท
            </button>
            <button
              type="button"
              className={`chip ${!isAiEnabled ? 'active' : ''}`}
              onClick={() => setIsAiEnabled(false)}
            >
              เล่นกับเพื่อน
            </button>
          </div>
        </div>

        {isAiEnabled && (
          <div className="setting-group">
            <span className="setting-label">ระดับความเก่ง</span>
            <div className="chip-group">
              {(['easy', 'medium', 'hard', 'extreme'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`chip ${difficulty === d ? 'active' : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d === 'easy' ? 'ง่าย' : d === 'medium' ? 'กลาง' : d === 'hard' ? 'ยาก' : 'ไร้พ่าย'}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="setting-group">
          <span className="setting-label">จำนวนหมาก</span>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${initialPieceCount === 8 ? 'active' : ''}`}
              onClick={() => setInitialPieceCount(8)}
            >
              8 ตัว
            </button>
            <button
              type="button"
              className={`chip ${initialPieceCount === 16 ? 'active' : ''}`}
              onClick={() => setInitialPieceCount(16)}
            >
              16 ตัว
            </button>
          </div>
        </div>

        <div className="setting-group">
          <span className="setting-label">กติกาการเดิน</span>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${movementRule === 'step' ? 'active' : ''}`}
              onClick={() => setMovementRule('step')}
            >
              Step (1 ช่อง)
            </button>
            <button
              type="button"
              className={`chip ${movementRule === 'slide' ? 'active' : ''}`}
              onClick={() => setMovementRule('slide')}
            >
              Slide (ยาว)
            </button>
          </div>
        </div>

        <div className="setting-group">
          <span className="setting-label">เลือกฝ่าย</span>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${playerSide === 'black' ? 'active' : ''}`}
              onClick={() => setPlayerSide('black')}
            >
              สีดำ (เริ่มก่อน)
            </button>
            <button
              type="button"
              className={`chip ${playerSide === 'white' ? 'active' : ''}`}
              onClick={() => setPlayerSide('white')}
            >
              สีขาว
            </button>
          </div>
        </div>

        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit" 
          className="start-button"
        >
          เริ่มเกม
        </motion.button>
      </form>
    </motion.div>
  );
};

export default Menu;
