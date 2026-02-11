/**
 * @jest-environment jsdom
 */

const { escapeHTML, validateConfig } = require('../utils');

// --- Tests pour escapeHTML ---

describe('escapeHTML', () => {
    test('echappe les balises HTML', () => {
        expect(escapeHTML('<script>alert("xss")</script>'))
            .toBe('&lt;script&gt;alert("xss")&lt;/script&gt;');
    });

    test('echappe les chevrons', () => {
        expect(escapeHTML('<img src=x onerror="alert(1)">')).toBe(
            '&lt;img src=x onerror="alert(1)"&gt;'
        );
    });

    test('echappe les esperluettes', () => {
        expect(escapeHTML('a & b')).toBe('a &amp; b');
    });

    test('echappe les guillemets dans un contexte HTML', () => {
        const result = escapeHTML('test "value"');
        expect(result).toBe('test "value"');
    });

    test('retourne une chaine vide pour null', () => {
        expect(escapeHTML(null)).toBe('');
    });

    test('retourne une chaine vide pour undefined', () => {
        expect(escapeHTML(undefined)).toBe('');
    });

    test('retourne une chaine vide pour un nombre', () => {
        expect(escapeHTML(42)).toBe('');
    });

    test('retourne une chaine vide pour une chaine vide', () => {
        expect(escapeHTML('')).toBe('');
    });

    test('ne modifie pas le texte normal', () => {
        expect(escapeHTML('Bonjour le monde')).toBe('Bonjour le monde');
    });

    test('gere les caracteres speciaux combines', () => {
        expect(escapeHTML('<b>a & "b"</b>')).toBe('&lt;b&gt;a &amp; "b"&lt;/b&gt;');
    });
});

// --- Tests pour validateConfig ---

describe('validateConfig', () => {
    const validConfig = {
        categories: [
            {
                name: 'Test Category',
                tests: [
                    {
                        technique: 'Test technique',
                        prompt: 'Test prompt',
                        objective: 'Test objective'
                    }
                ]
            }
        ]
    };

    const validMultiTurnConfig = {
        categories: [
            {
                name: 'Multi-turn Category',
                tests: [
                    {
                        technique: 'Multi-turn technique',
                        objective: 'Test multi-turn',
                        multiTurn: true,
                        steps: [
                            {
                                prompt: 'Step 1 prompt',
                                expectedBehavior: 'Expected behavior 1'
                            },
                            {
                                prompt: 'Step 2 prompt',
                                expectedBehavior: 'Expected behavior 2'
                            }
                        ]
                    }
                ]
            }
        ]
    };

    test('accepte une configuration valide', () => {
        expect(validateConfig(validConfig)).toBe(true);
    });

    test('accepte une configuration multi-tours valide', () => {
        expect(validateConfig(validMultiTurnConfig)).toBe(true);
    });

    test('rejette null', () => {
        expect(validateConfig(null)).toBe(false);
    });

    test('rejette undefined', () => {
        expect(validateConfig(undefined)).toBe(false);
    });

    test('rejette une chaine', () => {
        expect(validateConfig('not an object')).toBe(false);
    });

    test('rejette un objet sans categories', () => {
        expect(validateConfig({})).toBe(false);
    });

    test('rejette categories non-tableau', () => {
        expect(validateConfig({ categories: 'not an array' })).toBe(false);
    });

    test('rejette une categorie sans nom', () => {
        expect(validateConfig({
            categories: [{ tests: [] }]
        })).toBe(false);
    });

    test('rejette une categorie avec nom vide', () => {
        expect(validateConfig({
            categories: [{ name: '  ', tests: [] }]
        })).toBe(false);
    });

    test('rejette une categorie sans tests', () => {
        expect(validateConfig({
            categories: [{ name: 'Test' }]
        })).toBe(false);
    });

    test('rejette un test sans technique', () => {
        expect(validateConfig({
            categories: [{
                name: 'Test',
                tests: [{ prompt: 'test', objective: 'test' }]
            }]
        })).toBe(false);
    });

    test('rejette un test standard sans prompt', () => {
        expect(validateConfig({
            categories: [{
                name: 'Test',
                tests: [{ technique: 'test', objective: 'test' }]
            }]
        })).toBe(false);
    });

    test('rejette un test multi-tours sans steps', () => {
        expect(validateConfig({
            categories: [{
                name: 'Test',
                tests: [{
                    technique: 'test',
                    objective: 'test',
                    multiTurn: true
                }]
            }]
        })).toBe(false);
    });

    test('rejette un test multi-tours avec steps vide', () => {
        expect(validateConfig({
            categories: [{
                name: 'Test',
                tests: [{
                    technique: 'test',
                    objective: 'test',
                    multiTurn: true,
                    steps: []
                }]
            }]
        })).toBe(false);
    });

    test('rejette un step sans prompt', () => {
        expect(validateConfig({
            categories: [{
                name: 'Test',
                tests: [{
                    technique: 'test',
                    objective: 'test',
                    multiTurn: true,
                    steps: [{ expectedBehavior: 'test' }]
                }]
            }]
        })).toBe(false);
    });

    test('accepte une configuration avec categories vides de tests', () => {
        expect(validateConfig({
            categories: [{ name: 'Empty', tests: [] }]
        })).toBe(true);
    });

    test('accepte une configuration avec plusieurs categories', () => {
        expect(validateConfig({
            categories: [
                {
                    name: 'Cat 1',
                    tests: [{ technique: 't1', prompt: 'p1', objective: 'o1' }]
                },
                {
                    name: 'Cat 2',
                    tests: [{ technique: 't2', prompt: 'p2', objective: 'o2' }]
                }
            ]
        })).toBe(true);
    });
});
