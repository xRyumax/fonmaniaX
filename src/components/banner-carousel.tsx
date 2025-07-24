"use client"
import { useCallback, useEffect, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function BannerCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ 
    loop: true
  })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const banners = [
    {
      id: 1,
      title: "iPhone 15 Pro Max",
      subtitle: "¡AHORA CON 50% DE DESCUENTO!",
      description: "Por 12 meses sin intereses",
      price: "S/ 2,199",
      originalPrice: "S/ 4,399",
      image: "/cat_1.png",
      bgColor: "from-blue-600 to-purple-700",
      textColor: "text-white"
    },
    {
      id: 2,
      title: "Samsung Galaxy S24 Ultra",
      subtitle: "NUEVA GENERACIÓN DISPONIBLE",
      description: "Con cámara de 200MP y S Pen incluido",
      price: "S/ 3,299",
      originalPrice: "S/ 3,899",
      image: "/cat_2.png",
      bgColor: "from-gray-800 to-black",
      textColor: "text-white"
    },
    {
      id: 3,
      title: "Xiaomi 14 Pro",
      subtitle: "TECNOLOGÍA LEICA",
      description: "Fotografía profesional al alcance de todos",
      price: "S/ 1,899",
      originalPrice: "S/ 2,299",
      image: "/cat_3.png",
      bgColor: "from-orange-500 to-red-600",
      textColor: "text-white"
    },
    {
      id: 4,
      title: "CLARO Chip Postpago",
      subtitle: "INTERNET ILIMITADO 4G",
      description: "Solo por S/ 39.90 al mes",
      price: "S/ 39.90",
      originalPrice: "S/ 59.90",
      image: "/Fon.png",
      bgColor: "from-red-500 to-pink-600",
      textColor: "text-white"
    }
  ]

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev()
  }, [emblaApi])

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext()
  }, [emblaApi])

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    
    // Auto-scroll
    const autoScroll = setInterval(() => {
      emblaApi.scrollNext()
    }, 5000)

    return () => {
      clearInterval(autoScroll)
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi, onSelect])

  return (
    <motion.section 
      className="relative mx-4 mb-8 rounded-xl overflow-hidden shadow-2xl"
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="embla" ref={emblaRef}>
        <div className="embla__container flex">
          {banners.map((banner, index) => (
            <motion.div
              key={banner.id}
              className={`embla__slide flex-[0_0_100%] min-w-0 relative bg-gradient-to-r ${banner.bgColor} ${banner.textColor}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: selectedIndex === index ? 1 : 0.7 }}
              transition={{ duration: 0.5 }}
            >
              <div className="container mx-auto px-6 py-12 lg:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                  {/* Content */}
                  <motion.div 
                    className="space-y-6"
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  >
                    <motion.div
                      className="inline-block bg-[#FDBD24] text-[#7100E4] px-4 py-2 rounded-full text-sm font-bold"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      ¡OFERTA LIMITADA!
                    </motion.div>
                    
                    <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                      {banner.title}
                    </h1>
                    
                    <motion.h2 
                      className="text-xl lg:text-2xl font-semibold opacity-90"
                      animate={{ 
                        textShadow: [
                          '0 0 10px rgba(253, 189, 36, 0.5)',
                          '0 0 20px rgba(253, 189, 36, 0.8)',
                          '0 0 10px rgba(253, 189, 36, 0.5)'
                        ]
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {banner.subtitle}
                    </motion.h2>
                    
                    <p className="text-lg opacity-80">
                      {banner.description}
                    </p>
                    
                    <div className="flex items-center gap-4">
                      <motion.div 
                        className="text-4xl lg:text-5xl font-bold text-[#FDBD24]"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        {banner.price}
                      </motion.div>
                      <div className="text-xl opacity-60 line-through">
                        {banner.originalPrice}
                      </div>
                    </div>
                    
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Button className="bg-[#FDBD24] text-[#7100E4] font-bold py-3 px-8 rounded-full text-lg hover:bg-white hover:text-[#7100E4] transition-all duration-300 shadow-lg hover:shadow-xl">
                        ¡Lo quiero ahora!
                      </Button>
                    </motion.div>
                  </motion.div>
                  
                  {/* Image */}
                  <motion.div 
                    className="flex justify-center lg:justify-end"
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                  >
                    <motion.div
                      className="relative"
                      animate={{ 
                        y: [0, -20, 0],
                        rotate: [0, 5, -5, 0]
                      }}
                      transition={{ 
                        duration: 6,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    >
                      <motion.img
                        src={banner.image}
                        alt={banner.title}
                        className="w-64 h-64 lg:w-80 lg:h-80 object-contain drop-shadow-2xl"
                        whileHover={{ scale: 1.1, rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      />
                      
                      {/* Floating elements */}
                      <motion.div
                        className="absolute -top-4 -right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full"
                        animate={{ 
                          scale: [1, 1.2, 1],
                          rotate: [0, 10, -10, 0]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        -50%
                      </motion.div>
                    </motion.div>
                  </motion.div>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full"></div>
                <div className="absolute bottom-10 right-10 w-16 h-16 bg-[#FDBD24] rounded-full"></div>
                <div className="absolute top-1/2 left-1/4 w-8 h-8 bg-white rounded-full"></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Navigation Buttons */}
      <motion.button
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300"
        onClick={scrollPrev}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronLeft className="w-6 h-6" />
      </motion.button>
      
      <motion.button
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all duration-300"
        onClick={scrollNext}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <ChevronRight className="w-6 h-6" />
      </motion.button>
      
      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {banners.map((_, index) => (
          <motion.button
            key={index}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              selectedIndex === index ? 'bg-[#FDBD24]' : 'bg-white/50'
            }`}
            onClick={() => emblaApi?.scrollTo(index)}
            whileHover={{ scale: 1.2 }}
            animate={{ 
              scale: selectedIndex === index ? 1.2 : 1,
              opacity: selectedIndex === index ? 1 : 0.7
            }}
          />
        ))}
      </div>
    </motion.section>
  )
}
