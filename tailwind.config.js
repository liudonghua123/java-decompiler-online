/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vscode-bg': '#1e1e1e',
        'vscode-sidebar': '#252526',
        'vscode-activitybar': '#333333',
        'vscode-tab': '#2d2d2d',
        'vscode-tab-active': '#1e1e1e',
        'vscode-border': '#3c3c3c',
        'vscode-text': '#cccccc',
        'vscode-text-dim': '#858585',
        // Menu colors
        'menu-bar': '#252526',
        'menu-hover': '#094771',
        'menu-dropdown': '#252526',
        'menu-item-active': '#094771',
        // Tree colors
        'tree-hover': 'rgba(255,255,255,0.05)',
        'selection': '#094771',
      }
    },
  },
  plugins: [],
}