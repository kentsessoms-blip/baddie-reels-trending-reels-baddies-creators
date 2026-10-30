/** @type {import('tailwindcss').Config} */
// BaddieLink homepage tokens: bl-ink, bl-panel, bl-pink, bl-pink-deep, bl-ivory, bl-violet
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		colors: {
  			'africa-surface': 'hsl(var(--africa-surface) / <alpha-value>)',
  			'africa-panel': 'hsl(var(--africa-panel) / <alpha-value>)',
  			'africa-cream': 'hsl(var(--africa-cream) / <alpha-value>)',
  			'africa-gold': 'hsl(var(--africa-gold) / <alpha-value>)',
  			'africa-muted': 'hsl(var(--africa-muted) / <alpha-value>)',
			'africa-paper': 'hsl(var(--africa-paper) / <alpha-value>)',
			'africa-ink': 'hsl(var(--africa-ink) / <alpha-value>)',
			'africa-pink': 'hsl(var(--africa-pink) / <alpha-value>)',
			'florida-hot': 'hsl(var(--florida-hot) / <alpha-value>)',
			'florida-purple': 'hsl(var(--florida-purple) / <alpha-value>)',
			'florida-blush': 'hsl(var(--florida-blush) / <alpha-value>)',
			'signup-free': 'hsl(var(--signup-free) / <alpha-value>)',
			'bl-ink': 'hsl(var(--bl-ink) / <alpha-value>)',
			'bl-panel': 'hsl(var(--bl-panel) / <alpha-value>)',
			'bl-pink': 'hsl(var(--bl-pink) / <alpha-value>)',
			'bl-pink-deep': 'hsl(var(--bl-pink-deep) / <alpha-value>)',
			'bl-ivory': 'hsl(var(--bl-ivory) / <alpha-value>)',
			'bl-violet': 'hsl(var(--bl-violet) / <alpha-value>)',
			'vibes-editorial-paper': 'hsl(var(--vibes-editorial-paper) / <alpha-value>)',
			'vibes-editorial-ink': 'hsl(var(--vibes-editorial-ink) / <alpha-value>)',
			'vibes-editorial-muted': 'hsl(var(--vibes-editorial-muted) / <alpha-value>)',
			'vibes-editorial-rose': 'hsl(var(--vibes-editorial-rose) / <alpha-value>)',
			'vibes-editorial-metal': 'hsl(var(--vibes-editorial-metal) / <alpha-value>)',
			'vibes-surface': 'hsl(var(--vibes-surface) / <alpha-value>)',
			'vibes-black': 'hsl(var(--vibes-black) / <alpha-value>)',
			'vibes-feed-panel': 'hsl(var(--vibes-feed-panel) / <alpha-value>)',
			'vibes-panel': 'hsl(var(--vibes-panel) / <alpha-value>)',
			'vibes-pink': 'hsl(var(--vibes-pink) / <alpha-value>)',
			'vibes-paper': 'hsl(var(--vibes-paper) / <alpha-value>)',
			'vibes-muted': 'hsl(var(--vibes-muted) / <alpha-value>)',
			'vegas-night': 'hsl(var(--vegas-night) / <alpha-value>)',
			'vegas-wine': 'hsl(var(--vegas-wine) / <alpha-value>)',
			'vegas-red': 'hsl(var(--vegas-red) / <alpha-value>)',
			'vegas-gold': 'hsl(var(--vegas-gold) / <alpha-value>)',
			'vegas-cream': 'hsl(var(--vegas-cream) / <alpha-value>)',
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
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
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
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			display: ['var(--font-display)'],
        'vibes-display': ['var(--font-vibes-display)'],
  			mono: ['var(--font-mono)']
  		},
  		keyframes: {
  			'accordion-down': {
  				from: {
  					height: '0'
  				},
  				to: {
  					height: 'var(--radix-accordion-content-height)'
  				}
  			},
  			'accordion-up': {
  				from: {
  					height: 'var(--radix-accordion-content-height)'
  				},
  				to: {
  					height: '0'
  				}
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
