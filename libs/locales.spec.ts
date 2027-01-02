import en from '../public/locales/en/common.json';
import kr from '../public/locales/kr/common.json';
import ru from '../public/locales/ru/common.json';

/** {{n}} style values must stay in every translation, or the number is lost on the page **/
const getValues = (text: string) => (text.match(/{{\s*\w+\s*}}/g) ?? []).sort();

describe.each([
	['kr', kr],
	['ru', ru],
])('translations: %s', (_name, phrases: { [key: string]: string }) => {
	it('has the same phrases as English', () => {
		expect(Object.keys(phrases).sort()).toEqual(Object.keys(en).sort());
	});

	it('keeps the values inside the phrases', () => {
		const broken = Object.entries(phrases).filter(([key, text]) => `${getValues(key)}` !== `${getValues(text)}`);

		expect(broken).toEqual([]);
	});
});
