import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Composant garde-fou qui protège l'accès aux pages réservées à l'administrateur
function PrivateRoute({ children }) {
    const { estAdmin, chargementAuth } = useAuth();

    // Tant que le serveur vérifie le jeton au chargement, on affiche un indicateur d'attente
    if (chargementAuth) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Vérification de la session...</span>
                </div>
                <p className="mt-3 text-muted">Vérification de votre accès administrateur...</p>
            </div>
        );
    }

    // Si non connecté ou pas administrateur -> redirection vers la page de connexion
    if (!estAdmin) {
        return <Navigate to="/login" replace />;
    }

    // Accès autorisé : on affiche le composant protégé
    return children;
}

export default PrivateRoute;