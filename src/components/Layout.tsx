import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import FloatingTelegramButton from "./FloatingTelegramButton";

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * Layout component providing consistent header, main content area, and footer across pages.
 */
const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <FloatingTelegramButton />
    </div>
  );
};

export default Layout;