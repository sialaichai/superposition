import type { Player, Enemy, Gold, DugHole } from '@/types/game';
import { TILE_SIZE } from '@/data/levels';

interface GameCanvasProps {
  player: Player;
  enemies: Enemy[];
  gold: Gold[];
  dugHoles: DugHole[];
  levelMap: string[];
  stats: {
    score: number;
    lives: number;
    currentLevel: number;
    goldCollected: number;
    totalGold: number;
  };
}

const GameCanvas = ({ player, enemies, gold, dugHoles, levelMap, stats }: GameCanvasProps) => {
  const canvasWidth = levelMap[0]?.length * TILE_SIZE || 640;
  const canvasHeight = levelMap.length * TILE_SIZE || 448;

  const getTileColor = (char: string): string => {
    switch (char) {
      case '#': return '#8B4513';
      case '-': return '#A0522D';
      case '=': return '#CD853F';
      case '|': return '#DEB887';
      case 'G': return '#1a1a2e';
      case 'S': return '#90EE90';
      case 'E': return '#FF6347';
      default: return '#1a1a2e';
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Stats Bar */}
      <div className="flex justify-between items-center w-full max-w-[640px] bg-gradient-to-r from-slate-800 to-slate-700 text-white px-6 py-3 rounded-t-xl border-b-2 border-slate-600">
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <span className="text-yellow-400 text-xl">⭐</span>
            <span className="font-bold text-lg">{stats.score}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-red-400 text-xl">❤️</span>
            <span className="font-bold text-lg">{stats.lives}</span>
          </div>
        </div>
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <span className="text-blue-400 text-xl">📊</span>
            <span className="font-bold">Level {stats.currentLevel}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-yellow-300 text-xl">🪙</span>
            <span className="font-bold">{stats.goldCollected}/{stats.totalGold}</span>
          </div>
        </div>
      </div>

      {/* Game Canvas */}
      <svg 
        width={canvasWidth} 
        height={canvasHeight}
        className="border-x-2 border-b-2 border-slate-600 rounded-b-xl bg-slate-900 shadow-2xl"
      >
        {/* Render map */}
        {levelMap.map((row, y) => (
          row.split('').map((char, x) => {
            const hasHole = dugHoles.some(h => 
              Math.floor(h.x) === x && Math.floor(h.y) === y && !h.filled
            );
            
            if (hasHole) {
              return (
                <rect
                  key={`hole-${x}-${y}`}
                  x={x * TILE_SIZE}
                  y={y * TILE_SIZE}
                  width={TILE_SIZE}
                  height={TILE_SIZE}
                  fill="#0f0f23"
                  stroke="#333"
                  strokeWidth={0.5}
                />
              );
            }

            if (char === 'G') {
              return (
                <rect
                  key={`empty-${x}-${y}`}
                  x={x * TILE_SIZE}
                  y={y * TILE_SIZE}
                  width={TILE_SIZE}
                  height={TILE_SIZE}
                  fill="#1a1a2e"
                />
              );
            }

            return (
              <rect
                key={`tile-${x}-${y}`}
                x={x * TILE_SIZE}
                y={y * TILE_SIZE}
                width={TILE_SIZE}
                height={TILE_SIZE}
                fill={getTileColor(char)}
                stroke="#000"
                strokeWidth={0.5}
              />
            );
          })
        ))}

        {/* Render gold */}
        {gold.map((g, i) => !g.collected && (
          <g key={`gold-${i}`}>
            <circle
              cx={g.x * TILE_SIZE + TILE_SIZE / 2}
              cy={g.y * TILE_SIZE + TILE_SIZE / 2}
              r={TILE_SIZE * 0.22}
              fill="#FFD700"
              stroke="#FFA500"
              strokeWidth={2}
            >
              <animate
                attributeName="r"
                values={`${TILE_SIZE * 0.22};${TILE_SIZE * 0.28};${TILE_SIZE * 0.22}`}
                dur="0.8s"
                repeatCount="indefinite"
              />
            </circle>
            <text
              x={g.x * TILE_SIZE + TILE_SIZE / 2}
              y={g.y * TILE_SIZE + TILE_SIZE / 2 + 5}
              textAnchor="middle"
              fontSize={14}
              fill="#8B4513"
              fontWeight="bold"
            >
              $
            </text>
          </g>
        ))}

        {/* Render player */}
        <g transform={`translate(${player.x * TILE_SIZE}, ${player.y * TILE_SIZE})`}>
          <rect
            x={4}
            y={4}
            width={TILE_SIZE - 8}
            height={TILE_SIZE - 8}
            fill="#4169E1"
            stroke="#1E90FF"
            strokeWidth={2}
            rx={4}
          />
          <circle
            cx={player.facingRight ? 20 : 12}
            cy={12}
            r={4}
            fill="white"
          />
          <circle
            cx={player.facingRight ? 20 : 12}
            cy={12}
            r={2}
            fill="black"
          />
          {player.isDigging && (
            <circle
              cx={player.facingRight ? TILE_SIZE + 8 : -8}
              cy={TILE_SIZE / 2}
              r={10}
              fill="#8B4513"
              opacity={0.8}
            >
              <animate
                attributeName="r"
                values="10;14;10"
                dur="0.15s"
                repeatCount="indefinite"
              />
            </circle>
          )}
        </g>

        {/* Render enemies */}
        {enemies.map((enemy, i) => (
          <g key={`enemy-${i}`} transform={`translate(${enemy.x * TILE_SIZE}, ${enemy.y * TILE_SIZE})`}>
            <rect
              x={4}
              y={4}
              width={TILE_SIZE - 8}
              height={TILE_SIZE - 8}
              fill="#DC143C"
              stroke="#8B0000"
              strokeWidth={2}
              rx={4}
            />
            <circle
              cx={enemy.facingRight ? 20 : 12}
              cy={12}
              r={4}
              fill="yellow"
            />
            <circle
              cx={enemy.facingRight ? 20 : 12}
              cy={12}
              r={2}
              fill="black"
            />
            <line
              x1={enemy.facingRight ? 16 : 8}
              y1={8}
              x2={enemy.facingRight ? 24 : 16}
              y2={10}
              stroke="black"
              strokeWidth={2}
            />
          </g>
        ))}

        {/* Ladder overlay */}
        {levelMap.map((row, y) => (
          row.split('').map((char, x) => {
            if (char === '=') {
              return (
                <g key={`ladder-${x}-${y}`}>
                  <line
                    x1={x * TILE_SIZE + 8}
                    y1={y * TILE_SIZE}
                    x2={x * TILE_SIZE + 8}
                    y2={(y + 1) * TILE_SIZE}
                    stroke="#8B4513"
                    strokeWidth={3}
                  />
                  <line
                    x1={(x + 1) * TILE_SIZE - 8}
                    y1={y * TILE_SIZE}
                    x2={(x + 1) * TILE_SIZE - 8}
                    y2={(y + 1) * TILE_SIZE}
                    stroke="#8B4513"
                    strokeWidth={3}
                  />
                  {[0, 1, 2].map(i => (
                    <line
                      key={`rung-${i}`}
                      x1={x * TILE_SIZE + 8}
                      y1={y * TILE_SIZE + i * 10 + 5}
                      x2={(x + 1) * TILE_SIZE - 8}
                      y2={y * TILE_SIZE + i * 10 + 5}
                      stroke="#8B4513"
                      strokeWidth={2}
                    />
                  ))}
                </g>
              );
            }
            return null;
          })
        ))}
      </svg>

      {/* Controls hint */}
      <div className="mt-3 flex items-center gap-4 text-sm text-slate-400 bg-slate-800/80 px-6 py-2 rounded-full">
        <span className="flex items-center gap-1"><kbd className="bg-slate-700 px-1.5 rounded text-xs">←→</kbd> Move</span>
        <span className="flex items-center gap-1"><kbd className="bg-slate-700 px-1.5 rounded text-xs">W</kbd> Jump</span>
        <span className="flex items-center gap-1"><kbd className="bg-slate-700 px-1.5 rounded text-xs">SPACE</kbd> Dig</span>
        <span className="text-yellow-400">• Collect all gold!</span>
      </div>
    </div>
  );
};

export default GameCanvas;
