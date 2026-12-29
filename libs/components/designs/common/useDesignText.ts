import { useTranslation } from 'next-i18next/pages';

/** texts of the designs live in designs.json, everything else comes from common.json **/
const useDesignText = () => useTranslation(['designs', 'common'], { nsMode: 'fallback' });

export default useDesignText;
