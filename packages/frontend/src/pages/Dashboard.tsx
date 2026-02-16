import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Upload, Brain, Clock, Link as LinkIcon, FileText, Image, BookOpen } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { SearchBar } from '../components/SearchBar';
import { CaptureCard } from '../components/CaptureCard';

interface Capture {
    id: string;
    type: 'bookmark' | 'screenshot' | 'note' | 'highlight' | 'file';
    content: string;
    metadata: {
        url?: string;
        title?: string;
        tags?: string[];
        source?: string;
    };
    createdAt: string;
}

const Dashboard: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');

    // Mock data for stats
    const stats = {
        captures: 1247,
        connections: 892,
        timeSaved: '2.3 hrs today',
    };

    // Mock data for recent captures
    const mockCaptures: Capture[] = [
        {
            id: '1',
            type: 'bookmark',
            content: 'Understanding neural networks and how they mimic human brain patterns...',
            metadata: {
                url: 'https://example.com/neural-networks',
                title: 'Introduction to Neural Networks',
                source: 'chrome-extension',
            },
            createdAt: '2023-05-15T10:30:00Z',
        },
        {
            id: '2',
            type: 'note',
            content: 'Meeting notes from team sync: Need to implement semantic search functionality...',
            metadata: {
                title: 'Team Sync Meeting Notes',
                source: 'web-upload',
            },
            createdAt: '2023-05-14T14:22:00Z',
        },
        {
            id: '3',
            type: 'screenshot',
            content: 'Screenshot of interesting research paper on cognitive architectures',
            metadata: {
                title: 'Research Paper Screenshot',
                source: 'chrome-extension',
            },
            createdAt: '2023-05-14T09:15:00Z',
        },
        {
            id: '4',
            type: 'highlight',
            content: 'The key insight is that distributed representations allow for generalization across similar concepts...',
            metadata: {
                url: 'https://example.com/distributed-representations',
                title: 'Distributed Representations Insight',
                source: 'chrome-extension',
            },
            createdAt: '2023-05-13T16:45:00Z',
        },
        {
            id: '5',
            type: 'file',
            content: 'Full research paper on transformer architectures and attention mechanisms',
            metadata: {
                title: 'Transformer Research Paper',
                source: 'web-upload',
            },
            createdAt: '2023-05-12T11:30:00Z',
        },
        {
            id: '6',
            type: 'note',
            content: 'Idea for improving search relevance by combining semantic and keyword matching...',
            metadata: {
                title: 'Search Algorithm Improvement Idea',
                source: 'api',
            },
            createdAt: '2023-05-12T08:20:00Z',
        },
    ];

    // Fetch recent captures
    const { data: captures = mockCaptures, isLoading } = useQuery({
        queryKey: ['recent-captures'],
        queryFn: async () => {
            // In a real app, this would fetch from the API
            return mockCaptures;
        },
    });

    // Handle search
    const handleSearch = (query: string) => {
        setSearchQuery(query);
        // Navigate to search results page
        window.location.hash = `/search?q=${encodeURIComponent(query)}`;
    };

    // Get icon for capture type
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'bookmark':
                return <LinkIcon className="w-4 h-4" />;
            case 'screenshot':
                return <Image className="w-4 h-4" />;
            case 'note':
                return <FileText className="w-4 h-4" />;
            case 'highlight':
                return <BookOpen className="w-4 h-4" />;
            case 'file':
                return <FileText className="w-4 h-4" />;
            default:
                return <FileText className="w-4 h-4" />;
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-12 text-center"
            >
                <div className="flex items-center justify-center mb-4">
                    <Brain className="w-10 h-10 text-accent-primary mr-3" />
                    <h1 className="text-4xl font-bold font-heading bg-gradient-to-r from-accent-primary to-accent-secondary bg-clip-text text-transparent">
                        Second Brain OS
                    </h1>
                </div>
                <p className="text-text-secondary max-w-2xl mx-auto">
                    Your AI-powered knowledge management system. Auto-capture, connect concepts, and instantly retrieve information.
                </p>
            </motion.div>

            {/* Stats Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
            >
                <div className="card text-center p-6">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-primary/10 text-accent-primary mb-4">
                        <FileText className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold">{stats.captures.toLocaleString()}</h3>
                    <p className="text-text-secondary">Captures</p>
                </div>
                <div className="card text-center p-6">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-secondary/10 text-accent-secondary mb-4">
                        <Brain className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold">{stats.connections.toLocaleString()}</h3>
                    <p className="text-text-secondary">Connections</p>
                </div>
                <div className="card text-center p-6">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 text-success mb-4">
                        <Clock className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold">{stats.timeSaved}</h3>
                    <p className="text-text-secondary">Time Saved Today</p>
                </div>
            </motion.div>

            {/* Search Bar */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-12"
            >
                <SearchBar onSearch={handleSearch} placeholder="🔍 Search your entire brain..." />
            </motion.div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-wrap justify-center gap-4 mb-12"
            >
                <button className="btn-primary flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Capture
                </button>
                <button className="btn-secondary flex items-center gap-2">
                    <Brain className="w-4 h-4" />
                    Browse Graph
                </button>
                <button className="btn-secondary flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Files
                </button>
            </motion.div>

            {/* Recent Captures */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
            >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Clock className="w-6 h-6 text-accent-primary" />
                        Recent Captures
                    </h2>
                    <button className="text-accent-primary hover:text-accent-secondary transition-colors">
                        View All
                    </button>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="card animate-pulse">
                                <div className="h-4 bg-neural-night-depth-3 rounded w-3/4 mb-4"></div>
                                <div className="h-3 bg-neural-night-depth-3 rounded w-full mb-2"></div>
                                <div className="h-3 bg-neural-night-depth-3 rounded w-5/6 mb-4"></div>
                                <div className="h-8 bg-neural-night-depth-3 rounded w-1/4"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {captures.map((capture: Capture) => (
                            <CaptureCard
                                key={capture.id}
                                capture={capture}
                                icon={getTypeIcon(capture.type)}
                            />
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default Dashboard;