import { useState, useCallback, useRef, useEffect } from 'react';
import type { Player, Enemy, Gold, DugHole, GameState, GameStats } from '@/types/game';
import { levels } from '@/data/levels';
import { physicsQuestions, getQuestionsForLevel } from '@/data/questions';
import { useSound } from './useSound';

const PLAYER_SPEED = 0.15;
const FALL_SPEED = 0.12;
const CLIMB_SPEED = 0.1;
const DIG_DURATION = 120;
const HOLE_FILL_TIME = 300;

export const useGame = () => {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    lives: 3,
    currentLevel: 1,
    goldCollected: 0,
    totalGold: 5
  });
  
  const [player, setPlayer] = useState<Player>({
    x: 2,
    y: 5,
    vx: 0,
    vy: 0,
    isClimbing: false,
    isFalling: false,
    isDigging: false,
    facingRight: true,
    digTimer: 0
  });

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [gold, setGold] = useState<Gold[]>([]);
  const [dugHoles, setDugHoles] = useState<DugHole[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<typeof physicsQuestions[0] | null>(null);
  const [questionAnswer, setQuestionAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const gameLoopRef = useRef<number | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const levelDataRef = useRef(levels[0]);
  
  const { 
    initAudio, playJump, playDig, playCollect, 
    playCorrect, playWrong, playEnemyCatch, playLevelComplete
  } = useSound();

  const initializeLevel = useCallback((levelNum: number) => {
    const level = levels[levelNum - 1];
    levelDataRef.current = level;
    
    // Parse map to find positions
    const newGold: Gold[] = [];
    let playerPos = { x: 2, y: 5 };
    const questions = getQuestionsForLevel(levelNum);
    let goldIndex = 0;
    
    level.map.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const char = row[x];
        if (char === 'G') {
          newGold.push({
            x,
            y,
            collected: false,
            questionId: questions[goldIndex % questions.length].id
          });
          goldIndex++;
        } else if (char === 'S') {
          playerPos = { x, y };
        }
      }
    });
    
    setPlayer({
      x: playerPos.x,
      y: playerPos.y,
      vx: 0,
      vy: 0,
      isClimbing: false,
      isFalling: false,
      isDigging: false,
      facingRight: true,
      digTimer: 0
    });
    
    setEnemies(level.enemies.map((pos, id) => ({
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      isClimbing: false,
      isFalling: false,
      facingRight: Math.random() > 0.5,
      id
    })));
    
    setGold(newGold);
    setDugHoles([]);
    setStats(prev => ({
      ...prev,
      goldCollected: 0,
      totalGold: newGold.length
    }));
  }, []);

  const getTileAt = useCallback((x: number, y: number): string => {
    const level = levelDataRef.current;
    if (y < 0 || y >= level.map.length || x < 0 || x >= level.map[0].length) {
      return '#';
    }
    
    // Check if position is a dug hole
    const hole = dugHoles.find(h => Math.floor(h.x) === Math.floor(x) && Math.floor(h.y) === Math.floor(y));
    if (hole && !hole.filled) {
      return '.';
    }
    
    return level.map[Math.floor(y)]?.[Math.floor(x)] || '#';
  }, [dugHoles]);

  const canWalkOn = useCallback((x: number, y: number): boolean => {
    const tile = getTileAt(x, y);
    return tile === '.' || tile === 'G' || tile === 'S' || tile === 'E';
  }, [getTileAt]);

  const canClimb = useCallback((x: number, y: number): boolean => {
    const tile = getTileAt(x, y);
    return tile === '=' || tile === '|' || tile === 'H';
  }, [getTileAt]);

  const updatePlayer = useCallback(() => {
    setPlayer(prev => {
      let newPlayer = { ...prev };
      
      if (newPlayer.isDigging) {
        newPlayer.digTimer--;
        if (newPlayer.digTimer <= 0) {
          newPlayer.isDigging = false;
        }
        return newPlayer;
      }
      
      const keys = keysRef.current;
      
      // Handle movement
      if (keys.has('ArrowLeft')) {
        newPlayer.vx = -PLAYER_SPEED;
        newPlayer.facingRight = false;
      } else if (keys.has('ArrowRight')) {
        newPlayer.vx = PLAYER_SPEED;
        newPlayer.facingRight = true;
      } else {
        newPlayer.vx = 0;
      }
      
      // Jump with W key - can jump from any solid surface
      if (keys.has('w') || keys.has('W')) {
        const below = getTileAt(newPlayer.x, newPlayer.y + 1);
        // Can jump from brick, floor, ladder, or even if just standing (forgiveness)
        if (below === '#' || below === '-' || below === '=' || newPlayer.y > 11) {
          newPlayer.vy = -0.35; // Higher jump
          playJump();
        }
      }
      
      // Climbing
      const currentTile = getTileAt(newPlayer.x, newPlayer.y);
      newPlayer.isClimbing = currentTile === '=' || currentTile === '|';
      
      if (newPlayer.isClimbing) {
        if (keys.has('ArrowUp')) {
          newPlayer.vy = -CLIMB_SPEED;
        } else if (keys.has('ArrowDown')) {
          newPlayer.vy = CLIMB_SPEED;
        } else {
          newPlayer.vy = 0;
        }
      } else {
        // Gravity
        const below = getTileAt(newPlayer.x, newPlayer.y + 1);
        if (below !== '#' && below !== '-' && below !== '=') {
          newPlayer.vy += 0.01;
          if (newPlayer.vy > FALL_SPEED) {
            newPlayer.vy = FALL_SPEED;
          }
        } else if (newPlayer.vy > 0) {
          newPlayer.vy = 0;
          newPlayer.y = Math.floor(newPlayer.y);
        }
      }
      
      // Apply velocity
      const newX = newPlayer.x + newPlayer.vx;
      const newY = newPlayer.y + newPlayer.vy;
      
      // Collision detection
      if (canWalkOn(newX, newPlayer.y) || canClimb(newX, newPlayer.y)) {
        newPlayer.x = newX;
      }
      
      if (canWalkOn(newPlayer.x, newY) || canClimb(newPlayer.x, newY)) {
        newPlayer.y = newY;
      } else {
        newPlayer.vy = 0;
      }
      
      // Keep in bounds
      newPlayer.x = Math.max(0.5, Math.min(18.5, newPlayer.x));
      newPlayer.y = Math.max(0.5, Math.min(12.5, newPlayer.y));
      
      return newPlayer;
    });
  }, [canWalkOn, canClimb, getTileAt, playJump]);

  const updateEnemies = useCallback(() => {
    const level = levelDataRef.current;
    
    setEnemies(prev => prev.map(enemy => {
      let newEnemy = { ...enemy };
      
      // Simple AI: move towards player
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      
      // Random movement if blocked
      if (Math.random() < 0.02) {
        newEnemy.facingRight = Math.random() > 0.5;
      }
      
      const moveSpeed = level.enemySpeed;
      
      if (Math.abs(dx) > Math.abs(dy)) {
        // Try to move horizontally
        const dir = dx > 0 ? 1 : -1;
        if (canWalkOn(enemy.x + dir * moveSpeed, enemy.y)) {
          newEnemy.x += dir * moveSpeed;
          newEnemy.facingRight = dir > 0;
        } else if (canWalkOn(enemy.x, enemy.y + 1)) {
          // Fall down
          newEnemy.y += FALL_SPEED;
        } else if (Math.abs(dy) > 0.5 && canWalkOn(enemy.x, enemy.y + (dy > 0 ? 1 : -1))) {
          newEnemy.y += (dy > 0 ? moveSpeed : -moveSpeed);
        }
      } else {
        // Try to move vertically
        if (Math.abs(dy) > 0.5 && canWalkOn(enemy.x, enemy.y + (dy > 0 ? 1 : -1))) {
          newEnemy.y += (dy > 0 ? moveSpeed : -moveSpeed);
        } else if (canWalkOn(enemy.x + (dx > 0 ? 1 : -1) * moveSpeed, enemy.y)) {
          newEnemy.x += (dx > 0 ? moveSpeed : -moveSpeed);
          newEnemy.facingRight = dx > 0;
        }
      }
      
      // Gravity for enemies
      const below = getTileAt(newEnemy.x, newEnemy.y + 1);
      if (below !== '#' && below !== '-' && below !== '=') {
        newEnemy.y += FALL_SPEED;
      }
      
      return newEnemy;
    }));
  }, [player, canWalkOn, getTileAt]);

  const checkCollisions = useCallback(() => {
    // Check gold collection
    setGold(prev => {
      const newGold = [...prev];
      let collected = false;
      
      newGold.forEach(g => {
        if (!g.collected) {
          const dx = player.x - g.x;
          const dy = player.y - g.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 0.8) {
            g.collected = true;
            collected = true;
            
            // Find question for this gold
            const question = physicsQuestions.find(q => q.id === g.questionId);
            if (question) {
              setCurrentQuestion(question);
              setGameState('question');
            }
          }
        }
      });
      
      if (collected) {
        playCollect();
        setStats(prev => ({
          ...prev,
          goldCollected: prev.goldCollected + 1,
          score: prev.score + 100
        }));
      }
      
      return newGold;
    });
    
    // Check enemy collision
    enemies.forEach(enemy => {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 0.7) {
        playEnemyCatch();
        setStats(prev => {
          const newLives = prev.lives - 1;
          if (newLives <= 0) {
            setGameState('gameOver');
          } else {
            // Reset player position
            initializeLevel(prev.currentLevel);
          }
          return { ...prev, lives: newLives };
        });
      }
    });
    
    // Check level complete
    const allGoldCollected = gold.every(g => g.collected);
    if (allGoldCollected && gold.length > 0) {
      playLevelComplete();
      if (stats.currentLevel < 5) {
        setStats(prev => ({ ...prev, currentLevel: prev.currentLevel + 1 }));
        initializeLevel(stats.currentLevel + 1);
      } else {
        setGameState('victory');
      }
    }
  }, [player, enemies, gold, stats.currentLevel, initializeLevel, playCollect, playEnemyCatch, playLevelComplete]);

  const handleDig = useCallback(() => {
    if (player.isDigging) return;
    
    // Dig to the side (where player is facing)
    const digX = player.facingRight ? Math.floor(player.x + 1) : Math.floor(player.x - 1);
    const digY = Math.floor(player.y);
    
    const tile = getTileAt(digX, digY);
    
    // Can dig brick walls (#) and floors (-)
    if (tile === '#' || tile === '-') {
      playDig();
      setPlayer(prev => ({ ...prev, isDigging: true, digTimer: DIG_DURATION }));
      setDugHoles(prev => [...prev, { x: digX, y: digY, timer: HOLE_FILL_TIME, filled: false }]);
      return;
    }
    
    // Also try digging the floor below (if standing on something)
    const belowTile = getTileAt(player.x, player.y + 1);
    if (belowTile === '#' || belowTile === '-') {
      const floorX = Math.floor(player.x);
      const floorY = Math.floor(player.y + 1);
      playDig();
      setPlayer(prev => ({ ...prev, isDigging: true, digTimer: DIG_DURATION }));
      setDugHoles(prev => [...prev, { x: floorX, y: floorY, timer: HOLE_FILL_TIME, filled: false }]);
    }
  }, [player, getTileAt, playDig]);

  const submitAnswer = useCallback(() => {
    if (!currentQuestion) return;
    
    const answer = questionAnswer.trim().toLowerCase();
    let correct = false;
    
    if (currentQuestion.type === 'mcq') {
      correct = answer === currentQuestion.correctAnswer.toString().toLowerCase() ||
                answer === String.fromCharCode(97 + parseInt(currentQuestion.correctAnswer as string)) ||
                answer === currentQuestion.correctAnswer.toString().toLowerCase().replace(/[\s]/g, '');
    } else {
      const numAnswer = parseFloat(answer);
      const correctNum = typeof currentQuestion.correctAnswer === 'string' 
        ? parseFloat(currentQuestion.correctAnswer) 
        : currentQuestion.correctAnswer;
      const tolerance = currentQuestion.tolerance || 0.01 * Math.abs(correctNum);
      correct = Math.abs(numAnswer - correctNum) <= tolerance;
    }
    
    if (correct) {
      playCorrect();
      setFeedback({ message: 'Correct! +200 points', type: 'success' });
      setStats(prev => ({ ...prev, score: prev.score + 200 }));
    } else {
      playWrong();
      setFeedback({ message: `Wrong! The answer was: ${currentQuestion.correctAnswer}`, type: 'error' });
    }
    
    setTimeout(() => {
      setFeedback(null);
      setCurrentQuestion(null);
      setQuestionAnswer('');
      setGameState('playing');
    }, 2000);
  }, [currentQuestion, questionAnswer, playCorrect, playWrong]);

  const gameLoop = useCallback(() => {
    if (gameState === 'playing') {
      updatePlayer();
      updateEnemies();
      checkCollisions();
      
      // Update dug holes
      setDugHoles(prev => prev.map(h => {
        if (!h.filled) {
          h.timer--;
          if (h.timer <= 0) {
            h.filled = true;
          }
        }
        return h;
      }));
    }
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, updatePlayer, updateEnemies, checkCollisions]);

  const startGame = useCallback(() => {
    initAudio();
    setStats({
      score: 0,
      lives: 3,
      currentLevel: 1,
      goldCollected: 0,
      totalGold: 5
    });
    initializeLevel(1);
    setGameState('playing');
  }, [initAudio, initializeLevel]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keysRef.current.add(e.key);
    
    if (e.key === ' ' && gameState === 'playing') {
      e.preventDefault();
      handleDig();
    }
  }, [gameState, handleDig]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysRef.current.delete(e.key);
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [handleKeyDown, handleKeyUp, gameLoop]);

  return {
    gameState,
    setGameState,
    stats,
    player,
    enemies,
    gold,
    dugHoles,
    currentQuestion,
    questionAnswer,
    setQuestionAnswer,
    feedback,
    startGame,
    submitAnswer,
    levelData: levelDataRef.current,
    getTileAt
  };
};
