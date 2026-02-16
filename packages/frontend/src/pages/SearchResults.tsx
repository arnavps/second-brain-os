import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Link as LinkIcon, FileText, Image, BookOpen, Brain } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SearchBar } from '../components/SearchBar';
import { CaptureCard } from '../components/CaptureCard';

interface SearchResult {
    id: string;
    type: 'bookmark' | 'screenshot' | 'note' | 'highlight' | 'file';
    content: string;
    metadata: {
        url?: string;
        title?: string;
        tags?: string[];
        source?: string;
    };
    similarity: number;
    createdAt: string;
}

const SearchResults: React.FC = () => {
    const [searchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const [searchInput, setSearchInput] = useState(query);

    // Mock data for search results
    const mockResults: SearchResult[] = [
        {
            id: '1',
            type: 'bookmark',
            content: 'Understanding neural networks and how they mimic human brain patterns, with applications in cognitive computing and artificial intelligence.',
            metadata: {
                url: 'https://example.com/neural-networks',
                title: 'Introduction to Neural Networks',
                source: 'chrome-extension',
            },
            similarity: 0.92,
            createdAt: '2023-05-15T10:30:00Z',
        },
        {
            id: '2',
            type: 'note',
            content: 'Meeting notes from team sync: Need to implement semantic search functionality that connects related concepts across different documents.',
            metadata: {
                title: 'Team Sync Meeting Notes',
                source: 'web-upload',
            },
            similarity: 0.87,
            createdAt: '2023-05-14T14:22:00Z',
        },
        {
            id: '3',
            type: 'screenshot',
            content: 'Screenshot of interesting research paper on cognitive architectures and how they relate to memory formation.',
            metadata: {
                title: 'Research Paper Screenshot',
                source: 'chrome-extension',
            },
            similarity: 0.85,
            createdAt: '2023-05-14T09:15:00Z',
        },
        {
            id: '4',
            type: 'highlight',
            content: 'The key insight is that distributed representations allow for generalization across similar concepts, which is crucial for semantic search.',
            metadata: {
                url: 'https://example.com/distributed-representations',
                title: 'Distributed Representations Insight',
                source: 'chrome-extension',
            },
            similarity: 0.82,
            createdAt: '2023-05-13T16:45:00Z',
        },
        {
            id: '5',
            type: 'file',
            content: 'Full research paper on transformer architectures and attention mechanisms in natural language processing.',
            metadata: {
                title: 'Transformer Research Paper',
                source: 'web-upload',
            },
            similarity: 0.78,
            createdAt: '2023-05-12T11:30:00Z',
        },
        {
            id: '6',
            type: 'note',
            content: 'Idea for improving search relevance by combining semantic and keyword matching techniques for better results.',
            metadata: {
                title: 'Search Algorithm Improvement Idea',
                source: 'api',
            },
            similarity: 0.75,
            createdAt: '2023-05-12T08:20:00Z',
        },
    ];

    // Simulate search results
    const { data: results = mockResults, isLoading } = useQuery({
        queryKey: ['search-results', query],
        queryFn: async () => {
            // In a real app, this would fetch from the API
            // Simulate API delay
            await new Promise(resolve => setTimeout(resolve, 500));
            return mockResults.filter(r => r.metadata.title?.toLowerCase().includes(query.toLowerCase()) ||
                r.content.toLowerCase().includes(query.toLowerCase()));
        },
        enabled: !!query,
    });

    // Handle search
    const handleSearch = (searchQuery: string) => {
        setSearchInput(searchQuery);
        // Update URL with search query
        window.location.hash = `#/search?q=${encodeURIComponent(searchQuery)}`;
    };

    // Update search input when query param changes
    React.useEffect(() => {
        if (query) {
            setSearchInput(query);
        }
    }, [query]);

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

    // Format similarity as percentage
    const formatSimilarity = (similarity: number) => {
        return `${Math.round(similarity * 100)}% match`;
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8"
            >
                <div className="flex items-center gap-2 mb-2">
                    <Brain className="w-5 h-5 text-accent-primary" />
                    <h1 className="text-2xl font-bold">Search Results</h1>
                </div>
                <p className="text-text-secondary">
                    Found {results.length} results for "{query}" in {isLoading ? '...' : '0.4s'}
                </p>
            </motion.div>

            {/* Search Bar */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="mb-10"
            >
                <SearchBar
                    onSearch={handleSearch}
                    placeholder="🔍 Search your entire brain..."
                    value={searchInput}
                />
            </motion.div>

            {/* Results */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                {isLoading ? (
                    <div className="space-y-6">
                        {[1, 2, 3].map((item) => (
                            <div key={item} className="card animate-pulse">
                                <div className="h-4 bg-neural-night-depth-3 rounded w-3/4 mb-4"></div>
                                <div className="h-3 bg-neural-night-depth-3 rounded w-full mb-2"></div>
                                <div className="h-3 bg-neural-night-depth-3 rounded w-5/6 mb-4"></div>
                                <div className="h-8 bg-neural-night-depth-3 rounded w-1/4"></div>
                            </div>
                        ))}
                    </div>
                ) : results.length > 0 ? (
                    <div className="space-y-6">
                        {results.map((result) => (
                            <motion.div
                                key={result.id}
                                whileHover={{ y: -3 }}
                                className="card group cursor-pointer hover:border-accent-primary/50 transition-all duration-300"
                            >
                                <div className="flex items-start gap-3 mb-3">
                                    <div className="mt-1 text-accent-primary">
                                        {getTypeIcon(result.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-text-primary group-hover:text-accent-primary transition-colors">
                                            {result.metadata.title || 'Untitled Capture'}
                                        </h3>
                                        {result.metadata.url && (
                                            <div className="flex items-center text-xs text-text-muted mt-1 truncate">
                                                <LinkIcon className="w-3 h-3 mr-1 flex-shrink-0" />
                                                <span className="truncate">{result.metadata.url.replace(/^https?:\/\//, '')}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <p className="text-text-secondary text-sm mb-4 line-clamp-3">
                                    {result.content.substring(0, 200)}...
                                </p>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3 text-xs text-text-muted">
                                        <div className="flex items-center">
                                            <Clock className="w-3 h-3 mr-1" />
                                            <span>{new Date(result.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <span>•</span>
                                        <span className="text-accent-primary font-medium">{formatSimilarity(result.similarity)}</span>
                                    </div>

                                    <div className="flex gap-2">
                                        <button className="text-xs px-3 py-1 bg-neural-night-depth-3 rounded-lg text-text-secondary hover:text-accent-primary transition-colors">
                                            View
                                        </button>
                                        <button className="text-xs px-3 py-1 bg-neural-night-depth-3 rounded-lg text-text-secondary hover:text-accent-secondary transition-colors">
                                            Related (3)
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="inline-block p-4 bg-neural-night-depth-2 rounded-full mb-4">
                            <Brain className="w-12 h-12 text-accent-primary" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">No results found</h3>
                        <p className="text-text-secondary max-w-md mx-auto">
                            We couldn't find anything matching "{query}". Try different keywords or check your spelling.
                        </p>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default SearchResults;