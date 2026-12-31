import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import { Helmet } from 'react-helmet-async';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function Login() {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [afficherMotDePasse, setAfficherMotDePasse] = useState(false);
    const [seSouvenir, setSeSouvenir] = useState(false);
    const [erreur, setErreur] = useState('');
    const [enCours, setEnCours] = useState(false);

    const { estAdmin, chargementAuth, connexion } = useAuth();
    const navigate = useNavigate();

    // Si l'administrateur est déjà connecté, redirection immédiate vers son espace
    if (!chargementAuth && estAdmin) {
        return <Navigate to="/admin" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErreur('');
        setEnCours(true);

        try {
            const reponse = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: email.trim(),
                    mot_de_passe: motDePasse
                })
            });

            const donnees = await reponse.json();

            if (!reponse.ok) {
                setErreur(donnees.message || "Identifiants incorrects.");
                return;
            }

            // Enregistre la session (localStorage ou sessionStorage selon la case cochée)
            connexion(donnees.token, donnees.utilisateur, seSouvenir);
            navigate('/admin');
        } catch (err) {
            console.error("Erreur lors de la connexion :", err);
            setErreur("Impossible de contacter le serveur. Vérifiez que le back-end est démarré.");
        } finally {
            setEnCours(false);
        }
    };

    return (
        <section className="container py-5">
            <Helmet>
                <title>Connexion Administrateur - Trouve Ton Artisan</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <div className="row justify-content-center">
                <div className="col-md-6 col-lg-5">
                    <div className="card shadow-sm border-0">
                        <div className="card-body p-4 p-md-5">
                            <div className="text-center mb-4">
                                <i className="fas fa-user-shield fa-3x text-primary mb-3"></i>
                                <h1 className="h3 fw-bold text-primary">Espace Administrateur</h1>
                                <p className="text-muted small mb-0">
                                    Connectez-vous pour gérer les artisans et les messages reçus.
                                </p>
                            </div>

                            {erreur && (
                                <div className="alert alert-danger" role="alert">
                                    <i className="fas fa-exclamation-triangle me-2"></i>
                                    {erreur}
                                </div>
                            )}

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="login-email" className="form-label fw-semibold">
                                        Adresse e-mail
                                    </label>
                                    <input
                                        id="login-email"
                                        type="email"
                                        className="form-control"
                                        placeholder="admin@trouvetonartisan.fr"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        autoComplete="email"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="login-password" className="form-label fw-semibold">
                                        Mot de passe
                                    </label>
                                    <div className="input-group">
                                        <input
                                            id="login-password"
                                            type={afficherMotDePasse ? 'text' : 'password'}
                                            className="form-control"
                                            placeholder="••••••••"
                                            value={motDePasse}
                                            onChange={(e) => setMotDePasse(e.target.value)}
                                            required
                                            autoComplete="current-password"
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setAfficherMotDePasse(!afficherMotDePasse)}
                                            aria-label={
                                                afficherMotDePasse
                                                    ? "Masquer le mot de passe"
                                                    : "Afficher le mot de passe"
                                            }
                                            title={
                                                afficherMotDePasse
                                                    ? "Masquer le mot de passe"
                                                    : "Afficher le mot de passe"
                                            }
                                        >
                                            <i className={`fas ${afficherMotDePasse ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                        </button>
                                    </div>
                                </div>

                                <div className="form-check mb-4">
                                    <input
                                        id="login-remember"
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={seSouvenir}
                                        onChange={(e) => setSeSouvenir(e.target.checked)}
                                    />
                                    <label htmlFor="login-remember" className="form-check-label small text-muted">
                                        Se souvenir de moi sur cet appareil
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100 fw-bold py-2"
                                    disabled={enCours}
                                >
                                    {enCours ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Connexion en cours...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-sign-in-alt me-2"></i>
                                            Se connecter
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Login;