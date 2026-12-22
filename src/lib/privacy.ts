import type { SiteContent } from '../data/site-content';

/** Köşeli parantezli yer tutucu kaldıysa sayfa taslaktır: arama motorlarına kapalı kalır. */
export const isPrivacyDraft = (page: SiteContent['privacyPage']) =>
	[page.company, page.address, page.email, page.retention].some((value) => !value.trim() || /[[\]]/.test(value));
