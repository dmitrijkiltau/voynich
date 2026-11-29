/**
 * EndpointCard chrome strings, resolved per locale.
 * @param {'en'|'de'} locale
 */
export function endpointCardContent(locale) {
	const en = {
		paramsHeading: 'Query parameters',
		paramsTable: {
			param: 'Parameter',
			type: 'Type',
			default: 'Default',
			desc: 'Description',
			required: '(required)',
		},
		responseHeading: 'Response (shortened)',
		fieldsHeading: 'Response fields',
		fieldsTable: { field: 'Field', desc: 'Description' },
		checkLink: 'Method and tables on the validation page',
		examplesHeading: 'Examples',
		tryHeading: 'Try it live',
		tryButton: 'Run live',
		tryRunning: 'Running…',
		tryHint: 'Please fill in all required fields (*).',
		tryError: 'Request failed: network error.',
	};
	const de = {
		paramsHeading: 'Query-Parameter',
		paramsTable: {
			param: 'Parameter',
			type: 'Typ',
			default: 'Standard',
			desc: 'Beschreibung',
			required: '(erforderlich)',
		},
		responseHeading: 'Response (gekürzt)',
		fieldsHeading: 'Response-Felder',
		fieldsTable: { field: 'Feld', desc: 'Beschreibung' },
		checkLink: 'Methode und Tabellen auf der Validierungsseite',
		examplesHeading: 'Beispiele',
		tryHeading: 'Live testen',
		tryButton: 'Live ausführen',
		tryRunning: 'Wird ausgeführt…',
		tryHint: 'Bitte alle Pflichtfelder (*) ausfüllen.',
		tryError: 'Anfrage fehlgeschlagen: Netzwerkfehler.',
	};
	return locale === 'de' ? de : en;
}
