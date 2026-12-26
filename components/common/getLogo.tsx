'use client';
import React from 'react';

type IProps = {
  className?: string;
  height?: string;
  width?: string;
  color?: string;
};

/** GrowSeeker growth mark. */
const GetLogo = ({ className = '', height = '32', width = '32', color = '#FFFFFF' }: IProps) => {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path fill={color} d="M128 51A58 58 0 1 0 126 137V97H103V123A35 35 0 1 1 112 67Z"/>
      <path fill={color} d="M69 104L86 87H117L131 73L123 65L153 62L150 92L142 84L122 104Z"/>
    </svg>
  );
};

export default GetLogo;
