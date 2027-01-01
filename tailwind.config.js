const { fontFamily } = require("tailwindcss/defaultTheme");
const { withShurikenUI } = require("@shuriken-ui/tailwind");
const colors = require("tailwindcss/colors");

/** @type {import('tailwindcss').Config} */
module.exports = withShurikenUI({
	// mode: 'jit',
	content: [
		"app/**/*.{js,jsx,ts,tsx}",
		"pages/**/*.{js,ts,jsx,tsx}",
		"components/**/*.{js,jsx,ts,tsx}",
		"lib/**/*.{js,jsx,ts,tsx}",
		"node_modules/@glint-ui/react/dist/**/*.js",
	],
	darkMode: ["class"],
	theme: {
		extend: {
			boxShadow: {
				'right-inner': 'inset -28px 0 24px -20px  rgba(0,0,0,0.3)',
			},
			nui: {},
			typography: ({ theme }) => ({
				DEFAULT: {
					css: [
						{
							"strong": {
								fontWeight: 'bold',
							},
							// "a:active": { color: colors.green[700] },
							// "a:visited": { color: colors.green[900] },
							"a code,h1 code,h2 code,h3 code,h4 code,blockquote code": {
								color: "inherit",
							},
							blockquote: {
								quotes: "none",
								fontStyle: "normal",
								fontWeight: 400,
								color: "inherit",
							},
							"blockquote p:first-of-type::before": {
								content: "none",
							},
							"blockquote p:last-of-type::after": {
								content: "none",
							},
							"thead th code": {
								color: "inherit",
							},
							"code::before": {
								content: "none",
							},
							"code::after": {
								content: "none",
							},
							code: {
								fontWeight: 400,
								padding: "0.15em 0.4em",
								borderRadius: "0.25rem",
								color: theme("colors.muted[700]"),
								backgroundColor: theme("colors.muted[100]"),
								border: `1px solid ${theme("colors.muted[200]")}`,
								"@apply dark:bg-muted-800 dark:text-muted-200 dark:border-muted-700": {},
							},
							"pre code": {
								fontFamily: "monospace",
								padding: 0,
								borderRadius: 0,
								border: "none",
								backgroundColor: "transparent",
								"@apply dark:bg-transparent dark:text-slate-100 dark:border-none": {},
							},
							"ul, ol, blockquote, figure": {
								breakInside: "avoid",
							},
							table: {
								borderCollapse: "collapse",
								width: "100%",
								"@media (max-width: 576px)": {
									fontSize: "0.875rem",
									td: {
										wordBreak: "break-word",
										padding: "0.25rem 0.5rem",
										minWidth: "80px",
									},
									th: {
										padding: "0.25rem 0.5rem",
									},
								},
							},
							figure: {
								marginBottom: "2em",
								figcaption: { textAlign: "center" },
								img: {
									marginBottom: 0,
								},
							},
						},
					],
				},
			}),
			fontFamily: {
				sans: ["var(--font-sans)", ...fontFamily.sans],
				LXGW_WenKai: ["var(--font-LXGW-WenKai)"],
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
			colors: {
				muted: colors.slate,
				primary: colors.indigo,
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				}
			},
		},
	},
	plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
});
