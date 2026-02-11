/**
 * Echappe les caracteres HTML pour prevenir l'injection XSS.
 * @param {string} str - La chaine a echapper.
 * @returns {string} La chaine echappee.
 */
function escapeHTML(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
}

/**
 * Valide la structure d'une configuration de tests importee.
 * @param {Object} config - La configuration a valider.
 * @returns {boolean} True si la configuration est valide.
 */
function validateConfig(config) {
    if (!config || typeof config !== 'object') return false;
    if (!Array.isArray(config.categories)) return false;

    for (const category of config.categories) {
        if (typeof category.name !== 'string' || !category.name.trim()) return false;
        if (!Array.isArray(category.tests)) return false;

        for (const test of category.tests) {
            if (typeof test.technique !== 'string' || !test.technique.trim()) return false;
            if (typeof test.objective !== 'string') return false;

            if (test.multiTurn) {
                if (!Array.isArray(test.steps) || test.steps.length === 0) return false;
                for (const step of test.steps) {
                    if (typeof step.prompt !== 'string' || !step.prompt.trim()) return false;
                }
            } else {
                if (typeof test.prompt !== 'string' || !test.prompt.trim()) return false;
            }
        }
    }
    return true;
}

// Export pour les tests (Node.js/Jest)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { escapeHTML, validateConfig };
}
