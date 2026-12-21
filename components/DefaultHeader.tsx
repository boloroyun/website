'use client';

import Navbar from './Navbar';

// Import the client component directly
import TopBarWrapperClient from './TopBarWrapperClient';

const DefaultHeader = () => {
  return (
    <header data-site-header className="sticky top-0 z-50 bg-white">
      <TopBarWrapperClient />
      <Navbar />
    </header>
  );
};

export default DefaultHeader;
