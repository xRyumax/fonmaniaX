"use client"
import { Wrench, ThumbsUp, Clock, Award, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { motion } from "framer-motion"

export function StatsSection() {
  const stats = [
    { icon: Wrench, number: "8000+", label: "Celulares Vendidos" },
    { icon: ThumbsUp, number: "98%", label: "Clientes Satisfechos" },
    { icon: Clock, number: "24h", label: "Entrega Rápida" },
    { icon: Award, number: "5 años", label: "En el Mercado" },
  ]

  return (
    <motion.section 
      className="py-16 px-4 bg-white rounded-lg mx-4 shadow-md"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      <div className="container mx-auto text-center">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ 
                  scale: 1.05,
                  y: -5,
                  transition: { duration: 0.2 }
                }}
              >
                <Card className="border-gray-200 hover:shadow-xl transition-all duration-300 hover:border-[#7100E4]/30 bg-gradient-to-br from-white to-gray-50">
                  <CardContent className="p-6">
                    <motion.div
                      animate={{
                        rotate: [0, 10, -10, 0],
                        scale: [1, 1.1, 1]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.5
                      }}
                    >
                      <IconComponent className="h-12 w-12 text-[#7100E4] mx-auto mb-4" />
                    </motion.div>
                    
                    <motion.p 
                      className="text-3xl font-bold text-black mb-2"
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 200,
                        delay: 0.3 + index * 0.1 
                      }}
                      viewport={{ once: true }}
                    >
                      {stat.number}
                    </motion.p>
                    
                    <motion.p 
                      className="text-gray-600"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      viewport={{ once: true }}
                    >
                      {stat.label}
                    </motion.p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <motion.h2 
          className="text-3xl lg:text-5xl font-bold text-black mb-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          Los mejores <span className="text-[#7100E4]">celulares</span> al mejor precio{" "}
          <motion.span 
            className="text-[#FDBD24] inline-block text-2xl lg:text-4xl"
            animate={{
              rotate: [12, 25, 12],
              scale: [1, 1.2, 1]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            💰
          </motion.span>
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button className="bg-gradient-to-r from-[#7100E4] to-purple-600 text-white font-bold py-3 px-8 rounded-full text-lg hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:-translate-y-1">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="inline-block mr-2"
            >
              <Star className="h-5 w-5" />
            </motion.div>
            Productos Destacados
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear", delay: 2 }}
              className="inline-block ml-2"
            >
              <Star className="h-5 w-5" />
            </motion.div>
          </Button>
        </motion.div>
      </div>
    </motion.section>
  )
}
