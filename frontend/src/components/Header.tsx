"use client";

import { useState, useEffect } from "react";
import { Moon, Sun, Menu, Settings, Search as SearchIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
    const { setTheme, theme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold shadow-sm transition-transform group-hover:scale-110">
                            JP
                        </div>
                        <span className="font-bold tracking-tight text-lg">JobPilot</span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-1">
                        <Button
                            variant={pathname === "/" ? "secondary" : "ghost"}
                            size="sm"
                            asChild
                            className={pathname === "/" ? "bg-secondary text-foreground" : "text-muted-foreground"}
                        >
                            <Link href="/">
                                Find Jobs
                            </Link>
                        </Button>
                        <Button
                            variant={pathname === "/configure" ? "secondary" : "ghost"}
                            size="sm"
                            asChild
                            className={pathname === "/configure" ? "bg-secondary text-foreground" : "text-muted-foreground"}
                        >
                            <Link href="/configure">
                                Configure
                            </Link>
                        </Button>
                    </nav>
                </div>

                <div className="flex items-center gap-2">
                    {/* Theme Toggle */}
                    {mounted && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-md"
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        >
                            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            <span className="sr-only">Toggle theme</span>
                        </Button>
                    )}

                    {/* Mobile Menu */}
                    <div className="md:hidden">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="icon">
                                    <Menu className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuLabel>Navigation</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/" className="flex items-center gap-2 cursor-pointer">
                                        <SearchIcon className="h-4 w-4" />
                                        Find Jobs
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/configure" className="flex items-center gap-2 cursor-pointer">
                                        <Settings className="h-4 w-4" />
                                        Configure Scrapers
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
        </header>
    );
}
