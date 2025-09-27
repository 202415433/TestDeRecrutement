class TestFramework {
    constructor() {
        this.tests = [];
        this.results = {
            passed: 0,
            failed: 0,
            total: 0
        };
    }
    
    // Fonction pour ajouter un test
    test(description, testFunction) {
        this.tests.push({
            description,
            testFunction
        });
    }
    
    // Fonction pour lancer tous les tests
    async run(verbose = false) {
        console.log("Je lance tous mes tests...\n");
        
        for (const test of this.tests) {
            this.results.total++;
            
            try {
                await test.testFunction();
                this.results.passed++;
                
                if (verbose) {
                    console.log(`REUSSI: ${test.description}`);
                }
            } catch (error) {
                this.results.failed++;
                console.log(`ECHEC: ${test.description}`);
                console.log(`   Erreur: ${error.message}`);
                
                if (verbose && error.stack) {
                    console.log(`   Stack: ${error.stack}`);
                }
            }
        }
        
        this._afficherResultats();
    }
    
    // Fonction pour afficher les résultats
    _afficherResultats() {
        console.log("\n" + "=".repeat(50));
        console.log("RESULTATS DES TESTS");
        console.log("=".repeat(50));
        console.log(`Total: ${this.results.total}`);
        console.log(`Reussis: ${this.results.passed}`);
        console.log(`Echecs: ${this.results.failed}`);
        
        const pourcentage = this.results.total > 0 
            ? Math.round((this.results.passed / this.results.total) * 100)
            : 0;
        
        console.log(`Taux de reussite: ${pourcentage}%`);
        
        if (this.results.failed === 0) {
            console.log("\nSuper ! Tous mes tests marchent !");
        } else {
            console.log(`\nOups, ${this.results.failed} test(s) ne marchent pas...`);
        }
    }
}

// Mes fonctions pour vérifier que tout va bien
class Assert {
    
    // Vérifie que deux choses sont pareilles
    static assertEqual(actual, expected, message = "") {
        if (actual !== expected) {
            throw new Error(`${message} - Attendu: ${expected}, Reçu: ${actual}`);
        }
    }
    
    // Vérifie que c'est vrai
    static assertTrue(value, message = "") {
        if (!value) {
            throw new Error(`${message} - Attendu: true, Reçu: ${value}`);
        }
    }
    
    // Vérifie que c'est faux
    static assertFalse(value, message = "") {
        if (value) {
            throw new Error(`${message} - Attendu: false, Reçu: ${value}`);
        }
    }
    
    // Vérifie qu'une fonction fait une erreur
    static assertThrows(func, expectedErrorMessage = null, message = "") {
        try {
            func();
            throw new Error(`${message} - Une exception était attendue mais aucune n'a été levée`);
        } catch (error) {
            if (expectedErrorMessage && !error.message.includes(expectedErrorMessage)) {
                throw new Error(`${message} - Message d'erreur attendu: "${expectedErrorMessage}", Reçu: "${error.message}"`);
            }
        }
    }
    
    // Vérifie que deux dates sont pareilles
    static assertDateEqual(actual, expected, message = "") {
        if (!(actual instanceof Date) || !(expected instanceof Date)) {
            throw new Error(`${message} - Les deux valeurs doivent être des objets Date`);
        }
        
        // Comparaison à la minute près (ignorer les secondes et millisecondes)
        const actualMinutes = Math.floor(actual.getTime() / 60000);
        const expectedMinutes = Math.floor(expected.getTime() / 60000);
        
        if (actualMinutes !== expectedMinutes) {
            throw new Error(`${message} - Dates différentes. Attendu: ${expected.toLocaleString()}, Reçu: ${actual.toLocaleString()}`);
        }
    }
    
    // Vérifie que ce n'est pas vide
    static assertNotNull(value, message = "") {
        if (value === null || value === undefined) {
            throw new Error(`${message} - La valeur ne doit pas être null ou undefined`);
        }
    }
}

// Export pour utilisation dans les tests
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TestFramework, Assert };
}
