import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import GameCanvas from '@/components/GameCanvas';
import QuestionModal from '@/components/QuestionModal';
import { useGame } from '@/hooks/useGame';

function App() {
  const {
    gameState,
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
    levelData
  } = useGame();

  const renderMenu = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full bg-slate-800/90 border-slate-600 shadow-2xl">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center items-center gap-3 mb-2">
            <span className="text-4xl">⚡</span>
            <CardTitle className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500">
              Physics Lode Runner
            </CardTitle>
            <span className="text-4xl">⚡</span>
          </div>
          <p className="text-slate-400 text-lg">Master Physics. Escape the Maze.</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="bg-gradient-to-r from-blue-900/50 to-purple-900/50 p-5 rounded-xl border border-blue-700/30">
            <p className="text-white text-lg text-center font-medium">
              Collect gold and solve <span className="text-yellow-400 font-bold">25 physics challenges</span> to advance through all 5 levels!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-700/80 p-4 rounded-xl">
              <p className="text-yellow-400 font-bold mb-3 flex items-center gap-2">
                <span className="text-xl">🎮</span> Controls
              </p>
              <ul className="text-sm space-y-2 text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="bg-slate-600 px-2 py-0.5 rounded text-xs">← →</span> Move left/right
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-600 px-2 py-0.5 rounded text-xs">↑ ↓</span> Climb ladders
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-600 px-2 py-0.5 rounded text-xs">W</span> Jump
                </li>
                <li className="flex items-center gap-2">
                  <span className="bg-slate-600 px-2 py-0.5 rounded text-xs">SPACE</span> Dig holes
                </li>
              </ul>
            </div>

            <div className="bg-slate-700/80 p-4 rounded-xl">
              <p className="text-blue-400 font-bold mb-3 flex items-center gap-2">
                <span className="text-xl">📚</span> Topics Covered
              </p>
              <div className="flex flex-wrap gap-1.5">
                {['Superposition', 'Interference', 'Diffraction', 'Polarization', 'Standing Waves', 'Resolution'].map(topic => (
                  <span key={topic} className="px-2 py-1 bg-slate-600 text-slate-200 text-xs rounded-md">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-8 text-center">
            <div className="bg-slate-700/50 px-4 py-2 rounded-lg">
              <p className="text-2xl font-bold text-yellow-400">5</p>
              <p className="text-slate-400 text-xs">Levels</p>
            </div>
            <div className="bg-slate-700/50 px-4 py-2 rounded-lg">
              <p className="text-2xl font-bold text-green-400">25</p>
              <p className="text-slate-400 text-xs">Questions</p>
            </div>
            <div className="bg-slate-700/50 px-4 py-2 rounded-lg">
              <p className="text-2xl font-bold text-red-400">6</p>
              <p className="text-slate-400 text-xs">Max Enemies</p>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-center pb-6">
          <Button 
            onClick={startGame}
            size="lg"
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold px-12 py-6 text-xl rounded-xl shadow-lg shadow-green-500/30 transition-all hover:scale-105"
          >
            ▶ Start Game
          </Button>
        </CardFooter>
      </Card>
    </div>
  );

  const renderGame = () => (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2">
      <GameCanvas
        player={player}
        enemies={enemies}
        gold={gold}
        dugHoles={dugHoles}
        levelMap={levelData?.map || []}
        stats={stats}
      />
    </div>
  );

  const renderGameOver = () => (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-slate-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="max-w-md w-full bg-slate-800/90 border-red-600/50 shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-5xl font-black text-red-500">
            💀 Game Over 💀
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-slate-300 text-lg">
            You ran out of lives!
          </p>
          <div className="bg-slate-700/80 p-6 rounded-xl">
            <p className="text-yellow-400 font-bold text-3xl mb-2">{stats.score}</p>
            <p className="text-slate-400">Final Score</p>
            <div className="mt-4 pt-4 border-t border-slate-600">
              <p className="text-slate-300">Level Reached: <span className="text-blue-400 font-bold">{stats.currentLevel}</span></p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={startGame} className="bg-green-600 hover:bg-green-700 px-8 py-3 text-lg">
            🔄 Try Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );

  const renderVictory = () => (
    <div className="min-h-screen bg-gradient-to-br from-yellow-900 via-amber-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="max-w-lg w-full bg-slate-800/90 border-yellow-500/50 shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-3">
            <span className="text-4xl">🏆</span>
            <CardTitle className="text-4xl font-black text-yellow-400">
              Victory!
            </CardTitle>
            <span className="text-4xl">🏆</span>
          </div>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-slate-300 text-lg">
            Congratulations! You've mastered all physics challenges!
          </p>
          <div className="bg-gradient-to-r from-yellow-900/50 to-amber-900/50 p-6 rounded-xl border border-yellow-600/30 space-y-3">
            <p className="text-yellow-400 font-bold text-4xl">{stats.score}</p>
            <p className="text-slate-400">Final Score</p>
            <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-yellow-600/30">
              <div className="text-center">
                <p className="text-green-400 font-bold text-xl">5/5</p>
                <p className="text-slate-400 text-xs">Levels</p>
              </div>
              <div className="text-center">
                <p className="text-blue-400 font-bold text-xl">25</p>
                <p className="text-slate-400 text-xs">Questions</p>
              </div>
            </div>
          </div>
          <div className="text-slate-400 text-sm">
            <p className="font-medium mb-1">Topics Mastered:</p>
            <p>Superposition • Interference • Diffraction • Polarization • Standing Waves</p>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button onClick={startGame} className="bg-yellow-600 hover:bg-yellow-700 px-8 py-3 text-lg">
            🔄 Play Again
          </Button>
        </CardFooter>
      </Card>
    </div>
  );

  return (
    <div className="font-sans">
      {gameState === 'menu' && renderMenu()}
      {(gameState === 'playing' || gameState === 'paused') && renderGame()}
      {gameState === 'gameOver' && renderGameOver()}
      {gameState === 'victory' && renderVictory()}
      
      {gameState === 'question' && currentQuestion && (
        <QuestionModal
          question={currentQuestion}
          answer={questionAnswer}
          setAnswer={setQuestionAnswer}
          onSubmit={submitAnswer}
          feedback={feedback}
        />
      )}
    </div>
  );
}

export default App;
