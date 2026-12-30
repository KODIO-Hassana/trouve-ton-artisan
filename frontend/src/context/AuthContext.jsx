import React, { createContext, useContext, useState, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const AuthContext = createContext(null);

// Fonctions utilitaires : lisent indifféremment localStorage ("Se souvenir de moi") ou sessionStorage (session temporaire)
const lireTokenStocke = () =>
    localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');

const lireUtilisateurStocke = () => {
    const sauvegarde = localStorage.getItem('auth_user') || sessionStorage.getItem('auth_user');
    if (!sauvegarde) return null;
    try {
        return JSON.parse(sauvegarde);
    } catch {
        return null;
    }
};

// Nettoie les deux espaces de stockage pour éviter tout doublon ou reste de session
const effacerStockage = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    sessionStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_user');
};

export function AuthProvider({ children }) {
    const [token, setToken] = useState(lireTokenStocke);
    const [utilisateur, setUtilisateur] = useState(lireUtilisateurStocke);
    const [chargementAuth, setChargementAuth] = useState(() => Boolean(lireTokenStocke()));

    // Vérifie au chargement que le jeton stocké est toujours valide côté serveur (/api/auth/me)
    useEffect(() => {
        const tokenStocke = lireTokenStocke();
        if (!tokenStocke) {
            setChargementAuth(false);
            return;
        }

        const verifierSession = async () => {
            try {
                const reponse = await fetch(`${API_URL}/api/auth/me`, {
                    method: 'GET',
                    headers: {
                        Authorization: `Bearer ${tokenStocke}`
                    }
                });

                if (!reponse.ok) {
                    effacerStockage();
                    setToken(null);
                    setUtilisateur(null);
                } else {
                    const donnees = await reponse.json();
                    setUtilisateur((precedent) => ({
                        ...precedent,
                        ...donnees.utilisateur
                    }));
                }
            } catch (erreur) {
                console.error("Erreur lors de la vérification de la session :", erreur);
            } finally {
                setChargementAuth(false);
            }
        };

        verifierSession();
    }, []);

    // Enregistre la session dans localStorage (si seSouvenir = true) ou sessionStorage (sinon)
    const connexion = (nouveauToken, nouvelUtilisateur, seSouvenir = false) => {
        effacerStockage();
        const stockage = seSouvenir ? localStorage : sessionStorage;
        stockage.setItem('auth_token', nouveauToken);
        stockage.setItem('auth_user', JSON.stringify(nouvelUtilisateur));
        setToken(nouveauToken);
        setUtilisateur(nouvelUtilisateur);
    };

    const deconnexion = () => {
        effacerStockage();
        setToken(null);
        setUtilisateur(null);
    };

    const estAdmin = Boolean(token && utilisateur && utilisateur.role === 'admin');

    return (
        <AuthContext.Provider
            value={{
                token,
                utilisateur,
                estAdmin,
                chargementAuth,
                connexion,
                deconnexion
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexte = useContext(AuthContext);
    if (!contexte) {
        throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider.");
    }
    return contexte;
}