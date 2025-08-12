// components/ui/multi-select.tsx
"use client";

import * as React from "react";
import { X, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Command as CommandPrimitive } from "cmdk";

export interface MultiSelectProps {
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  children: React.ReactNode;
  className?: string;
}

export function MultiSelect({
  selected = [],
  onChange,
  placeholder,
  children,
  className,
}: MultiSelectProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");

  const handleUnselect = (item: string) => {
    onChange(selected.filter((i) => i !== item));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const input = inputRef.current;
    if (input) {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (input.value === "") {
          const newSelected = [...selected];
          newSelected.pop();
          onChange(newSelected);
        }
      }
      // This is not a default behavior of the <input /> field
      if (e.key === "Escape") {
        input.blur();
      }
    }
  };

  const selectables = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return null;
    return child.props.value;
  });

  return (
    <Command
      onKeyDown={handleKeyDown}
      className={`overflow-visible bg-transparent ${className || ""}`}
    >
      <div className="group rounded-md border border-input px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        <div className="flex flex-wrap gap-1">
          {selected.map((item) => {
            // Find the corresponding child by value
            const selectedItem = React.Children.toArray(children).find(
              (child) =>
                React.isValidElement(child) && child.props.value === item
            );

            // Get the actual display label from the child
            const label = React.isValidElement(selectedItem)
              ? selectedItem.props.children
              : item;

            return (
              <Badge
                key={item}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {label}
                <button
                  className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleUnselect(item);
                    }
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => handleUnselect(item)}
                >
                  <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                </button>
              </Badge>
            );
          })}
          <CommandPrimitive.Input
            ref={inputRef}
            value={inputValue}
            onValueChange={setInputValue}
            onBlur={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className="ml-1 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>
      <div className="relative mt-2">
        {open && selectables && selectables.length > 0 ? (
          <div className="absolute top-0 z-10 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in">
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                {React.Children.map(children, (child) => {
                  if (!React.isValidElement(child)) return null;

                  const value = child.props.value;
                  const isSelected = selected.includes(value);

                  return React.cloneElement(child, {
                    onSelect: () => {
                      setInputValue("");
                      onChange(
                        isSelected
                          ? selected.filter((item) => item !== value)
                          : [...selected, value]
                      );
                      inputRef.current?.focus();
                    },
                    children: (
                      <div className="flex items-center gap-2">
                        <div
                          className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "opacity-50 [&_svg]:invisible"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </div>
                        <span>{child.props.children}</span>
                      </div>
                    ),
                  });
                })}
              </CommandGroup>
            </CommandList>
          </div>
        ) : null}
      </div>
    </Command>
  );
}

export interface MultiSelectItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

export function MultiSelectItem({
  value,
  children,
  className,
}: MultiSelectItemProps) {
  return (
    <CommandItem
      value={value}
      className={`flex cursor-pointer items-center ${className || ""}`}
    >
      {children}
    </CommandItem>
  );
}
