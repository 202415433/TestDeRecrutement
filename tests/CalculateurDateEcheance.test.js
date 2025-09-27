const CalculateurDateEcheance = require('../src/CalculateurDateEcheance.js');
const { TestFramework, Assert } = require('./TestFramework.js');

// Ma classe pour tester le calculateur
class TestsCalculateurDateEcheance {
    
    constructor() {
        this.calculateur = new CalculateurDateEcheance();
        this.testFramework = new TestFramework();
    }
    
    // Fonction qui ajoute tous les tests
    enregistrerTests() {
        // Tests pour vérifier les paramètres
        this.testFramework.test(
            "Validation - Date invalide doit lever une exception",
            () => this.testDateInvalide()
        );
        
        this.testFramework.test(
            "Validation - Délai négatif doit lever une exception",
            () => this.testDelaiNegatif()
        );
        
        this.testFramework.test(
            "Validation - Soumission hors heures ouvrables doit lever une exception",
            () => this.testSoumissionHorsHeuresOuvrables()
        );
        
        this.testFramework.test(
            "Validation - Soumission weekend doit lever une exception",
            () => this.testSoumissionWeekend()
        );
        
        // Tests des calculs simples
        this.testFramework.test(
            "Calcul de base - Délai zéro retourne la même date",
            () => this.testDelaiZero()
        );
        
        this.testFramework.test(
            "Calcul de base - Ajout de quelques heures dans la même journée",
            () => this.testAjoutHeuresMemeJour()
        );
        
        this.testFramework.test(
            "Calcul de base - Passage au jour suivant",
            () => this.testPassageJourSuivant()
        );
        
        this.testFramework.test(
            "Calcul de base - Exemple de l'énoncé (14h12 mardi + 16h = 14h12 jeudi)",
            () => this.testExempleEnonce()
        );
        
        // Tests des cas difficiles
        this.testFramework.test(
            "Cas limite - Soumission en fin de journée",
            () => this.testSoumissionFinJournee()
        );
        
        this.testFramework.test(
            "Cas limite - Soumission vendredi avec passage weekend",
            () => this.testPassageWeekend()
        );
        
        this.testFramework.test(
            "Cas limite - Délai exact d'une journée complète",
            () => this.testDelaiJourneeComplete()
        );
        
        this.testFramework.test(
            "Cas limite - Délai de plusieurs semaines",
            () => this.testDelaiPlusieursJours()
        );
        
        // Tests des fonctions utiles
        this.testFramework.test(
            "Utilitaire - Création de date de soumission valide",
            () => this.testCreationDateSoumissionValide()
        );
        
        this.testFramework.test(
            "Utilitaire - Vérification heures ouvrables",
            () => this.testVerificationHeuresOuvrables()
        );
    }
    
    // Fonction pour lancer tous les tests
    async executerTests(verbose = false) {
        this.enregistrerTests();
        await this.testFramework.run(verbose);
        return this.testFramework.results.failed === 0;
    }
    
    // Tests pour vérifier les paramètres d'entrée
    
