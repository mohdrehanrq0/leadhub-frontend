'use client';
import React from 'react';

type IProps = {
  className?: string;
  height?: string;
  width?: string;
  color?: string;
};

/** LeadHub conversation mark. */
const GetLogo = ({ className = '', height = '32', width = '32', color = '#FFFFFF' }: IProps) => {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="3 3 34 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        fill={color}
        d="M7 10a3 3 0 016 0v15h11l-7 7v-1h-3a7 7 0 01-7-7zM33 30a3 3 0 01-6 0V15H16l7-7v1h3a7 7 0 017 7z"
      />
      <circle cx="20" cy="20" r="3" fill={color} />
    </svg>
  );
};

export default GetLogo;
