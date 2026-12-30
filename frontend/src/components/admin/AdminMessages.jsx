import React, { useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Formate une date ISO SQL en date lisible en français
const formaterDate = (dateIso) => {
    if (!dateIso) return 'Date inconnue';
    return new Date(dateIso).toLocaleString('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
};

function AdminMessages({ messages, token, onRafraichir, onSessionExpiree }) {
    const [actionEnCoursId, setActionEnCoursId] = useState(null);
    const [messageSucces, setMessageSucces] = useState('');
    const [messageErreur, setMessageErreur] = useState('');

    // Bascule le statut lu / non lu (PATCH /api/contact/:id/lu)
    const gererStatutLu = async (msg) => {
        setMessageSucces('');
        setMessageErreur('');
        setActionEnCoursId(msg.id);

        try {
            const reponse = await fetch(`${API_URL}/api/contact/${msg.id}/lu`, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (reponse.status === 401 || reponse.status === 403) {
                onSessionExpiree();
                return;
            }

            const donnees = await reponse.json();

            if (!reponse.ok) {
                setMessageErreur(donnees.message || "Erreur lors de la mise à jour du message.");
                return;
            }

            await onRafraichir();
        } catch (erreur) {
            console.error("Erreur lors de la mise à jour du message :", erreur);
            setMessageErreur("Impossible de joindre le serveur.");
        } finally {
            setActionEnCoursId(null);
        }
    };

    // Supprime définitivement un message (DELETE /api/contact/:id)
    const gererSuppression = async (msg) => {
        const confirme = window.confirm(
            `Supprimer définitivement le message de "${msg.nom}" ?`
        );
        if (!confirme) return;

        setMessageSucces('');
        setMessageErreur('');
        setActionEnCoursId(msg.id);

        try {
            const reponse = await fetch(`${API_URL}/api/contact/${msg.id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (reponse.status === 401 || reponse.status === 403) {
                onSessionExpiree();
                return;
            }

            const donnees = await reponse.json();

            if (!reponse.ok) {
                setMessageErreur(donnees.message || "Erreur lors de la suppression du message.");
                return;
            }

            setMessageSucces(donnees.message || "Message supprimé avec succès.");
            await onRafraichir();
        } catch (erreur) {
            console.error("Erreur lors de la suppression du message :", erreur);
            setMessageErreur("Impossible de joindre le serveur.");
        } finally {
            setActionEnCoursId(null);
        }
    };

    return (
        <div>
            {messageSucces && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                    <i className="fas fa-check-circle me-2"></i>
                    {messageSucces}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Fermer"
                        onClick={() => setMessageSucces('')}
                    ></button>
                </div>
            )}

            {messageErreur && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    {messageErreur}
                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Fermer"
                        onClick={() => setMessageErreur('')}
                    ></button>
                </div>
            )}

            {messages.length === 0 ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body text-center py-5 text-muted">
                        <i className="fas fa-inbox fa-3x mb-3"></i>
                        <p className="mb-0">Aucun message reçu pour le moment.</p>
                    </div>
                </div>
            ) : (
                <div className="d-flex flex-column gap-3">
                    {messages.map((msg) => {
                        const estLu = Boolean(msg.est_lu);
                        const occupe = actionEnCoursId === msg.id;

                        return (
                            <div
                                key={msg.id}
                                className={`card shadow-sm ${estLu ? 'border-light' : 'border-primary border-2'}`}
                            >
                                <div className="card-body">
                                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                        <div>
                                            <span className={`badge me-2 ${estLu ? 'bg-secondary' : 'bg-danger'}`}>
                                                {estLu ? 'Lu' : 'Non lu'}
                                            </span>
                                            <span className="badge bg-light text-dark border me-2">
                                                {msg.nom_artisan
                                                    ? `Artisan : ${msg.nom_artisan}`
                                                    : 'Contact général'}
                                            </span>
                                            <h3 className="h5 d-inline fw-bold text-primary">
                                                {msg.objet}
                                            </h3>
                                        </div>

                                        <small className="text-muted">
                                            <i className="far fa-clock me-1"></i>
                                            {formaterDate(msg.date_envoi)}
                                        </small>
                                    </div>

                                    <p className="small text-muted mb-2">
                                        De : <strong>{msg.nom}</strong> (
                                        <a href={`mailto:${msg.email}`}>{msg.email}</a>)
                                    </p>

                                    <p
                                        className="bg-light p-3 rounded mb-3"
                                        style={{ whiteSpace: 'pre-line' }}
                                    >
                                        {msg.contenu}
                                    </p>

                                    <div className="d-flex flex-wrap justify-content-end gap-2">
                                        <button
                                            type="button"
                                            className={`btn btn-sm ${estLu ? 'btn-outline-secondary' : 'btn-outline-success'}`}
                                            onClick={() => gererStatutLu(msg)}
                                            disabled={occupe}
                                        >
                                            <i className={`fas ${estLu ? 'fa-envelope' : 'fa-envelope-open'} me-1`}></i>
                                            {estLu ? 'Marquer comme non lu' : 'Marquer comme lu'}
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => gererSuppression(msg)}
                                            disabled={occupe}
                                        >
                                            <i className="fas fa-trash-alt me-1"></i>
                                            Supprimer
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default AdminMessages;