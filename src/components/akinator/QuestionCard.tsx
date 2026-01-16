"use client"

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { type Question, type Answer, mascotInfo } from './questions'

type Props = {
  question: Question
  onAnswer: (answer: Answer | Answer[]) => void
  questionNumber: number
  totalQuestions: number
}

export function QuestionCard({ question, onAnswer, questionNumber, totalQuestions }: Props) {
  const mascot = mascotInfo[question.mascot]
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<string[]>([])
  
  // Detectar si es pregunta de checkbox
  const isCheckboxQuestion = question.options.some(opt => opt.isCheckbox)
  
  // Resetear checkboxes cuando cambia la pregunta
  useEffect(() => {
    setSelectedCheckboxes([])
  }, [question.id])
  
  const handleCheckboxChange = (value: string, checked: boolean) => {
    if (checked) {
      setSelectedCheckboxes(prev => [...prev, value])
    } else {
      setSelectedCheckboxes(prev => prev.filter(v => v !== value))
    }
  }
  
  const handleCheckboxSubmit = () => {
    if (selectedCheckboxes.length === 0) {
      onAnswer(question.skipOption)
    } else {
      const selectedAnswers = question.options.filter(opt => 
        selectedCheckboxes.includes(opt.value)
      )
      onAnswer(selectedAnswers)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ duration: 0.4 }}
      className="w-full"
    >
      {/* Mascot Header */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-center mb-8"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="mb-4 flex justify-center"
        >
          {mascot.video ? (
            <video
              src={mascot.video}
              autoPlay
              loop
              muted
              playsInline
              className="h-40 w-40 rounded-2xl shadow-xl object-cover bg-black/20"
            />
          ) : (
            <div className="text-8xl">{mascot.emoji}</div>
          )}
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">
          {mascot.name} - {mascot.tone}
        </h2>
        <p className="text-purple-200">
          Pregunta {questionNumber} de {totalQuestions}
        </p>
      </motion.div>

      {/* Question Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className={`bg-gradient-to-br ${mascot.color} p-8 rounded-3xl shadow-2xl mb-6`}
      >
        <h3 className="text-2xl md:text-3xl font-bold text-white text-center mb-8">
          {question.text}
        </h3>

        {/* Options */}
        <div className="space-y-4">
          {isCheckboxQuestion ? (
            // Checkbox multiple selection
            <>
              {question.options.map((option, index) => (
                <motion.div
                  key={option.value}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="flex items-center space-x-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 border-2 border-white/40 hover:border-white/60 p-4 rounded-xl transition-all duration-300 cursor-pointer"
                  onClick={(e) => {
                    // Evitar toggles si el click proviene de un botón (incluye hijos)
                    const target = e.target as HTMLElement
                    if (target.closest('button')) return
                    const isChecked = selectedCheckboxes.includes(option.value)
                    handleCheckboxChange(option.value, !isChecked)
                  }}
                >
                  <Checkbox
                    id={option.value}
                    checked={selectedCheckboxes.includes(option.value)}
                    onCheckedChange={(checked) => {
                      // Radix entrega boolean | 'indeterminate' -> normalizamos a booleano estricto
                      const isTrue = checked === true
                      handleCheckboxChange(option.value, isTrue)
                    }}
                    className="border-white data-[state=checked]:bg-white data-[state=checked]:text-purple-600"
                  />
                  <label
                    htmlFor={option.value}
                    className="text-white font-semibold text-base cursor-pointer flex-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {option.label}
                  </label>
                </motion.div>
              ))}
              
              {/* Submit button for checkboxes */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + question.options.length * 0.1 }}
              >
                <Button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    if (selectedCheckboxes.length === 0) return
                    handleCheckboxSubmit()
                  }}
                  disabled={selectedCheckboxes.length === 0}
                  className="w-full bg-white hover:bg-white/90 text-purple-600 font-bold text-lg py-6 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 pointer-events-auto relative z-10"
                >
                  Continuar ({selectedCheckboxes.length} seleccionada{selectedCheckboxes.length !== 1 ? 's' : ''})
                </Button>
              </motion.div>
            </>
          ) : (
            // Single selection buttons
            question.options.map((option, index) => (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
              >
                <Button
                  onClick={() => onAnswer(option)}
                  className="w-full bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white border-2 border-white/40 hover:border-white/60 text-lg py-6 rounded-xl transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <span className="font-semibold">{option.label}</span>
                </Button>
              </motion.div>
            ))
          )}

          {/* Skip Option */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + question.options.length * 0.1 }}
          >
            <Button
              onClick={() => onAnswer(question.skipOption)}
              variant="ghost"
              className="w-full text-white/80 hover:text-white hover:bg-white/10 text-base py-4 rounded-xl"
            >
              {question.skipOption.label}
            </Button>
          </motion.div>
        </div>
      </motion.div>

      {/* Mascot Transition Hint */}
      {questionNumber < totalQuestions && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-purple-200 text-sm"
        >
          {questionNumber === 1 && "¡Genial! Ahora Nia quiere saber sobre tus apps favoritas 🐱"}
          {questionNumber === 2 && "Max te ayudará con el presupuesto 🐶"}
          {questionNumber === 3 && "Fon analizará tus necesidades técnicas 🦊"}
        </motion.p>
      )}
    </motion.div>
  )
}
