import React from 'react';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  showPercentage?: boolean;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 8,
  showPercentage = false,
  className = '',
}) => {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  
  const getProgressColor = (progress: number): string => {
    if (progress === 100) return '#10b981'; // green
    if (progress >= 75) return '#3b82f6'; // blue
    if (progress >= 50) return '#f59e0b'; // amber
    if (progress >= 25) return '#ef4444'; // red
    return '#e5e7eb'; // gray
  };

  return (
    <div className={`progress-container ${className}`}>
      <div
        className="progress-bar"
        style={{
          height: `${height}px`,
          backgroundColor: '#e5e7eb',
          borderRadius: `${height / 2}px`,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <div
          className="progress-fill"
          style={{
            width: `${clampedProgress}%`,
            height: '100%',
            backgroundColor: getProgressColor(clampedProgress),
            borderRadius: `${height / 2}px`,
            transition: 'width 0.3s ease, background-color 0.3s ease',
          }}
        />
      </div>
      {showPercentage && (
        <span className="progress-text" style={{ fontSize: '0.75rem', color: '#6b7280', marginLeft: '0.5rem' }}>
          {Math.round(clampedProgress)}%
        </span>
      )}
    </div>
  );
};

export default ProgressBar;
