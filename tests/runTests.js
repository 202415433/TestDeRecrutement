const TestsCalculateurDateEcheance = require('./CalculateurDateEcheance.test.js');

// Fonction principale
async function executerTousLesTests() {
    console.log("MON CALCULATEUR DE DATE D'ECHEANCE");
    console.log("=" .repeat(50));
    console.log("Projet: Test technique pour Lienzo");
    console.log("Fait par: Karamba Gassama");
    console.log("Date: " + new Date().toLocaleString('fr-FR'));
    console.log("=" .repeat(50));
    
    // Vérifier les arguments de ligne de commande
    const verbose = process.argv.includes('--verbose');
    
    if (verbose) {
        console.log("Mode detaille active\n");
    }
    
    try {
        // Créer et exécuter les tests
        const testsCalculateur = new TestsCalculateurDateEcheance();
        const succes = await testsCalculateur.executerTests(verbose);
        
        // Résultat final
        console.log("\n" + "=".repeat(50));
        
        if (succes) {
            console.log("Genial ! Tous les tests marchent !");
            console.log("Le programme est pret.");
            process.exit(0);
        } else {
            console.log("Erreur...");
            console.log("Je dois corriger ca.");
            process.exit(1);
        }
        
    } catch (erreur) {
        console.error("Erreur :");
        console.error(erreur.message);
        
        if (verbose && erreur.stack) {
            console.error("Details de l'erreur:");
            console.error(erreur.stack);
        }
        
        process.exit(1);
    }
}

// Fonction d'aide
function afficherAide() {
    console.log("Usage: node tests/runTests.js [options]");
    console.log("");
    console.log("Options:");
    console.log("  --verbose    Affichage detaille des resultats de tests");
    console.log("  --help       Afficher cette aide");
    console.log("");
    console.log("Exemples:");
    console.log("  node tests/runTests.js");
    console.log("  node tests/runTests.js --verbose");
}

// Démarrage du programme
if (require.main === module) {
    if (process.argv.includes('--help')) {
        afficherAide();
        process.exit(0);
    } else {
        executerTousLesTests();
    }
}

// Export si besoin
module.exports = { executerTousLesTests };
