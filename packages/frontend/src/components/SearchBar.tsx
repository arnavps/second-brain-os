import React, { useState } from 'react';
import { Search as SearchIcon, Command } from 'lucide-react';
import { motion } from 'framer-motion';

interface SearchBarProps {
    onSearch: (query: string) => void;
    placeholder?: string;
    value?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, placeholder = 'Search...', value }) => {
    const [query, setQuery] = useState(value || '');
    const [showShortcut, setShowShortcut] = useState(true);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        // Show/hide shortcut indicator when Cmd/Ctrl is pressed
        if (e.key === 'Meta' || e.key === 'Control') {
            setShowShortcut(false);
        }
    };

    const handleKeyUp = (e: React.KeyboardEvent) => {
        // Show shortcut indicator when Cmd/Ctrl is released
        if (e.key === 'Meta' || e.key === 'Control') {
            setShowShortcut(true);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto">
            <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                    <SearchIcon className="w-5 h-5 text-text-muted" />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onKeyUp={handleKeyUp}
                    placeholder={placeholder}
                    className="w-full pl-12 pr-32 py-4 bg-neural-night-depth-2 border border-neural-night-depth-3 rounded-xl text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary focus:border-transparent transition-all duration-300"
                    aria-label="Search"
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                    <kbd className="search-shortcut flex items-center gap-1">
                        {navigator.userAgent.includes('Mac') ? (
                            <>
                                <Command className="w-3 h-3" />
                                K
                            </>
                        ) : (
                            <>
                                Ctrl <span className="mx-1">+</span> K
                            </>
                        )}
                    </kbd>
                </div>
            </div>
        </form>
    );
};