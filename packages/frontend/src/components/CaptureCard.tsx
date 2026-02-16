import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Link, Tag } from 'lucide-react';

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

interface CaptureCardProps {
    capture: Capture;
    icon: React.ReactNode;
}

export const CaptureCard: React.FC<CaptureCardProps> = ({ capture, icon }) => {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) {
            return `${diffInSeconds} seconds ago`;
        } else if (diffInSeconds < 3600) {
            const diffInMinutes = Math.floor(diffInSeconds / 60);
            return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
        } else if (diffInSeconds < 86400) {
            const diffInHours = Math.floor(diffInSeconds / 3600);
            return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
        } else {
            const diffInDays = Math.floor(diffInSeconds / 86400);
            return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
        }
    };

    return (
        <motion.div
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            whileTap={{ scale: 0.98 }}
            className="card group cursor-pointer hover:border-accent-primary/50 transition-all duration-300"
        >
            <div className="flex items-start gap-3 mb-3">
                <div className="mt-1 text-accent-primary">
                    {icon}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-text-primary truncate group-hover:text-accent-primary transition-colors">
                        {capture.metadata.title || 'Untitled Capture'}
                    </h3>
                    {capture.metadata.url && (
                        <div className="flex items-center text-xs text-text-muted mt-1 truncate">
                            <Link className="w-3 h-3 mr-1 flex-shrink-0" />
                            <span className="truncate">{capture.metadata.url.replace(/^https?:\/\//, '')}</span>
                        </div>
                    )}
                </div>
            </div>

            <p className="text-text-secondary text-sm mb-4 line-clamp-3">
                {capture.content.substring(0, 120)}...
            </p>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-text-muted">
                    <div className="flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        <span>{formatDate(capture.createdAt)}</span>
                    </div>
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
    );
};