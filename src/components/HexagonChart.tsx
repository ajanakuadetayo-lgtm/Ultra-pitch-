import React from 'react';
import { PlayerAttributes } from '../types';

interface HexagonChartProps {
  attributes: PlayerAttributes;
  size?: number;
}

export const HexagonChart: React.FC<HexagonChartProps> = ({ attributes, size = 150 }) => {
  const center = size / 2;
  const radius = size / 2 - 10;
  
  // Define the 6 axes
  const axes = [
    { label: 'PAC', value: attributes.speed },
    { label: 'SHO', value: attributes.finishing },
    { label: 'PAS', value: attributes.passing },
    { label: 'DRI', value: attributes.dribbling },
    { label: 'DEF', value: attributes.defending },
    { label: 'PHY', value: attributes.physical },
  ];

  const getPoint = (value: number, angle: number) => {
    const normalizedValue = value / 100;
    const r = radius * normalizedValue;
    const x = center + r * Math.cos(angle - Math.PI / 2);
    const y = center + r * Math.sin(angle - Math.PI / 2);
    return `${x},${y}`;
  };

  const polygonPoints = axes.map((axis, i) => {
    const angle = (Math.PI * 2 * i) / 6;
    return getPoint(axis.value, angle);
  }).join(' ');

  const backgroundPolygons = [100, 80, 60, 40, 20].map(val => 
    axes.map((_, i) => getPoint(val, (Math.PI * 2 * i) / 6)).join(' ')
  );

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible">
        {/* Background webs */}
        {backgroundPolygons.map((points, i) => (
          <polygon key={i} points={points} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        ))}
        
        {/* Axes lines */}
        {axes.map((_, i) => {
          const angle = (Math.PI * 2 * i) / 6;
          const endPoint = getPoint(100, angle);
          return (
            <line 
              key={i} 
              x1={center} y1={center} 
              x2={endPoint.split(',')[0]} y2={endPoint.split(',')[1]} 
              stroke="rgba(255,255,255,0.1)" strokeWidth="1" 
            />
          );
        })}

        {/* Data polygon */}
        <polygon 
          points={polygonPoints} 
          fill="rgba(0, 255, 128, 0.4)" 
          stroke="rgba(0, 255, 128, 0.8)" 
          strokeWidth="2" 
        />
      </svg>
      
      {/* Labels */}
      {axes.map((axis, i) => {
        const angle = (Math.PI * 2 * i) / 6;
        const x = center + (radius + 15) * Math.cos(angle - Math.PI / 2);
        const y = center + (radius + 15) * Math.sin(angle - Math.PI / 2);
        return (
          <div 
            key={i} 
            className="absolute text-[10px] font-mono text-white/70 font-bold"
            style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
          >
            {axis.label}
          </div>
        );
      })}
    </div>
  );
};
