import * as React from "react"
import { Check, ChevronsUpDown, Search } from "lucide-react"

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

interface CollegeComboboxProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    label?: string
}

import US_COLLEGES from '@/data/us_colleges.json';

export function CollegeCombobox({
    value,
    onChange,
    placeholder = "Select college...",
    label = "College"
}: CollegeComboboxProps) {
    const [open, setOpen] = React.useState(false)
    const [query, setQuery] = React.useState("")
    const [colleges, setColleges] = React.useState<string[]>([])
    const [loading, setLoading] = React.useState(false)

    // Filter colleges locally
    React.useEffect(() => {
        if (query.length < 2) {
            setColleges([])
            return
        }

        const filtered = US_COLLEGES.filter(college =>
            college.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 50) // Limit to 50 results for performance

        setColleges(filtered)
    }, [query])

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between h-12 bg-white text-slate-900 border-2 hover:bg-slate-50"
                >
                    {value ? value : placeholder}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white" align="start">
                <Command shouldFilter={false} className="bg-white text-slate-900">
                    <CommandInput
                        placeholder={`Search ${label.toLowerCase()}...`}
                        value={query}
                        onValueChange={setQuery}
                        className="h-11 text-slate-900 placeholder:text-slate-400"
                    />
                    <CommandList className="bg-white text-slate-900">
                        {loading && <div className="py-6 text-center text-sm text-muted-foreground">Searching...</div>}

                        {!loading && query.length > 0 && colleges.length === 0 && (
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
                        )}

                        {!loading && (
                            <CommandGroup>
                                {colleges.map((college) => (
                                    <CommandItem
                                        key={college}
                                        value={college}
                                        onSelect={(currentValue) => {
                                            onChange(currentValue)
                                            setOpen(false)
                                        }}
                                        className="text-slate-900 bg-white aria-selected:bg-blue-50 aria-selected:text-blue-700 data-[selected=true]:bg-blue-50 data-[selected=true]:text-blue-700 cursor-pointer"
                                    >
                                        <Check
                                            className={cn(
                                                "mr-2 h-4 w-4 text-blue-600",
                                                value === college ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {college}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
