import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminArtisans from './admin/AdminArtisans';
import AdminMessages from './admin/AdminMessages';

import { Helmet } from 'react-helmet-async';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function AdminDashboard() {
    const { token, utilisateur, deconnexion } = useAuth();
    const navigate = useNavigate();

    const [ongletActif, setOngletActif] = useState('artisans');
    const [artisans, setArtisans] = useState([]);
    const [specialites, setSpecialites] = useState([]);
    const [messages, setMessages] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreurGlobale, setErreurGlobale] = useState('');

    // Déconnecte proprement si le jeton JWT expire pendant l'utilisation du tableau de bord
    const gererSessionExpiree = useCallback(() => {
        deconnexion();
        navigate('/login');
    }, [deconnexion, navigate]);

    // Charge en parallèle les artisans, les spécialités et les messages
    const chargerDonnees = useCallback(async () => {
        setErreurGlobale('');

        try {
            const [resArtisans, resSpecialites, resMessages] = await Promise.all([
                fetch(`${API_URL}/api/artisans`),
                fetch(`${API_URL}/api/categories/specialites`),
                fetch(`${API_URL}/api/contact`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                })
            ]);

            if (resMessages.status === 401 || resMessages.status === 403) {
                gererSessionExpiree();
                return;
            }

            if (!resArtisans.ok || !resSpecialites.ok || !resMessages.ok) {
                setErreurGlobale("Certaines données n'ont pas pu être chargées depuis l'API.");
                return;
            }

            const [dataArtisans, dataSpecialites, dataMessages] = await Promise.all([
                resArtisans.json(),
                resSpecialites.json(),
                resMessages.json()
            ]);

            setArtisans(Array.isArray(dataArtisans) ? dataArtisans : []);
            setSpecialites(Array.isArray(dataSpecialites) ? dataSpecialites : []);
            setMessages(Array.isArray(dataMessages) ? dataMessages : []);
        } catch (erreur) {
            console.error("Erreur lors du chargement du tableau de bord :", erreur);
            setErreurGlobale("Impossible de contacter le serveur back-end.");
        } finally {
            setChargement(false);
        }
    }, [token, gererSessionExpiree]);

    useEffect(() => {
        chargerDonnees();
    }, [chargerDonnees]);

    const nbNonLus = messages.filter((m) => !m.est_lu).length;

    return (
        <section className="container py-5">
            <Helmet>
                 <title>Tableau de bord Administrateur - Trouve Ton Artisan</title>
                 <meta name="robots" content="noindex, nofollow" />
        </Helmet>
            {/* En-tête du tableau de bord */}
            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
                <div>
                    <h1 className="h2 fw-bold text-primary mb-1">
                        <i className="fas fa-tools me-2"></i>
                        Tableau de bord Administrateur
                    </h1>
                    <p className="text-muted mb-0">
                        Connecté en tant que <strong>{utilisateur?.nom || utilisateur?.email}</strong> ({utilisateur?.role})
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-danger mt-3 mt-md-0"
                    onClick={gererSessionExpiree}
                >
                    <i className="fas fa-sign-out-alt me-2"></i>
                    Déconnexion
                </button>
            </div>

            {erreurGlobale && (
                <div className="alert alert-danger" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {erreurGlobale}
                </div>
            )}

            {/* Cartes récapitulatives rapides */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center justify-content-between">
                            <div>
                                <div className="text-muted small">Artisans référencés</div>
                                <div className="h3 fw-bold text-primary mb-0">{artisans.length}</div>
                            </div>
                            <i className="fas fa-hard-hat fa-2x text-primary opacity-50"></i>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center justify-content-between">
                            <div>
                                <div className="text-muted small">Messages reçus</div>
                                <div className="h3 fw-bold text-primary mb-0">{messages.length}</div>
                            </div>
                            <i className="fas fa-envelope fa-2x text-primary opacity-50"></i>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center justify-content-between">
                            <div>
                                <div className="text-muted small">Messages non lus</div>
                                <div className={`h3 fw-bold mb-0 ${nbNonLus > 0 ? 'text-danger' : 'text-success'}`}>
                                    {nbNonLus}
                                </div>
                            </div>
                            <i className="fas fa-bell fa-2x text-primary opacity-50"></i>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation par onglets */}
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link fw-bold ${ongletActif === 'artisans' ? 'active text-primary' : 'text-muted'}`}
                        onClick={() => setOngletActif('artisans')}
                    >
                        <i className="fas fa-users-cog me-2"></i>
                        Artisans ({artisans.length})
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        type="button"
                        className={`nav-link fw-bold ${ongletActif === 'messages' ? 'active text-primary' : 'text-muted'}`}
                        onClick={() => setOngletActif('messages')}
                    >
                        <i className="fas fa-inbox me-2"></i>
                        Messages ({messages.length})
                        {nbNonLus > 0 && (
                            <span className="badge bg-danger ms-2">{nbNonLus} non lu{nbNonLus > 1 ? 's' : ''}</span>
                        )}
                    </button>
                </li>
            </ul>

            {/* Contenu de l'onglet sélectionné */}
            {chargement ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Chargement...</span>
                    </div>
                    <p className="mt-3 text-muted">Chargement des données d&apos;administration...</p>
                </div>
            ) : ongletActif === 'artisans' ? (
                <AdminArtisans
                    artisans={artisans}
                    specialites={specialites}
                    token={token}
                    onRafraichir={chargerDonnees}
                    onSessionExpiree={gererSessionExpiree}
                />
            ) : (
                <AdminMessages
                    messages={messages}
                    token={token}
                    onRafraichir={chargerDonnees}
                    onSessionExpiree={gererSessionExpiree}
                />
            )}
        </section>
    );
}

export default AdminDashboard;