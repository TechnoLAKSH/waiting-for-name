import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Link, useRouter } from "@tanstack/react-router";
import {
  BookOpen,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Mail,
  Menu,
  Moon,
  Shield,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="size-9"
        aria-label="Toggle theme"
      >
        <Sun className="size-4" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-9"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
      data-ocid="theme.toggle_button"
    >
      {theme === "dark" ? (
        <Moon className="size-4" />
      ) : (
        <Sun className="size-4" />
      )}
    </Button>
  );
}

function NavLink({
  to,
  children,
  icon: Icon,
}: { to: string; children: React.ReactNode; icon?: React.ElementType }) {
  const router = useRouter();
  const isActive = router.state.location.pathname === to;

  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-smooth",
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      )}
      data-ocid={`nav.link.${to.replace(/\//g, "_")}`}
    >
      {Icon && <Icon className="size-4" />}
      {children}
    </Link>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentYear = new Date().getFullYear();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 font-display text-xl font-bold text-foreground"
            data-ocid="nav.logo"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm">
              Y
            </span>
            Yogima
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" icon={Home}>
              Home
            </NavLink>
            <NavLink to="/about" icon={Info}>
              About
            </NavLink>
            <NavLink to="/courses" icon={BookOpen}>
              Courses
            </NavLink>
            <NavLink to="/contact" icon={Mail}>
              Contact
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" icon={LayoutDashboard}>
                  Dashboard
                </NavLink>
                <NavLink to="/coach" icon={Sparkles}>
                  AI Coach
                </NavLink>
                <NavLink to="/profile" icon={User}>
                  Profile
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" icon={Shield}>
                Admin
              </NavLink>
            )}
          </nav>

          {/* Right Actions */}
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {user?.username}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  data-ocid="auth.logout_button"
                >
                  <LogOut className="mr-1 size-4" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-ocid="auth.login_button"
                  >
                    <LogIn className="mr-1 size-4" />
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" data-ocid="auth.register_button">
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9"
                  data-ocid="nav.mobile_menu_button"
                >
                  <Menu className="size-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[280px] bg-card">
                <div className="flex flex-col gap-6 py-4">
                  <div className="flex items-center gap-2 font-display text-lg font-bold">
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm">
                      Y
                    </span>
                    Yogima
                  </div>
                  <nav className="flex flex-col gap-1">
                    <SheetClose asChild>
                      <NavLink to="/" icon={Home}>
                        Home
                      </NavLink>
                    </SheetClose>
                    <SheetClose asChild>
                      <NavLink to="/about" icon={Info}>
                        About
                      </NavLink>
                    </SheetClose>
                    <SheetClose asChild>
                      <NavLink to="/courses" icon={BookOpen}>
                        Courses
                      </NavLink>
                    </SheetClose>
                    <SheetClose asChild>
                      <NavLink to="/contact" icon={Mail}>
                        Contact
                      </NavLink>
                    </SheetClose>
                    {isAuthenticated && (
                      <>
                        <SheetClose asChild>
                          <NavLink to="/dashboard" icon={LayoutDashboard}>
                            Dashboard
                          </NavLink>
                        </SheetClose>
                        <SheetClose asChild>
                          <NavLink to="/coach" icon={Sparkles}>
                            AI Coach
                          </NavLink>
                        </SheetClose>
                        <SheetClose asChild>
                          <NavLink to="/profile" icon={User}>
                            Profile
                          </NavLink>
                        </SheetClose>
                      </>
                    )}
                    {isAdmin && (
                      <SheetClose asChild>
                        <NavLink to="/admin" icon={Shield}>
                          Admin
                        </NavLink>
                      </SheetClose>
                    )}
                  </nav>
                  <div className="mt-auto flex flex-col gap-2 border-t pt-4">
                    {isAuthenticated ? (
                      <Button
                        variant="outline"
                        onClick={() => {
                          logout();
                          setMobileOpen(false);
                        }}
                        data-ocid="auth.logout_button"
                      >
                        <LogOut className="mr-2 size-4" />
                        Logout
                      </Button>
                    ) : (
                      <>
                        <SheetClose asChild>
                          <Link to="/login">
                            <Button
                              variant="outline"
                              className="w-full"
                              data-ocid="auth.login_button"
                            >
                              <LogIn className="mr-2 size-4" />
                              Login
                            </Button>
                          </Link>
                        </SheetClose>
                        <SheetClose asChild>
                          <Link to="/register">
                            <Button
                              className="w-full"
                              data-ocid="auth.register_button"
                            >
                              Register
                            </Button>
                          </Link>
                        </SheetClose>
                      </>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-muted/40">
        <div className="container py-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
                  Y
                </span>
                Yogima
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Find your inner balance with guided yoga sessions for every
                level.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground">Quick Links</h4>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link
                    to="/"
                    className="text-sm text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="text-sm text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/courses"
                    className="text-sm text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    Courses
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="text-sm text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground">Contact</h4>
              <ul className="mt-2 space-y-1">
                <li className="text-sm text-muted-foreground">
                  manshiraghav32@gmail.com
                </li>
                <li className="text-sm text-muted-foreground">
                  +91 88823 11134
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t pt-4 text-center text-sm text-muted-foreground">
            &copy; {currentYear} Yogima. Built with love using{" "}
            <a
              href="https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=yogima"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
