'use client';
import dynamicImport from 'next/dynamic';

// Import the click debugger component with no SSR
const ClickDebugger = dynamicImport(
  () => import('@/components/debug/ClickDebugger'),
  {
    ssr: false,
  }
);

export default ClickDebugger;