    testDateInvalide() {
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance("pas une date", 8),
            "Date invalide",
            "Une date invalide doit lever une exception"
        );
        
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(new Date("invalid"), 8),
            "Date invalide",
            "Une date invalide doit lever une exception"
        );
    }
    
    testDelaiNegatif() {
        const dateSoumission = new Date(2024, 0, 15, 10, 0); // Lundi 15 janvier 2024, 10h00
        
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(dateSoumission, -5),
            "Delai invalide",
            "Un délai négatif doit lever une exception"
        );
    }
    
    testSoumissionHorsHeuresOuvrables() {
        // Test soumission trop tôt (8h00)
        const dateTropTot = new Date(2024, 0, 15, 8, 0); // Lundi 8h00
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(dateTropTot, 8),
            "Heures non ouvrables",
            "Soumission à 8h00 doit lever une exception"
        );
        
        // Test soumission trop tard (17h00)
        const dateTropTard = new Date(2024, 0, 15, 17, 0); // Lundi 17h00
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(dateTropTard, 8),
            "Heures non ouvrables",
            "Soumission à 17h00 doit lever une exception"
        );
    }
    
    testSoumissionWeekend() {
        // Test samedi
        const dateSamedi = new Date(2024, 0, 13, 10, 0); // Samedi 10h00
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(dateSamedi, 8),
            "Heures non ouvrables",
            "Soumission le samedi doit lever une exception"
        );
        
        // Test dimanche
        const dateDimanche = new Date(2024, 0, 14, 10, 0); // Dimanche 10h00
        Assert.assertThrows(
            () => this.calculateur.calculerDateEcheance(dateDimanche, 8),
            "Heures non ouvrables",
            "Soumission le dimanche doit lever une exception"
        );
    }
    
    // Tests des calculs de base
    
    testDelaiZero() {
        const dateSoumission = new Date(2024, 0, 15, 10, 30); // Lundi 15 janvier 2024, 10h30
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 0);
        
        Assert.assertDateEqual(
            resultat,
            dateSoumission,
            "Un délai de 0 heure doit retourner la même date"
        );
    }
    
    testAjoutHeuresMemeJour() {
        const dateSoumission = new Date(2024, 0, 15, 10, 0); // Lundi 15 janvier 2024, 10h00
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 3);
        const attendu = new Date(2024, 0, 15, 13, 0); // Même jour, 13h00
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Ajout de 3 heures dans la même journée"
        );
    }
    
    testPassageJourSuivant() {
        const dateSoumission = new Date(2024, 0, 15, 15, 0); // Lundi 15 janvier 2024, 15h00
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 4);
        const attendu = new Date(2024, 0, 16, 11, 0); // Mardi 16 janvier 2024, 11h00
        
        // 15h + 2h = 17h (fin de journée lundi)
        // Reste 2h à ajouter -> 9h + 2h = 11h mardi
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Passage au jour suivant avec 4 heures depuis 15h00"
        );
    }
    
    testExempleEnonce() {
        // Exemple de l'énoncé : soumission mardi 14h12, délai 16h, résolution jeudi 14h12
        const dateSoumission = new Date(2024, 0, 16, 14, 12); // Mardi 16 janvier 2024, 14h12
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 16);
        const attendu = new Date(2024, 0, 18, 14, 12); // Jeudi 18 janvier 2024, 14h12
        
        // Mardi 14h12 + (17h-14h12) = Mardi 17h00 (fin de journée) -> reste 13h12
        // Mercredi 9h00 + 8h = Mercredi 17h00 (fin de journée) -> reste 5h12
        // Jeudi 9h00 + 5h12 = Jeudi 14h12
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Exemple de l'énoncé : mardi 14h12 + 16h = jeudi 14h12"
        );
    }
    
    // Tests des cas difficiles
    
    testSoumissionFinJournee() {
        const dateSoumission = new Date(2024, 0, 15, 16, 59); // Lundi 16h59
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 2);
        const attendu = new Date(2024, 0, 16, 10, 59); // Mardi 10h59
        
        // 16h59 + 1 minute = 17h00 (fin de journée lundi)
        // Reste 1h59 -> 9h00 + 1h59 = 10h59 mardi
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Soumission en fin de journée doit passer au jour suivant"
        );
    }
    
    testPassageWeekend() {
        const dateSoumission = new Date(2024, 0, 19, 15, 0); // Vendredi 19 janvier 2024, 15h00
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 4);
        const attendu = new Date(2024, 0, 22, 11, 0); // Lundi 22 janvier 2024, 11h00
        
        // Vendredi 15h + 2h = Vendredi 17h (fin de semaine)
        // Weekend ignoré
        // Lundi 9h + 2h = Lundi 11h
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Passage du vendredi au lundi suivant"
        );
    }
    
    testDelaiJourneeComplete() {
        const dateSoumission = new Date(2024, 0, 15, 9, 0); // Lundi 9h00
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 8);
        const attendu = new Date(2024, 0, 16, 9, 0); // Mardi 9h00
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Délai d'exactement 8 heures (1 jour ouvrable complet)"
        );
    }
    
    testDelaiPlusieursJours() {
        const dateSoumission = new Date(2024, 0, 15, 10, 0); // Lundi 10h00
        const resultat = this.calculateur.calculerDateEcheance(dateSoumission, 24); // 3 jours ouvrables
        const attendu = new Date(2024, 0, 18, 10, 0); // Jeudi 10h00
        
        Assert.assertDateEqual(
            resultat,
            attendu,
            "Délai de 24 heures (3 jours ouvrables)"
        );
    }
    
    // Tests des fonctions utiles
    
    testCreationDateSoumissionValide() {
        // Test création date valide
        const date = this.calculateur.creerDateSoumission(2024, 1, 15, 10, 30);
        Assert.assertNotNull(date, "La date créée ne doit pas être null");
        Assert.assertEqual(date.getHours(), 10, "L'heure doit être correcte");
        Assert.assertEqual(date.getMinutes(), 30, "Les minutes doivent être correctes");
        
        // Test création date invalide (weekend)
        Assert.assertThrows(
            () => this.calculateur.creerDateSoumission(2024, 1, 13, 10, 0), // Samedi
            "Date hors heures ouvrables",
            "Création d'une date de weekend doit lever une exception"
        );
    }
    
    testVerificationHeuresOuvrables() {
        // Test avec une date valide
        const dateValide = new Date(2024, 0, 15, 10, 0); // Lundi 10h00
        Assert.assertTrue(
            this.calculateur.estPendantHeuresOuvrables(dateValide),
            "Lundi 10h00 doit être considéré comme heures ouvrables"
        );
        
        // Test avec une date invalide (weekend)
        const dateWeekend = new Date(2024, 0, 13, 10, 0); // Samedi 10h00
        Assert.assertFalse(
            this.calculateur.estPendantHeuresOuvrables(dateWeekend),
            "Samedi 10h00 ne doit pas être considéré comme heures ouvrables"
        );
        
        // Test avec une heure invalide
        const heureInvalide = new Date(2024, 0, 15, 18, 0); // Lundi 18h00
        Assert.assertFalse(
            this.calculateur.estPendantHeuresOuvrables(heureInvalide),
            "Lundi 18h00 ne doit pas être considéré comme heures ouvrables"
        );
    }
}

// Export pour utilisation dans le runner de tests
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TestsCalculateurDateEcheance;
}
