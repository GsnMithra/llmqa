/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            keyframes: {
                "border-spin": {
                    "0%, 100%": {
                        borderColor:
                            "green transparent transparent transparent",
                    },
                    "25%": {
                        borderColor:
                            "transparent green transparent transparent",
                    },
                    "50%": {
                        borderColor:
                            "transparent transparent green transparent",
                    },
                    "75%": {
                        borderColor:
                            "transparent transparent transparent green",
                    },
                },
            },
            animation: {
                "border-spin": "border-spin 2s linear infinite",
            },
        },
    },
    plugins: [],
};
