/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
        './pages/**/*.{ts,tsx}',
        './components/**/*.{ts,tsx}',
        './app/**/*.{ts,tsx}',
        './src/**/*.{ts,tsx}',
    ],
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            colors: {
                // Neural Night theme - distinctive color palette
                'neural-night': {
                    'depth-1': '#0a0612',  // Deepest - main bg
                    'depth-2': '#160b24',  // Cards, elevated surfaces
                    'depth-3': '#241838',  // Hover states
                },
                'accent': {
                    'primary': '#a78bfa',    // Electric purple
                    'secondary': '#22d3ee',  // Cyan glow
                    'tertiary': '#fb7185',   // Rose pink for errors/alerts
                },
                'text': {
                    'primary': '#f8fafc',
                    'secondary': '#cbd5e1',
                    'muted': '#64748b',
                },
                'success': '#34d399',
                'warning': '#fbbf24',
                'error': '#fb7185',
            },
            fontFamily: {
                'heading': ['Space Grotesk', 'system-ui', 'sans-serif'],
                'body': ['Instrument Sans', 'system-ui', 'sans-serif'],
                'mono': ['JetBrains Mono', 'monospace'],
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            keyframes: {
                "accordion-down": {
                    from: { height: 0 },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: 0 },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
}