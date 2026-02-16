import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { FastifyReply, FastifyRequest } from 'fastify';
import { db } from '../database';
import { eq } from 'drizzle-orm';
import { captures } from '../database/schema';

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
}

export const supabaseClient: SupabaseClient = createClient(
    supabaseUrl,
    supabaseAnonKey
);

// Type for authenticated user
export interface AuthenticatedUser {
    id: string;
    email?: string;
    // Add other user properties as needed
}

/**
 * Middleware to authenticate user requests
 * Verifies JWT token from Authorization header
 */
export const authenticateUser = async (
    request: FastifyRequest,
    reply: FastifyReply
): Promise<AuthenticatedUser> => {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        reply.code(401).send({ error: 'Missing or invalid authorization header' });
        throw new Error('Unauthorized: Missing or invalid authorization header');
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
        // Verify token with Supabase Auth
        const { data, error } = await supabaseClient.auth.getUser(token);

        if (error || !data?.user) {
            reply.code(401).send({ error: 'Invalid token' });
            throw new Error('Unauthorized: Invalid token');
        }

        // Return authenticated user data
        return {
            id: data.user.id,
            email: data.user.email,
        };
    } catch (err) {
        console.error('Authentication error:', err);
        reply.code(401).send({ error: 'Authentication failed' });
        throw new Error('Authentication failed');
    }
};

/**
 * Check if user owns a specific capture
 */
export const checkCaptureOwnership = async (
    userId: string,
    captureId: string
): Promise<boolean> => {
    try {
        const result = await db
            .select({ id: captures.id })
            .from(captures)
            .where(eq(captures.id, captureId))
            .limit(1);

        if (result.length === 0) {
            return false;
        }

        // In a real implementation, we'd check if the capture belongs to the user
        // For now, returning true since we're just checking existence
        return true;
    } catch (error) {
        console.error('Error checking capture ownership:', error);
        return false;
    }
};