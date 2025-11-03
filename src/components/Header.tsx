import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, BookOpen, Users, Mail, LogIn, LogOut, Shield, User, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useSession } from "./auth/SessionContextProvider";
import { supabase } from "@/integrations/supabase/supabase";
import { showError } from "@/utils/toast";
import UserNav from "./UserNav";
import { useIsAdmin } from "@/hooks/use-is-admin"; // New import
import { cn } from "@/lib/utils"; // Import cn

const staticNavItems = [
  { name: "Home", href: "/", icon: BookOpen },
  { name: "Courses", href: "/courses", icon: BookOpen },
  { name: "Testimonials", href: "/testimonials", icon: MessageSquare }, // Added Testimonials link
  { name: "About Us", href: "/about", icon: Users },
  { name: "Contact Us", href: "/contact", icon: Mail },
];

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { session, isLoading } = useSession();
  const { isAdmin, isProfileLoading } = useIsAdmin(); // Use the new hook

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      showError("Failed to log out: " + error.message);
    }
    setIsOpen(false);
  };

  const NavLink = ({ item, onClick }: { item: { name: string, href: string, icon: React.ElementType }, onClick?: () => void }) => (
    <Link
      to={item.href}
      className={cn(
        "text-sm font-medium transition-colors flex items-center space-x-2 p-2 lg:p-0",
        "lg:relative lg:group lg:hover:text-primary",
        "lg:before:content-[''] lg:before:absolute lg:before:bottom-0 lg:before:left-0 lg:before:w-full lg:before:h-[2px] lg:before:bg-primary",
        "lg:before:scale-x-0 lg:before:origin-left lg:before:transition-transform lg:before:duration-300",
        "lg:hover:before:scale-x-100"
      )}
      onClick={onClick || (() => setIsOpen(false))}
    >
      <item.icon className="w-4 h-4 lg:hidden" />
      <span>{item.name}</span>
    </Link>
  );

  // Dynamic items for mobile menu (Admin/Profile)
  const mobileDynamicNavItems = [
    ...(session && isAdmin ? [{ name: "Admin Panel", href: "/admin", icon: Shield }] : []), // Conditional Admin link
    ...(session ? [{ name: "Profile", href: "/profile", icon: User }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        {/* Logo/Brand */}
        <Link to="/" className="flex items-center space-x-2">
          <span className="font-extrabold text-2xl tracking-tight text-primary hover:opacity-80 transition-opacity duration-200">Forex Academy</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-6">
          {staticNavItems.map((item) => (
            <NavLink key={item.name} item={item} />
          ))}
          
          {/* Auth/User Nav */}
          {!isLoading && (
            session ? (
              <UserNav />
            ) : (
              <Button size="sm" asChild>
                <Link to="/login" className="flex items-center space-x-2">
                  <LogIn className="w-4 h-4 mr-2" />
                  <span>Login</span>
                </Link>
              </Button>
            )
          )}
        </nav>

        {/* Mobile Navigation */}
        <div className="lg:hidden">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col space-y-4 pt-6">
                <Link to="/" className="text-2xl font-bold text-primary" onClick={() => setIsOpen(false)}>
                  Forex Academy
                </Link>
                <Separator />
                {[...staticNavItems, ...mobileDynamicNavItems].map((item) => (
                  <NavLink key={item.name} item={item} />
                ))}
                <Separator />
                {!isLoading && (
                  session ? (
                    <Button variant="destructive" onClick={handleLogout} className="w-full">
                      <LogOut className="w-4 h-4 mr-2" /> Sign Out
                    </Button>
                  ) : (
                    <Button asChild className="w-full">
                      <Link to="/login" onClick={() => setIsOpen(false)}>
                        <LogIn className="w-4 h-4 mr-2" /> Login
                      </Link>
                    </Button>
                  )
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;