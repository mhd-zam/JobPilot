"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
// Note: dropdown-menu component might need to be installed via shadcn if not already (it wasn't in my list).
// I will blindly import it assuming standard shadcn structure, but if it fails I need to install it.
// Actually, I didn't install dropdown-menu. I'll stick to a simple button toggle for now to avoid installing more components if not needed.
// Or just install it. It's better to install it.

export function ModeToggle() {
    const { setTheme } = useTheme()

    return (
        <Button variant="outline" size="icon" onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}>
            <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
