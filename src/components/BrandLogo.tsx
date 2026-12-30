"use client";

import React from 'react';
import { Compass } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  darkText?: boolean;
}

export default function BrandLogo({
  size = 'md',
  showSubtitle = false,
  darkText = true,
}: BrandLogoProps) {
  const iconBoxClasses = {
    sm: 'h-7 w-7 rounded-xl',
    md: 'h-9 w-9 rounded-2xl',
    lg: 'h-11 w-11 rounded-2xl',
  }[size];

  const iconClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  }[size];

  const textClasses = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  }[size];

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`relative flex ${iconBoxClasses} items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 ring-1 ring-white/25`}
      >
        <Compass className={iconClasses} />
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white" />
      </div>
      <div className="text-left">
        <span
          className={`${textClasses} font-black tracking-tight ${
            darkText ? 'text-slate-900' : 'text-white'
          }`}
        >
          Our
          <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            Kerja
          </span>
        </span>
        {showSubtitle && (
          <span className="block -mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Career OS Workspace
          </span>
        )}
      </div>
    </div>
  );
}
