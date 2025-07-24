"use client"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"

export function HeroSection() {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="relative bg-[#7100E4] text-white py-16 lg:py-24 px-4 text-center overflow-hidden rounded-lg mx-4 shadow-xl"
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
      
      {/* Floating cat images */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[
          { src: '/cat_1.png', left: '10%', delay: 0 },
          { src: '/cat_2.png', left: '20%', delay: 0.5 },
          { src: '/cat_3.png', left: '70%', delay: 1 },
          { src: '/Fon.png', left: '80%', delay: 1.5 },
          { src: '/Max.png', left: '50%', delay: 2 },
          { src: '/Nia.png', left: '90%', delay: 2.5 }
        ].map((cat, i) => (
          <motion.img
            key={i}
            src={cat.src}
            alt={`Floating cat ${i + 1}`}
            className="absolute w-8 h-8 lg:w-12 lg:h-12 opacity-20"
            animate={{
              y: [-20, -120, -20],
              x: [0, (i % 2 === 0 ? 30 : -30), 0],
              rotate: [0, 360, 0],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 8 + i,
              repeat: Infinity,
              delay: cat.delay,
              ease: "easeInOut"
            }}
            style={{
              left: cat.left,
              top: '100%'
            }}
          />
        ))}
      </div>

      <div className="relative container mx-auto z-10">
        <div className="flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-8">
          {/* Left floating cat */}
          <motion.div 
            className="w-24 h-24 lg:w-32 lg:h-32 bg-[#FDBD24] rounded-full flex items-center justify-center shadow-2xl overflow-hidden"
            animate={{
              y: [0, -10, 0],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            whileHover={{ 
              scale: 1.1,
              rotate: 360,
              transition: { duration: 0.5 }
            }}
          >
            <motion.img
              src="/cat_1.png"
              alt="Fonmania Cat 1"
              className="w-16 h-16 lg:w-24 lg:h-24 object-contain"
              animate={{
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
          </motion.div>

          <div className="flex-grow max-w-4xl">
            {/* Title Images */}
            <motion.div
              className="flex flex-col items-center gap-4 mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.img
                src="/titulo_1.png"
                alt="Mi Celu al Crédito"
                className="h-16 md:h-20 lg:h-24 w-auto"
                animate={{
                  scale: [1, 1.05, 1],
                  filter: [
                    'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))',
                    'drop-shadow(0 0 20px rgba(253, 189, 36, 0.8))',
                    'drop-shadow(0 0 10px rgba(253, 189, 36, 0.5))'
                  ]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <motion.img
                src="/titulo_2.png"
                alt="aquí en Fonmania"
                className="h-12 md:h-14 lg:h-16 w-auto"
                animate={{
                  scale: [1, 1.08, 1],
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
              className="text-lg md:text-xl lg:text-2xl mb-8 font-light max-w-3xl mx-auto text-white/90"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              Financia la tecnología que necesitas con las mejores condiciones.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button className="bg-[#FDBD24] text-[#7100E4] font-bold py-3 px-8 rounded-full text-lg hover:bg-white hover:text-[#7100E4] transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1">
                Solicitar Crédito 
                <motion.div
                  className="inline-block ml-2"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5" />
                </motion.div>
              </Button>
            </motion.div>
          </div>

          {/* Right floating cat */}
          <motion.div 
            className="w-24 h-24 lg:w-32 lg:h-32 bg-[#FDBD24] rounded-full flex items-center justify-center shadow-2xl overflow-hidden"
            animate={{
              y: [0, -15, 0],
              rotate: [0, -5, 5, 0]
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
            whileHover={{ 
              scale: 1.1,
              rotate: -360,
              transition: { duration: 0.5 }
            }}
          >
            <motion.img
              src="/cat_2.png"
              alt="Fonmania Cat 2"
              className="w-16 h-16 lg:w-24 lg:h-24 object-contain"
              animate={{
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5
              }}
            />
          </motion.div>
        </div>
      </div>
    </motion.section>
  )
}
