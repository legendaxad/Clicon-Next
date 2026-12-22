module.exports = {
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'kr', 'ru'],
		localeDetection: false,
	},
	// keys are the English text itself, so "." and ":" inside a sentence must not split it
	// dev server reads the json files again on every page, so new phrases show up without a restart
	reloadOnPrerender: process.env.NODE_ENV === 'development',
	keySeparator: false,
	nsSeparator: false,
	trailingSlash: true,
};
