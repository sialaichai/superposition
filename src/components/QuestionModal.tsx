import type { PhysicsQuestion } from '@/data/questions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';

interface QuestionModalProps {
  question: PhysicsQuestion;
  answer: string;
  setAnswer: (value: string) => void;
  onSubmit: () => void;
  feedback: { message: string; type: 'success' | 'error' } | null;
}

const QuestionModal = ({
  question,
  answer,
  setAnswer,
  onSubmit,
  feedback
}: QuestionModalProps) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !feedback) {
      onSubmit();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <Card className="max-w-2xl w-full bg-slate-800 border-slate-600 shadow-2xl">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl">⚡</span>
            <CardTitle className="text-2xl font-bold text-white">
              Physics Challenge!
            </CardTitle>
            <span className="text-3xl">⚡</span>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-5">
          <div className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 p-5 rounded-xl border border-blue-700/30">
            <p className="text-white text-lg leading-relaxed">{question.question}</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {question.concepts.map((concept, i) => (
              <span 
                key={i}
                className="px-3 py-1 bg-blue-600/80 text-white text-sm rounded-full font-medium"
              >
                {concept}
              </span>
            ))}
          </div>

          {question.type === 'mcq' && question.options && (
            <div className="grid grid-cols-1 gap-3">
              {question.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => setAnswer(option)}
                  className={`p-4 text-left rounded-xl border-2 transition-all ${
                    answer === option
                      ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/30'
                      : 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600 hover:border-slate-500'
                  }`}
                  disabled={!!feedback}
                >
                  <span className="font-bold mr-3 text-lg">{String.fromCharCode(65 + i)}.</span>
                  {option}
                </button>
              ))}
            </div>
          )}

          {question.type === 'calculation' && (
            <div className="space-y-3">
              <label className="text-slate-300 text-sm font-medium">
                Enter your answer (numerical value):
              </label>
              <Input
                type="text"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your answer..."
                className="bg-slate-700 border-slate-600 text-white text-lg py-3"
                disabled={!!feedback}
              />
              <p className="text-slate-500 text-xs">
                Small numerical differences are acceptable. Use scientific notation if needed (e.g., 1.2e-6)
              </p>
            </div>
          )}

          {feedback && (
            <div className={`p-5 rounded-xl ${
              feedback.type === 'success' ? 'bg-green-700/90' : 'bg-red-700/90'
            }`}>
              <p className="text-white font-bold text-lg">{feedback.message}</p>
              {feedback.type === 'error' && (
                <p className="text-slate-200 text-sm mt-3">
                  {question.explanation}
                </p>
              )}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-end pt-2">
          {!feedback && (
            <Button 
              onClick={onSubmit}
              disabled={!answer.trim()}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-2 text-lg"
            >
              Submit Answer
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
};

export default QuestionModal;
