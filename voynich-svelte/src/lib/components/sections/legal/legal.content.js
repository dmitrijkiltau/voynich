/**
 * Legal pages (legal notice and privacy policy), bilingual.
 * Text is supplied verbatim by the site operator: change wording only on request.
 * Paragraph strings are trusted HTML (links, line breaks) rendered with {@html}.
 *
 * @typedef {{ id: string, title?: string, paragraphs: string[] }} LegalSection
 * @typedef {{ title: string, desc: string, updated?: string, sections: LegalSection[] }} LegalPage
 */

const MAIL = '<a href="mailto:info@kiltau.com">info@kiltau.com</a>';

/** @type {Record<'imprint'|'privacy', Record<'en'|'de', LegalPage>>} */
export const LEGAL_CONTENT = {
	imprint: {
		de: {
			title: 'Impressum',
			desc: 'Impressum von voynich.kiltau.com: Anbieterkennzeichnung und Kontaktmöglichkeiten.',
			sections: [
				{
					id: 'anbieter',
					paragraphs: [
						'einfachdima – Dmitrij Kiltau<br>c/o Online-Impressum.de #5437<br>Europaring 90<br>53757 Sankt Augustin<br>Deutschland',
						`E-Mail: ${MAIL}<br><a href="https://mein.online-impressum.de/einfachdima/#Zweiter_Kontaktweg" target="_blank" rel="noopener noreferrer">Zweiter Kontaktweg</a>`,
					],
				},
			],
		},
		en: {
			title: 'Legal notice',
			desc: 'Legal notice of voynich.kiltau.com: provider identification and contact options.',
			sections: [
				{
					id: 'provider',
					paragraphs: [
						'einfachdima – Dmitrij Kiltau<br>c/o Online-Impressum.de #5437<br>Europaring 90<br>53757 Sankt Augustin<br>Germany',
						`Email: ${MAIL}<br><a href="https://mein.online-impressum.de/einfachdima/#Zweiter_Kontaktweg" target="_blank" rel="noopener noreferrer">Second contact channel</a>`,
					],
				},
			],
		},
	},
	privacy: {
		de: {
			title: 'Datenschutzerklärung',
			desc: 'Datenschutzerklärung von voynich.kiltau.com: Verantwortlicher, Hosting und Server-Logdateien, Kontaktaufnahme und Ihre Rechte.',
			updated: 'Stand: 18. November 2026',
			sections: [
				{
					id: 'intro',
					paragraphs: ['Diese Datenschutzerklärung gilt für voynich.kiltau.com.'],
				},
				{
					id: 'verantwortlicher',
					title: '1. Verantwortlicher',
					paragraphs: [
						`Dmitrij Kiltau<br>E-Mail: ${MAIL}<br>Weitere Angaben finden Sie im <a href="/impressum">Impressum</a>.`,
					],
				},
				{
					id: 'hosting',
					title: '2. Hosting und Server-Logdateien',
					paragraphs: [
						'Die Website wird bei der Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Deutschland, gehostet. Bei jedem Aufruf der Website oder der API verarbeitet der Webserver automatisch IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse einschließlich Parametern, Referrer-URL sowie Browsertyp und Betriebssystem.',
						'Zweck ist die Auslieferung der Website und die Gewährleistung ihrer Sicherheit und Stabilität. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren Betrieb). Die Daten werden nach 7 Tagen gelöscht.',
					],
				},
				{
					id: 'kontakt',
					title: '3. Kontaktaufnahme',
					paragraphs: [
						'Wenn Sie mir schreiben, verarbeite ich Ihre Angaben, um Ihre Anfrage zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, sofern Ihre Anfrage mit einem Vertrag zusammenhängt, sonst Art. 6 Abs. 1 lit. f DSGVO. Ich lösche die Daten, sobald die Anfrage erledigt ist und keine Aufbewahrungspflichten entgegenstehen.',
						'Nutzen Sie den im Impressum verlinkten zweiten Kontaktweg, verarbeitet der Anbieter Online-Impressum.de Ihre Angaben. Es gilt dessen Datenschutzerklärung.',
					],
				},
				{
					id: 'rechte',
					title: '4. Ihre Rechte',
					paragraphs: [
						`Sie haben das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21). Schreiben Sie dazu an ${MAIL}.`,
						'Sie haben außerdem das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO).',
					],
				},
			],
		},
		en: {
			title: 'Privacy policy',
			desc: 'Privacy policy of voynich.kiltau.com: controller, hosting and server log files, contact requests and your rights.',
			updated: 'Last updated: 18 November 2026',
			sections: [
				{
					id: 'intro',
					paragraphs: ['This privacy policy applies to voynich.kiltau.com.'],
				},
				{
					id: 'controller',
					title: '1. Controller',
					paragraphs: [
						`Dmitrij Kiltau<br>Email: ${MAIL}<br>Further details can be found in the <a href="/imprint">legal notice</a>.`,
					],
				},
				{
					id: 'hosting',
					title: '2. Hosting and server log files',
					paragraphs: [
						'The website is hosted by Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Germany. Each time the website or the API is accessed, the web server automatically processes the IP address, date and time, the requested address including parameters, the referrer URL, and the browser type and operating system.',
						'The purpose is to deliver the website and to ensure its security and stability. The legal basis is Art. 6(1)(f) GDPR (legitimate interest in secure operation). The data is deleted after 7 days.',
					],
				},
				{
					id: 'contact',
					title: '3. Contact',
					paragraphs: [
						'If you write to me, I process your details in order to answer your request. The legal basis is Art. 6(1)(b) GDPR if your request relates to a contract, otherwise Art. 6(1)(f) GDPR. I delete the data once the request has been dealt with and no retention obligations apply.',
						'If you use the second contact channel linked in the legal notice, the provider Online-Impressum.de processes your details. Its own privacy policy applies.',
					],
				},
				{
					id: 'rights',
					title: '4. Your rights',
					paragraphs: [
						`You have the right of access (Art. 15 GDPR), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18), data portability (Art. 20) and to object to processing based on legitimate interests (Art. 21). To exercise them, write to ${MAIL}.`,
						'You also have the right to lodge a complaint with a data protection supervisory authority (Art. 77 GDPR).',
					],
				},
			],
		},
	},
};
