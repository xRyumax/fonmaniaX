"use client"

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QuestionCard } from './QuestionCard'
import { ResultsPage } from './ResultsPage'
import { ProgressBar } from './ProgressBar'
import { questions, type Question, type Answer } from './questions'
import { calculateMatches } from './matchingEngine'

export type UserAnswers = Record<string, Answer | Answer[]>

export function AkinatorFlow({ onRestart }: { onRestart: () => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({})
  const [isComplete, setIsComplete] = useState(false)
  const [matchedProducts, setMatchedProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  const handleAnswer = (answer: Answer | Answer[]) => {
    // Save answer (puede ser una respuesta o un array de respuestas)
    const newAnswers = { ...userAnswers, [currentQuestion.id]: answer }
    setUserAnswers(newAnswers)

    // Move to next question or finish (functional update to avoid stale state)
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((idx) => idx + 1)
    } else {
      // Finish and calculate results
      finishFlow(newAnswers)
    }
  }

  const finishFlow = async (answers: UserAnswers) => {
    setLoading(true)
    try {
      // Try AI-powered recommendation via backend (Ollama)
      let results: any[] | null = null
      try {
        const res = await fetch('/api/akinator/recommend', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ answers, topK: 6 })
        })
        if (res.ok) {
          const data = await res.json()
          if (Array.isArray(data?.results)) {
            results = data.results
          }
        }
      } catch {}

      // Fallback to local matching engine
      if (!results) {
        results = await calculateMatches(answers)
      }

      setMatchedProducts(results)
      setIsComplete(true)
    } catch (error) {
      console.error('Error calculating matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRestart = () => {
    setCurrentQuestionIndex(0)
    setUserAnswers({})
    setIsComplete(false)
    setMatchedProducts([])
    onRestart()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-8xl mb-6 animate-bounce">🔮</div>
          <h2 className="text-3xl font-bold text-white mb-4">
            Analizando tus respuestas...
          </h2>
          <p className="text-purple-200 text-lg">
            Max, Nia y Fon están buscando tu celular perfecto
          </p>
        </motion.div>
      </div>
    )
  }

  if (isComplete) {
    return <ResultsPage products={matchedProducts} onRestart={handleRestart} userAnswers={userAnswers} />
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <ProgressBar progress={progress} currentStep={currentQuestionIndex + 1} totalSteps={questions.length} />
      
      <AnimatePresence mode="wait">
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          onAnswer={handleAnswer}
          questionNumber={currentQuestionIndex + 1}
          totalQuestions={questions.length}
        />
      </AnimatePresence>
    </div>
  )
}
