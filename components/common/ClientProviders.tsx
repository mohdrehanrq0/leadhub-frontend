'use client';

import {Analytics} from './Analytics';
import React from 'react';
import { AuthProvider } from '../../context/AuthContext';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return <AuthProvider><Analytics/>{children}</AuthProvider>;
}
