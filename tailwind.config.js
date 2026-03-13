/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                finance: {
                    primary: '#1E3A8A', // Deep blue
                    secondary: '#10B981', // Emerald green
                    danger: '#EF4444', // Red for losses
                    success: '#10B981', // Green for profits
                    background: '#0F172A', // Dark mode background
                    surface: '#1E293B', // Card surface
                    text: '#F8FAFC', // Light text
                    muted: '#94A3B8', // Muted text
                }
            }
        },
    },
    plugins: [],
}
