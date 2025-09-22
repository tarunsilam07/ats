import React, { useEffect, useState } from 'react';

interface SpeedometerProps {
  targetScore: number;
  maxScore?: number;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const Speedometer: React.FC<SpeedometerProps> = ({ 
  targetScore, 
  maxScore = 100, 
  size = 'lg',
  animated = true
}) => {
  const [currentScore, setCurrentScore] = useState(0);
  
  useEffect(() => {
    if (!animated) {
      setCurrentScore(targetScore);
      return;
    }

    const duration = 2000; // 2 seconds
    const steps = 60;
    const increment = targetScore / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setCurrentScore(Math.min(increment * step, targetScore));
      
      if (step >= steps) {
        clearInterval(timer);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [targetScore, animated]);

  const percentage = Math.min((currentScore / maxScore) * 100, 100);
  const rotation = (percentage / 100) * 180 - 90; // -90 to 90 degrees

  const sizeClasses = {
    sm: 'w-24 h-12',
    md: 'w-32 h-16', 
    lg: 'w-40 h-20'
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'hsl(var(--success))';
    if (score >= 70) return 'hsl(var(--warning))';
    return 'hsl(var(--destructive))';
  };

  return (
    <div className={`relative ${sizeClasses[size]} flex items-end justify-center`}>
      {/* Speedometer Arc */}
      <svg className="w-full h-full" viewBox="0 0 200 100">
        {/* Background Arc */}
        <path
          d="M 20 80 A 80 80 0 0 1 180 80"
          stroke="hsl(var(--muted))"
          strokeWidth="8"
          fill="none"
          className="opacity-20"
        />
        
        {/* Progress Arc */}
        <path
          d="M 20 80 A 80 80 0 0 1 180 80"
          stroke={getScoreColor(currentScore)}
          strokeWidth="8"
          fill="none"
          strokeDasharray="251.2"
          strokeDashoffset={251.2 - (percentage / 100) * 251.2}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          style={{
            filter: `drop-shadow(0 0 8px ${getScoreColor(currentScore)}60)`
          }}
        />
        
        {/* Needle */}
        <g transform="translate(100, 80)">
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="-60"
            stroke={getScoreColor(currentScore)}
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${rotation})`}
            className="transition-transform duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 6px ${getScoreColor(currentScore)}80)`
            }}
          />
          {/* Needle Center */}
          <circle
            cx="0"
            cy="0"
            r="6"
            fill={getScoreColor(currentScore)}
            className="transition-colors duration-1000"
          />
        </g>
        
        {/* Score Markers */}
        {[0, 25, 50, 75, 100].map((mark) => {
          const angle = (mark / 100) * 180 - 90;
          const x1 = 100 + Math.cos((angle * Math.PI) / 180) * 70;
          const y1 = 80 + Math.sin((angle * Math.PI) / 180) * 70;
          const x2 = 100 + Math.cos((angle * Math.PI) / 180) * 75;
          const y2 = 80 + Math.sin((angle * Math.PI) / 180) * 75;
          
          return (
            <line
              key={mark}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="hsl(var(--muted-foreground))"
              strokeWidth="2"
              className="opacity-60"
            />
          );
        })}
      </svg>
      
      {/* Score Display */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 text-center">
        <div className="text-2xl font-bold" style={{ color: getScoreColor(currentScore) }}>
          {Math.round(currentScore)}
        </div>
        <div className="text-xs text-muted-foreground font-medium">
          ATS Score
        </div>
      </div>
    </div>
  );
};