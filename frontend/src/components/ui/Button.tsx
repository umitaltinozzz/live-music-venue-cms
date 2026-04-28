import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

// Framer Motion buton props'larÄ± iÃ§in doÄŸru tip tanÄ±mlamasÄ±
interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'baroque';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-lg transition-all duration-300 font-medium";
  
  const variantStyles = {
    primary: "bg-accent text-white hover:bg-accent/90",
    secondary: "bg-secondary text-white hover:bg-secondary/90",
    outline: "bg-transparent border border-accent text-accent hover:bg-accent/10",
    baroque: "bg-gradient-to-b from-[#A97142] to-[#F7E27C] text-[#331800] border-2 border-[#F7E27C]/80 shadow-[0_0_10px_rgba(247,226,124,0.3),inset_0_0_10px_rgba(247,226,124,0.2)] hover:shadow-[0_0_15px_rgba(247,226,124,0.5),inset_0_0_15px_rgba(247,226,124,0.3)] font-serif tracking-wide relative overflow-hidden",
  };
  
  const sizeStyles = {
    sm: "text-sm px-4 py-2",
    md: "text-base px-6 py-2.5",
    lg: "text-lg px-8 py-3",
  };
  
  const buttonStyles = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;
  
  // Barok buton iÃ§in Ã¶zel render
  if (variant === 'baroque') {
    return (
      <motion.button
        className={`${buttonStyles} relative`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.3 }}
        {...props}
      >
        {/* SÃ¼slÃ¼ kÃ¶ÅŸe detaylarÄ± */}
        <span className="absolute top-0 left-0 w-2 h-2 border-t border-l border-[#F7E27C]"></span>
        <span className="absolute top-0 right-0 w-2 h-2 border-t border-r border-[#F7E27C]"></span>
        <span className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-[#F7E27C]"></span>
        <span className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-[#F7E27C]"></span>
        
        {/* Ä°Ã§ iÃ§eriÄŸi derinlik etkisiyle */}
        <span className="relative z-10 bg-gradient-to-b from-transparent to-[rgba(0,0,0,0.1)] px-1 py-0.5">
          {children}
        </span>
        
        {/* Kabartma efekti */}
        <span className="absolute inset-1 bg-gradient-to-t from-[#A97142]/50 to-[#F7E27C]/50 blur-[1px] -z-10"></span>
      </motion.button>
    );
  }
  
  return (
    <motion.button
      className={buttonStyles}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.2 }}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button; 
