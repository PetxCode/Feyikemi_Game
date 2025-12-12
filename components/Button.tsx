import React from 'react';
import { soundService } from '../services/soundService';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  fullWidth = false,
  className = '',
  onClick,
  onMouseEnter,
  ...props 
}) => {
  // WinUI Style: Subtle borders, inner shadows, smooth transitions
  const baseStyle = "inline-flex items-center justify-center font-bold rounded-xl transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:pointer-events-none border";
  
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-500 text-white border-white/10 shadow-[0_0_15px_rgba(79,70,229,0.3)]",
    secondary: "bg-white/5 hover:bg-white/10 text-white border-white/10 backdrop-blur-sm",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white border-white/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]",
    danger: "bg-rose-600 hover:bg-rose-500 text-white border-white/10 shadow-[0_0_15px_rgba(225,29,72,0.3)]",
    ghost: "bg-transparent hover:bg-white/5 text-slate-300 border-transparent",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-6 py-2.5 text-base",
    lg: "px-8 py-4 text-xl",
  };

  const widthClass = fullWidth ? 'w-full' : '';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundService.playClick();
    if (onClick) onClick(e);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
    soundService.playHover();
    if (onMouseEnter) onMouseEnter(e);
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;