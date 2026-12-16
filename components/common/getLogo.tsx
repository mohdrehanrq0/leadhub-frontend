"use client";
import React from "react";

type IProps = {
  className?: string;
  height?: string;
  width?: string;
  color?: string;
};

/** LeadHub network-hub mark (center node + connected nodes). */
const GetLogo = ({
  className = "",
  height = "32",
  width = "32",
  color = "#FFFFFF",
}: IProps) => {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="20" cy="20" r="4.5" fill={color} />
      <circle cx="10" cy="11" r="2.6" fill={color} />
      <circle cx="30" cy="12" r="2.6" fill={color} />
      <circle cx="11" cy="29" r="2.6" fill={color} />
      <circle cx="29" cy="28" r="2.6" fill={color} />
      <path
        d="M17.2 17.2L12.2 13.2M22.8 17.4L27.6 13.6M17.2 22.8L13 26.8M22.8 22.6L26.8 26.4"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default GetLogo;
