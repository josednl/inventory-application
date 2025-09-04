/** @type {import('tailwindcss').Config} */
export default {
	content: ['./views/**/*.ejs', './public/**/*.js'],
	theme: {
		extend: {
			colors: {
				gunmetal: '#284b63',
				teak: '#3c6e71',
				'slate-gray': '#353535',
				silver: '#d9d9d9',
				snow: '#ffffff',
			},
			fontFamily: {
				montserrat: ['Montserrat', 'sans-serif'],
			},
		},
	},
	plugins: [],
};
