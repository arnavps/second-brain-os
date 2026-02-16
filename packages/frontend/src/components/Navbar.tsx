import React from 'react';
import { Brain, Menu, Search, User, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
    return (
        <nav className="sticky top-0 z-50 bg-neural-night-depth-1/80 backdrop-blur-md border-b border-neural-night-depth-3">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Brain className="w-8 h-8 text-accent-primary" />
                        <Link to="/" className="text-xl font-bold font-heading bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
                            Second Brain OS
                        </Link>
                    </div>

                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/" className="text-text-secondary hover:text-accent-primary transition-colors">
                            Dashboard
                        </Link>
                        <Link to="/search" className="text-text-secondary hover:text-accent-primary transition-colors">
                            Search
                        </Link>
                        <Link to="/graph" className="text-text-secondary hover:text-accent-primary transition-colors">
                            Graph
                        </Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 rounded-lg hover:bg-neural-night-depth-2 transition-colors">
                            <Search className="w-5 h-5 text-text-secondary" />
                        </button>

                        <div className="relative">
                            <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-neural-night-depth-2 transition-colors">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent-primary to-accent-secondary flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" />
                                </div>
                            </button>

                            <div className="absolute right-0 mt-2 w-48 bg-neural-night-depth-2 rounded-lg shadow-lg border border-neural-night-depth-3 py-2 hidden">
                                <button className="flex items-center gap-2 w-full px-4 py-2 text-text-secondary hover:bg-neural-night-depth-3 hover:text-accent-primary transition-colors">
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        </div>

                        <button className="md:hidden p-2 rounded-lg hover:bg-neural-night-depth-2 transition-colors">
                            <Menu className="w-5 h-5 text-text-secondary" />
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;