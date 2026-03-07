import React from 'react';
import { useTheme } from '../../context/ThemeContext';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 'md', className = '' }) => {
  const { theme } = useTheme();
  
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-16 h-16'
  };

  return (
    <img 
      src={theme === 'dark' ? '/ابيض.svg' : '/ازرق.svg'} 
      alt="شعار عربي مع إنجليزي" 
      className={`${sizeClasses[size]} ${className}`}
    />
  );
};

export default Logo;