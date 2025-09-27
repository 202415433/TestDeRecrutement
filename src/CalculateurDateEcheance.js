class CalculateurDateEcheance {
    
    // Les constantes pour les heures de travail
    static HEURE_DEBUT_TRAVAIL = 9;  // Le bureau ouvre à 9h
    static HEURE_FIN_TRAVAIL = 17;   // Le bureau ferme à 17h
    static HEURES_PAR_JOUR_OUVRE = 8; // 8 heures de travail par jour
    static JOUR_LUNDI = 1;
    static JOUR_VENDREDI = 5;
    
    // Fonction principale qui calcule la date d'échéance
    calculerDateEcheance(datesoumission, delaiHeuresOuvrables) {
        // D'abord on vérifie que les paramètres sont corrects
        this.validerEntrees(datesoumission, delaiHeuresOuvrables);
        
        // On fait une copie de la date pour ne pas modifier l'originale
        let dateCourante = new Date(datesoumission.getTime());
        
        // On calcule combien de jours complets et d'heures il reste
        const joursComplets = Math.floor(delaiHeuresOuvrables / CalculateurDateEcheance.HEURES_PAR_JOUR_OUVRE);
        const heuresRestantes = delaiHeuresOuvrables % CalculateurDateEcheance.HEURES_PAR_JOUR_OUVRE;
        
        // On ajoute les jours complets d'abord
        dateCourante = this.ajouterJoursOuvrables(dateCourante, joursComplets);
        
        // Puis on ajoute les heures qui restent
        dateCourante = this.ajouterHeuresOuvrables(dateCourante, heuresRestantes);
        
        return dateCourante;
    }
    
    // Fonction pour vérifier que les données sont bonnes
    validerEntrees(datesoumission, delaiHeuresOuvrables) {
        // On verifie que c'est bien une date
        if (!(datesoumission instanceof Date) || isNaN(datesoumission.getTime())) {
            throw new Error("Date invalide");
        }
        
        // On verifie que le delai est un nombre positif
        if (typeof delaiHeuresOuvrables !== 'number' || delaiHeuresOuvrables < 0) {
            throw new Error("Delai invalide");
        }
        
        // On verifie que la soumission est pendant les heures de bureau
        if (!this.estPendantHeuresOuvrables(datesoumission)) {
            throw new Error("Heures non ouvrables");
        }
    }
    
    // Fonction pour vérifier si on est pendant les heures de bureau
    estPendantHeuresOuvrables(date) {
        const jourSemaine = date.getDay(); // 0=dimanche, 1=lundi, etc.
        const heure = date.getHours();
        
        // Est-ce que c'est un jour de semaine ?
        const estJourDeSemaine = jourSemaine >= CalculateurDateEcheance.JOUR_LUNDI && 
                                jourSemaine <= CalculateurDateEcheance.JOUR_VENDREDI;
        
        // Est-ce que c'est pendant les heures de bureau ?
        const estHeuresBureau = heure >= CalculateurDateEcheance.HEURE_DEBUT_TRAVAIL && 
                               heure < CalculateurDateEcheance.HEURE_FIN_TRAVAIL;
        
        return estJourDeSemaine && estHeuresBureau;
    }
    
    // Fonction pour ajouter des jours de travail
    ajouterJoursOuvrables(date, nombreJours) {
        let resultat = new Date(date.getTime());
        let joursAjoutes = 0;
        
        // On continue jusqu'à avoir ajouté tous les jours nécessaires
        while (joursAjoutes < nombreJours) {
            // On passe au jour suivant
            resultat.setDate(resultat.getDate() + 1);
            
            // Si c'est un jour de semaine, on le compte
            const jourSemaine = resultat.getDay();
            if (jourSemaine >= CalculateurDateEcheance.JOUR_LUNDI && 
                jourSemaine <= CalculateurDateEcheance.JOUR_VENDREDI) {
                joursAjoutes++;
            }
        }
        
        return resultat;
    }
    
    // Fonction pour ajouter des heures de travail
    ajouterHeuresOuvrables(date, heures) {
        if (heures === 0) {
            return new Date(date.getTime());
        }
        
        let resultat = new Date(date.getTime());
        let heuresRestantes = heures;
        
        while (heuresRestantes > 0) {
            const heureActuelle = resultat.getHours();
            const minuteActuelle = resultat.getMinutes();
            
            // Combien de temps il reste dans la journée ?
            const tempsRestantJour = CalculateurDateEcheance.HEURE_FIN_TRAVAIL - heureActuelle - (minuteActuelle / 60);
            
            if (heuresRestantes <= tempsRestantJour) {
                // On peut finir aujourd'hui
                const millisecondesAAjouter = heuresRestantes * 60 * 60 * 1000;
                resultat.setTime(resultat.getTime() + millisecondesAAjouter);
                heuresRestantes = 0;
            } else {
                // Il faut aller au jour suivant
                heuresRestantes -= tempsRestantJour;
                
                // On va au prochain jour de travail
                resultat = this.allerProchainJourOuvrable(resultat);
                resultat.setHours(CalculateurDateEcheance.HEURE_DEBUT_TRAVAIL, 0, 0, 0);
            }
        }
        
        return resultat;
    }
    
    // Fonction pour aller au prochain jour de travail
    allerProchainJourOuvrable(date) {
        let resultat = new Date(date.getTime());
        
        do {
            resultat.setDate(resultat.getDate() + 1);
        } while (!this.estJourOuvrable(resultat));
        
        return resultat;
    }
    
    // Fonction pour vérifier si c'est un jour de travail
    estJourOuvrable(date) {
        const jourSemaine = date.getDay();
        return jourSemaine >= CalculateurDateEcheance.JOUR_LUNDI && 
               jourSemaine <= CalculateurDateEcheance.JOUR_VENDREDI;
    }
    
    // Fonction utile pour créer une date de soumission valide
    creerDateSoumission(annee, mois, jour, heure, minute = 0) {
        const date = new Date(annee, mois - 1, jour, heure, minute, 0, 0);
        
        if (!this.estPendantHeuresOuvrables(date)) {
            throw new Error("Date hors heures ouvrables");
        }
        
        return date;
    }
}

// Export pour utilisation dans les tests et autres modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CalculateurDateEcheance;
}
