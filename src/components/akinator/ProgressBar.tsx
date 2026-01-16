"use client"

import { motion } from 'framer-motion'

type Props = {
  progress: number
  currentStep: number
  totalSteps: number
}

export function ProgressBar({ progress, currentStep, totalSteps }: Props) {
  const icons = ['🐶', '🐱', '🦊']
  const filledIcons = Math.floor((progress / 100) * icons.length)

  return (
    <div className="mb-8">
      {/* Progress Bar */}
      <div className="bg-white/20 backdrop-blur-sm rounded-full h-4 overflow-hidden mb-4">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-[#FDBD24] via-yellow-400 to-[#FDBD24] rounded-full"
        />
      </div>

      {/* Icons Progress */}
      <div className="flex justify-between items-center">
        {icons.map((icon, index) => (
          <motion.div
            key={index}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{
              scale: index < filledIcons ? 1.2 : 0.8,
              opacity: index < filledIcons ? 1 : 0.5
            }}
            transition={{ duration: 0.3 }}
            className={`text-4xl ${index < filledIcons ? 'filter drop-shadow-lg' : 'grayscale'}`}
          >
            {icon}
          </motion.div>
        ))}
      </div>

      {/* Step Counter */}
      <div className="text-center mt-4">
        <motion.p
          key={currentStep}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-white font-semibold text-lg"
        >
          {Math.round(progress)}% Completado
        </motion.p>
      </div>
    </div>
  )
}
