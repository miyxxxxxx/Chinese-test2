'use client';

import { useEffect, useState } from 'react';
import { supabase, ChineseWord } from '@/lib/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Loader2, RotateCcw } from 'lucide-react';
import Image from 'next/image';

export default function Home() {
  const [allWords, setAllWords] = useState<ChineseWord[]>([]);
  const [quizWords, setQuizWords] = useState<ChineseWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [showCongratulations, setShowCongratulations] = useState(false);

  const MAX_QUESTIONS = 10;

  useEffect(() => {
    fetchWords();
  }, []);

  useEffect(() => {
    if (quizWords.length > 0 && currentWordIndex < quizWords.length) {
      generateChoices();
    }
  }, [currentWordIndex, quizWords]);

  const fetchWords = async () => {
    try {
      const { data, error } = await supabase
        .from('chinese_words')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      const fetchedWords = data || [];
      setAllWords(fetchedWords);
      setQuizWords(getRandomWords(fetchedWords, MAX_QUESTIONS));
    } catch (error) {
      console.error('Error fetching words:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRandomWords = (words: ChineseWord[], count: number): ChineseWord[] => {
    const shuffled = [...words].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, words.length));
  };

  const generateChoices = () => {
    if (quizWords.length === 0) return;

    const currentWord = quizWords[currentWordIndex];
    const correctAnswer = currentWord.meaning;

    const otherMeanings = allWords
      .filter(w => w.id !== currentWord.id)
      .map(w => w.meaning);

    const shuffledOthers = otherMeanings.sort(() => Math.random() - 0.5);
    const wrongChoices = shuffledOthers.slice(0, 3);

    const allChoices = [correctAnswer, ...wrongChoices];
    const shuffledChoices = allChoices.sort(() => Math.random() - 0.5);

    setChoices(shuffledChoices);
  };

  const handleAnswerSelect = (answer: string) => {
    if (selectedAnswer) return;

    const currentWord = quizWords[currentWordIndex];
    const correct = answer === currentWord.meaning;

    setSelectedAnswer(answer);
    setIsCorrect(correct);
    setTotalAnswered(prev => prev + 1);

    if (correct) {
      setScore(prev => prev + 1);
    }

    setTimeout(() => {
      setShowAnswer(true);
    }, 800);
  };

  const handleNext = () => {
    if (totalAnswered >= MAX_QUESTIONS) {
      if (score === MAX_QUESTIONS) {
        setShowCongratulations(true);
      }
      return;
    }

    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowAnswer(false);
    setCurrentWordIndex(prev => prev + 1);
  };

  const handleRestart = () => {
    setScore(0);
    setTotalAnswered(0);
    setCurrentWordIndex(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setShowAnswer(false);
    setShowCongratulations(false);
    setQuizWords(getRandomWords(allWords, MAX_QUESTIONS));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
        <Loader2 className="w-8 h-8 animate-spin text-red-800" />
      </div>
    );
  }

  if (allWords.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-gray-600">単語がまだ登録されていません</p>
        </div>
      </div>
    );
  }

  if (showCongratulations) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center px-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="mb-6 animate-in zoom-in duration-500">
              <h1 className="text-5xl font-bold text-gray-900 mb-2">おめでとう!</h1>
              <p className="text-2xl text-gray-700">満点です!</p>
            </div>

            <div className="mb-8 flex justify-center">
              <div className="relative w-64 h-64 animate-bounce">
              </div>
            </div>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-8 py-4 bg-white rounded-full shadow-md mb-4">
                <span className="text-3xl font-bold text-red-800">{score}</span>
                <span className="text-2xl text-gray-600">/</span>
                <span className="text-3xl font-bold text-gray-700">{MAX_QUESTIONS}</span>
                <span className="text-xl text-gray-600">正解</span>
              </div>
              <p className="text-lg text-gray-600">完璧です！素晴らしい!</p>
            </div>

            <Button
              onClick={handleRestart}
              className="w-full h-14 text-lg bg-red-800 hover:bg-red-900"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              もう一度挑戦する
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (totalAnswered >= MAX_QUESTIONS) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center px-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="mb-6">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">残念だけど、頑張ろう！</h1>
            </div>

            <div className="mb-8 flex justify-center">
              <div className="relative w-64 h-64">
              </div>
            </div>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-8 py-4 bg-white rounded-full shadow-md mb-4">
                <span className="text-3xl font-bold text-red-800">{score}</span>
                <span className="text-2xl text-gray-600">/</span>
                <span className="text-3xl font-bold text-gray-700">{MAX_QUESTIONS}</span>
                <span className="text-xl text-gray-600">正解</span>
              </div>
            </div>

            <Button
              onClick={handleRestart}
              className="w-full h-14 text-lg bg-red-800 hover:bg-red-900"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              もう一度挑戦する
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentWord = quizWords[currentWordIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="w-10 h-10 text-red-800" />
            <h1 className="text-4xl font-bold text-gray-900">中国語単語テスト</h1>
          </div>

          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-white rounded-full shadow-md">
              <span className="text-gray-600">スコア:</span>
              <span className="text-2xl font-bold text-red-800">{score}</span>
              <span className="text-gray-600">/</span>
              <span className="text-2xl font-bold text-gray-700">{MAX_QUESTIONS}</span>
            </div>
            <Button
              onClick={handleRestart}
              variant="outline"
              size="sm"
              className="rounded-full"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              リセット
            </Button>
          </div>
        </div>

        <div className="relative perspective-1000">
          <Card
            className={`transition-all duration-700 transform-style-3d ${
              showAnswer ? 'rotate-y-180' : ''
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transform: showAnswer ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {!showAnswer ? (
              <div className="backface-hidden">
                <CardContent className="pt-12 pb-8">
                  <div className="text-center mb-12">
                    <h2 className="text-7xl font-bold text-gray-900 mb-4">
                      {currentWord.word}
                    </h2>
                    <p className="text-gray-500">この単語の意味は？</p>
                  </div>

                  {isCorrect !== null && (
                    <div className="text-center mb-8 animate-in zoom-in duration-300">
                      <span className="text-8xl">
                        {isCorrect ? '⭕️' : '❌'}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                    {choices.map((choice, index) => {
                      const isSelected = selectedAnswer === choice;
                      const isCorrectAnswer = choice === currentWord.meaning;

                      let buttonClass = 'bg-white hover:bg-gray-50';

                      if (selectedAnswer) {
                        if (isSelected && isCorrect) {
                          buttonClass = 'bg-green-100 border-green-400';
                        } else if (isSelected && !isCorrect) {
                          buttonClass = 'bg-red-100 border-red-400';
                        } else if (isCorrectAnswer) {
                          buttonClass = 'bg-green-50 border-green-300';
                        }
                      }

                      return (
                        <Button
                          key={index}
                          onClick={() => handleAnswerSelect(choice)}
                          disabled={selectedAnswer !== null}
                          className={`h-16 text-lg transition-all ${buttonClass}`}
                          variant="outline"
                        >
                          {choice}
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </div>
            ) : (
              <div
                className="backface-hidden"
                style={{
                  transform: 'rotateY(180deg)',
                  position: 'absolute',
                  width: '100%',
                  backfaceVisibility: 'hidden',
                }}
              >
                <CardContent className="pt-12 pb-8">
                  <div className="text-center mb-8">
                    <h2 className="text-7xl font-bold text-gray-900 mb-4">
                      {currentWord.word}
                    </h2>
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-semibold text-red-800 uppercase tracking-wide">
                          Pinyin:
                        </span>
                        <p className="text-3xl text-gray-700 font-medium">
                          {currentWord.pinyin}
                        </p>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-semibold text-red-900 uppercase tracking-wide">
                          意味:
                        </span>
                        <p className="text-3xl text-gray-900 font-bold">
                          {currentWord.meaning}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleNext}
                    className="w-full h-14 text-lg bg-red-800 hover:bg-red-900"
                  >
                    {totalAnswered >= MAX_QUESTIONS - 1 ? '結果を見る' : '次の問題へ'}
                  </Button>
                </CardContent>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
