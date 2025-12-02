import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { MAJORS } from "@/data/majors"

interface MajorComboboxProps {
    value: string
    onChange: (value: string) => void
}

export function MajorCombobox({ value, onChange }: MajorComboboxProps) {
    const [open, setOpen] = React.useState(false)
    const [query, setQuery] = React.useState("")

    // Filter majors based on query
    const filteredMajors = query === ""
        ? MAJORS
        : MAJORS.filter((major) =>
            major.toLowerCase().includes(query.toLowerCase())
        )

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between h-12 bg-white text-slate-900 border-2 hover:bg-slate-50"
                >
                    {value ? value : "Select major..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white" align="start">
                <Command className="bg-white text-slate-900">
                    <CommandInput
                        placeholder="Search major..."
                        value={query}
                        onValueChange={setQuery}
                        className="h-11 text-slate-900 placeholder:text-slate-400"
                    />
                    <CommandList className="bg-white text-slate-900">
                        <CommandEmpty>
                            <button
                                className="w-full text-left px-2 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-sm"
                                onClick={() => {
                                    onChange(query)
                                    setOpen(false)
                                }}
                            >
                                Use "{query}"
                            </button>
                        </CommandEmpty>
                        <CommandGroup>
                            {filteredMajors.map((major) => (
                                <CommandItem
                                    key={major}
                                    value={major}
                                    onSelect={(currentValue) => {
                                        // CommandItem converts value to lowercase, so we use the original major string
                                        onChange(major)
                                        setOpen(false)
                                    }}
                                    className="text-slate-900 bg-white aria-selected:bg-blue-50 aria-selected:text-blue-700 data-[selected=true]:bg-blue-50 data-[selected=true]:text-blue-700 cursor-pointer"
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4 text-blue-600",
                                            value === major ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {major}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
