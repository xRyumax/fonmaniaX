"use client"
import { MapPin, Calendar, Phone, Mail, Facebook, Twitter, Instagram, Linkedin } from "lucide-react"
import { motion } from "framer-motion"

export function Footer() {
  const socialIcons = [
    { Icon: Facebook, href: "#", label: "Facebook" },
    { Icon: Twitter, href: "#", label: "Twitter" },
    { Icon: Instagram, href: "#", label: "Instagram" },
    { Icon: Linkedin, href: "#", label: "LinkedIn" }
  ];

  return (
    <motion.footer 
      className="bg-gradient-to-br from-black via-gray-900 to-black text-white py-10 px-4 mt-4 relative overflow-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <motion.img
          src="/cat_3.png"
          alt="Background cat"
          className="absolute top-10 right-10 w-32 h-32 opacity-20"
          animate={{
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center md:text-left">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <motion.a 
              href="#" 
              className="flex items-center justify-center md:justify-start gap-3 mb-4"
              whileHover={{ scale: 1.05 }}
            >
              <motion.img
                src="/logo_footer.png"
                alt="Fonmania Footer Logo"
                className="h-12 w-auto"
                animate={{
                  filter: [
                    'drop-shadow(0 0 10px rgba(253, 189, 36, 0.3))',
                    'drop-shadow(0 0 20px rgba(253, 189, 36, 0.6))',
                    'drop-shadow(0 0 10px rgba(253, 189, 36, 0.3))'
                  ]
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              <div className="flex flex-col">
                <span className="text-xl font-bold text-white">Fonmania</span>
                <span className="text-sm text-[#FDBD24] font-medium">Móvil</span>
              </div>
            </motion.a>
            <motion.p 
              className="text-sm text-gray-400 leading-relaxed mb-4"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              viewport={{ once: true }}
            >
              Especialistas en tecnología con más de 3 años de experiencia. Tu dispositivo en las mejores manos
              profesionales.
            </motion.p>
            <div className="flex justify-center md:justify-start space-x-4">
              {socialIcons.map((social, index) => {
                const { Icon, href, label } = social;
                return (
                  <motion.a
                    key={label}
                    href={href}
                    className="text-gray-400 hover:text-[#FDBD24] transition-colors duration-300"
                    whileHover={{ 
                      scale: 1.2, 
                      rotate: 360,
                      transition: { duration: 0.3 }
                    }}
                    whileTap={{ scale: 0.9 }}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    viewport={{ once: true }}
                  >
                    <Icon className="h-6 w-6" />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <motion.h3 
              className="text-xl text-[#FDBD24] font-semibold mb-4"
              animate={{
                textShadow: [
                  '0 0 10px rgba(253, 189, 36, 0.5)',
                  '0 0 20px rgba(253, 189, 36, 0.8)',
                  '0 0 10px rgba(253, 189, 36, 0.5)'
                ]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              Navegación
            </motion.h3>
            <ul className="space-y-2 text-gray-300">
              {["Inicio", "Tienda", "Servicio Técnico", "Nosotros"].map((item, index) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <motion.a 
                    href="#" 
                    className="hover:text-white transition duration-200 inline-block"
                    whileHover={{ 
                      x: 5,
                      color: "#FDBD24",
                      transition: { duration: 0.2 }
                    }}
                  >
                    {item}
                  </motion.a>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Schedule */}
          <div>
            <h3 className="text-xl text-[#FDBD24] font-semibold mb-4">Horario de Atención</h3>
            <div className="space-y-3 text-gray-300">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Calendar className="h-5 w-5" />
                <div>
                  <p className="font-semibold">Lunes a Viernes</p>
                  <p className="text-sm">9:00 am - 8:00 pm</p>
                </div>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Calendar className="h-5 w-5" />
                <div>
                  <p className="font-semibold">Sábado a Domingo</p>
                  <p className="text-sm">9:00 am - 6:00 pm</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xl text-[#FDBD24] font-semibold mb-4">Contacto</h3>
            <div className="space-y-2 text-gray-300 text-sm">
              <p className="flex items-center justify-center md:justify-start gap-2">
                <MapPin className="h-4 w-4" />
                Av. Elias Aguirre 304 - 306 Interior A2
              </p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <MapPin className="h-4 w-4" />
                Av. Elias Aguirre 320 Tienda 4
              </p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <Phone className="h-4 w-4" />
                <a
                  href="https://wa.me/+14155238886"
                  target="_blank"
                  className="hover:text-white transition duration-200"
                  rel="noreferrer"
                >
                  +1 (415) 523-8886
                </a>
              </p>
              <p className="text-gray-500 text-xs">(Click para Whatsapp)</p>
              <p className="flex items-center justify-center md:justify-start gap-2">
                <Mail className="h-4 w-4" />
                info@fonmaniamovil.com
              </p>
            </div>
          </div>
        </div>

        <motion.div 
          className="border-t border-gray-700 mt-8 pt-6 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          viewport={{ once: true }}
        >
          <motion.p 
            className="text-sm text-gray-500"
            animate={{
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            &copy; 2025 Fonmania Móvil. Todos los derechos reservados.
          </motion.p>
        </motion.div>
      </div>
    </motion.footer>
  )
}
