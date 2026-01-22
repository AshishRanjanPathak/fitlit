import React from 'react';

const Ring = ({ progress, color, radius, stroke }) => {
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <circle
      stroke={color}
      fill="transparent"
      strokeWidth={stroke}
      strokeDasharray={circumference + ' ' + circumference}
      style={{ strokeDashoffset }}
      strokeLinecap="round"
      r={normalizedRadius}
      cx={radius}
      cy={radius}
    />
  );
};

export const ActivityRings = ({ moveProgress, exerciseProgress, standProgress }) => {
  const rings = [
    { progress: moveProgress, color: '#FF007A', radius: 80, stroke: 12 },
    { progress: exerciseProgress, color: '#AAFF00', radius: 62, stroke: 12 },
    { progress: standProgress, color: '#00C4FF', radius: 44, stroke: 12 },
  ];

  return (
    <div className="relative w-40 h-40">
      {rings.map((ring, index) => (
        <svg
          key={index}
          height={ring.radius * 2}
          width={ring.radius * 2}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform -rotate-90"
        >
          <circle
            stroke="#222222"
            fill="transparent"
            strokeWidth={ring.stroke}
            r={ring.radius - ring.stroke * 2}
            cx={ring.radius}
            cy={ring.radius}
          />
          <Ring {...ring} />
        </svg>
      ))}
    </div>
  );
};