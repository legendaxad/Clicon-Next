import en from '../public/locales/en/common.json';
import kr from '../public/locales/kr/common.json';
import ru from '../public/locales/ru/common.json';
import enDesigns from '../public/locales/en/designs.json';
import krDesigns from '../public/locales/kr/designs.json';
import ruDesigns from '../public/locales/ru/designs.json';

interface Phrases {
	[key: string]: string;
}

/** {{n}} style values must stay in every translation, or the number is lost on the page **/
const getValues = (text: string) => (text.match(/{{\s*\w+\s*}}/g) ?? []).sort();

describe.each<[string, Phrases, Phrases]>([
	['kr', en, kr],
	['ru', en, ru],
	['kr designs', enDesigns, krDesigns],
	['ru designs', enDesigns, ruDesigns],
])('translations: %s', (_name, english, phrases) => {
	it('has the same phrases as English', () => {
		expect(Object.keys(phrases).sort()).toEqual(Object.keys(english).sort());
	});

	it('keeps the values inside the phrases', () => {
		const broken = Object.entries(phrases).filter(([key, text]) => `${getValues(key)}` !== `${getValues(text)}`);

		expect(broken).toEqual([]);
	});

	it('keeps the parts of a headline', () => {
		const broken = Object.entries(phrases).filter(([key, text]) => key.split('|').length !== text.split('|').length);

		expect(broken).toEqual([]);
	});
});
