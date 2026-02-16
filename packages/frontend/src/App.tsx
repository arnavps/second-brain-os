import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Dashboard from './pages/Dashboard';
import SearchResults from './pages/SearchResults';
import KnowledgeGraph from './pages/KnowledgeGraph';
import Navbar from './components/Navbar';

// Create a client for React Query
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
        },
    },
});

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <div className="min-h-screen bg-neural-night-depth-1 text-text-primary font-body">
                    {/* Animated gradient mesh background */}
                    <div
                        className="fixed inset-0 opacity-20 pointer-events-none"
                        style={{
                            background: `
                radial-gradient(at 0% 0%, rgba(167, 139, 250, 0.15) 0px, transparent 50%),
                radial-gradient(at 100% 0%, rgba(34, 211, 238, 0.15) 0px, transparent 50%),
                radial-gradient(at 100% 100%, rgba(251, 113, 133, 0.15) 0px, transparent 50%),
                radial-gradient(at 0% 100%, rgba(167, 139, 250, 0.15) 0px, transparent 50%),
                #0a0612
              `,
                            backgroundSize: '200% 200%',
                            animation: 'gradientShift 15s ease infinite',
                        }}
                    />
                    <style>
                        {`
              @keyframes gradientShift {
                0%, 100% { background-position: 0% 0%; }
                50% { background-position: 100% 100%; }
              }
            `}
                    </style>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="relative z-10"
                    >
                        <Navbar />
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/search" element={<SearchResults />} />
                            <Route path="/graph" element={<KnowledgeGraph />} />
                        </Routes>
                    </motion.div>
                </div>
            </Router>
        </QueryClientProvider>
    );
}

export default App;