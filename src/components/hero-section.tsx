"use client"
import { motion } from "framer-motion"

export function HeroSection() {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="relative bg-[#7100E4] text-white py-20 lg:py-28 px-0 text-center overflow-hidden rounded-none mx-0 shadow-none w-full"
    >
      {/* Animated background gradient */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-r from-[#7100E4] via-purple-600 to-[#7100E4] opacity-90"
        animate={{
          backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear"
        }}
        style={{ backgroundSize: '200% 200%' }}
      />
      
      <div className="relative w-full z-10">
        {/* Video (1.mp4) above the logo, centered */}
        <motion.div 
          className="absolute left-1/2 -translate-x-1/2 -top-14 md:-top-16 w-36 h-36 md:w-40 md:h-40 bg-[#FDBD24] rounded-full flex items-center justify-center shadow-2xl overflow-hidden"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <video
            src="/1.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="flex flex-col items-center justify-center gap-8">
          {/* Title Images */}
          <motion.div
            className="flex flex-col items-center gap-4 mt-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <motion.img
              src="/titulo_2.png"
              alt="aquí en Fonmania"
              className="h-24 md:h-32 lg:h-40 w-auto"
              animate={{
                scale: [1, 1.06, 1],
                filter: [
                  'drop-shadow(0 0 15px rgba(113, 0, 228, 0.5))',
                  'drop-shadow(0 0 25px rgba(113, 0, 228, 0.8))',
                  'drop-shadow(0 0 15px rgba(113, 0, 228, 0.5))'
                ]
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            />
          </motion.div>
          
          <motion.p 
            className="text-xl md:text-2xl lg:text-3xl font-light max-w-4xl mx-auto text-white/90"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            LLevate tu nuevo celu a comodas cuotitas.
          </motion.p>
          
          {/* Action buttons inside banner */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <motion.a
              href="/catalogo-celulares"
              className="bg-white/10 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold text-base border border-white/20 hover:bg-white/20 transition-colors"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              📱 Catálogo de Celulares
            </motion.a>

            <motion.a
              href="/michiofertas"
              className="bg-[#FDBD24] text-[#5d00bb] px-6 py-3 rounded-full font-semibold text-base shadow-lg hover:bg-[#ffcf4f] transition-colors"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              ⭐ Michiofertas
            </motion.a>

            <motion.a
              href="/tu-celular-deseado"
              className="bg-white text-[#7100E4] px-6 py-3 rounded-full font-semibold text-base shadow-lg hover:bg-gray-50 transition-colors"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              💜 Tu Celular Deseado
            </motion.a>

            <motion.a
              href="/celular-a-cuotas"
              className="bg-white/10 backdrop-blur-sm text-white px-6 py-3 rounded-full font-semibold text-base border border-white/20 hover:bg-white/20 transition-colors"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              💳 Celular a Cuotas
            </motion.a>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
