/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'lifurry-orange': '#DF6D0A',
                'lifurry-dark': '#5C5E48',
                'lifurry-gold': '#AC9B75',
                'lifurry-black': '#2C2C2C',
                'lifurry-bg-gray': '#F2F2F2',
            },
            fontFamily: {
                'heading': ['"Noto Sans SC"', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
