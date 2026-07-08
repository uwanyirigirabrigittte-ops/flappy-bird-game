'use client';

import { useEffect, useRef, useState } from 'react';
// 1. Import your newly created CSS module file
import styles from './page.module.css'; 

export default function Page() {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  const gameState = useRef({
    birdY: 250,
    velocity: 0,
    gravity: 0.4,
    jump: -7,
    pipes: [],
    frame: 0,
  });

  const handleJump = () => {
    if (gameOver) {
      resetGame();
      return;
    }
    if (!gameStarted) {
      setGameStarted(true);
    }
    gameState.current.velocity = gameState.current.jump;
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleJump();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, gameStarted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const updateGame = () => {
      const state = gameState.current;

      ctx.fillStyle = '#70c5ce';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (gameStarted && !gameOver) {
        state.velocity += state.gravity;
        state.birdY += state.velocity;

        state.frame++;
        if (state.frame % 100 === 0) {
          const gap = 130;
          const minHeight = 50;
          const maxHeight = canvas.height - gap - minHeight;
          const topHeight = Math.floor(Math.random() * (maxHeight - minHeight + 1)) + minHeight;
          
          state.pipes.push({
            x: canvas.width,
            topHeight: topHeight,
            bottomY: topHeight + gap,
            passed: false,
          });
        }

        for (let i = state.pipes.length - 1; i >= 0; i--) {
          const pipe = state.pipes[i];
          pipe.x -= 3;

          ctx.fillStyle = '#73bf2e';
          ctx.fillRect(pipe.x, 0, 60, pipe.topHeight);
          ctx.fillRect(pipe.x, pipe.bottomY, 60, canvas.height - pipe.bottomY);

          if (!pipe.passed && pipe.x + 30 < 100) {
            pipe.passed = true;
            setScore((s) => {
              const newScore = s + 1;
              if (newScore > highScore) setHighScore(newScore);
              return newScore;
            });
          }

          const birdX = 100;
          const birdRadius = 16;
          
          if (birdX + birdRadius > pipe.x && birdX - birdRadius < pipe.x + 60) {
            if (state.birdY - birdRadius < pipe.topHeight || state.birdY + birdRadius > pipe.bottomY) {
              setGameOver(true);
            }
          }

          if (pipe.x < -60) {
            state.pipes.splice(i, 1);
          }
        }

        if (state.birdY + 16 >= canvas.height || state.birdY - 16 <= 0) {
          setGameOver(true);
        }
      }

      ctx.fillStyle = '#f8e71c';
      ctx.beginPath();
      ctx.arc(100, state.birdY, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.stroke();

      animationFrameId = requestAnimationFrame(updateGame);
    };

    animationFrameId = requestAnimationFrame(updateGame);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameStarted, gameOver, highScore]);

  const resetGame = () => {
    gameState.current = {
      birdY: 250,
      velocity: 0,
      gravity: 0.4,
      jump: -7,
      pipes: [],
      frame: 0,
    };
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  };

  // 2. Updated return layout to target module class bindings directly
  return (
    <div className={styles.container}>
      <div className={styles.scoreBoard}>
        Score: {score} | High Score: {highScore}
      </div>
      
      <div className={styles.canvasWrapper} onClick={handleJump}>
        <canvas ref={canvasRef} width={400} height={500} className={styles.canvas} />
        
        {!gameStarted && !gameOver && (
          <div className={styles.overlay}>Tap or Press Space to Fly</div>
        )}
        
        {gameOver && (
          <div className={styles.overlay}>
            <h2>GAME OVER</h2>
            <p>Tap to Restart</p>
          </div>
        )}
      </div>
    </div>
  );
}
