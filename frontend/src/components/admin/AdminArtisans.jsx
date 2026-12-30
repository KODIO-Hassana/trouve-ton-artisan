import React, { useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const FORMULAIRE_INITIAL = {
    nom: '',
    id_specialite: '',
    ville: '',
    note: '4.5',
    description: '',
    email: '',
    site: '',
    image: '',
    top: false
};

function AdminArtisans({ artisans, specialites, token, onRafraichir, onSessionExpiree }) {
    const [afficherFormulaire, setAfficherFormulaire] = useState(false);
    const [idEnEdition, setIdEnEdition] = useState(null);
    const [formulaire, setFormulaire] = useState(FORMULAIRE_INITIAL);
    const [filtre, setFiltre] = useState('');
    const [chargementFiche, setChargementFiche] = useState(false);
    const [enCoursEnvoi, setEnCoursEnvoi] = useState(false);
    const [messageSucces, setMessageSucces] = useState('');
    const [messageErreur, setMessageErreur] = useState('');

    // Regroupe les spécialités par catégorie pour un menu déroulant clair (<optgroup>)
    const specialitesParCategorie = specialites.reduce((acc, spec) => {
        if (!acc[spec.categorie]) {
            acc[spec.categorie] = [];
        }
        acc[spec.categorie].push(spec);
        return acc;
    }, {});

    // Filtre local dans le tableau Admin (par nom, métier ou ville)
    const artisansFiltres = artisans.filter((a) => {
        const terme = filtre.trim().toLowerCase();
        if (!terme) return true;
        return (
            a.nom.toLowerCase().includes(terme) ||
            a.metier.toLowerCase().includes(terme) ||
            a.ville.toLowerCase().includes(terme) ||
            a.categorie.toLowerCase().includes(terme)
        );
    });

    // Ouvre le formulaire vide en mode Création
    const ouvrirCreation = () => {
        setMessageSucces('');
        setMessageErreur('');
        setIdEnEdition(null);
        setFormulaire({
            ...FORMULAIRE_INITIAL,
            id_specialite: specialites.length > 0 ? String(specialites[0].id) : ''
        });
        setAfficherFormulaire(true);
    };

    // Charge la fiche complète d'un artisan (email, description, site...) puis ouvre le formulaire en mode Modification
    const ouvrirModification = async (artisanId) => {
        setMessageSucces('');
        setMessageErreur('');
        setChargementFiche(true);

        try {
            const reponse = await fetch(`${API_URL}/api/artisans/${artisanId}`);
            const donnees = await reponse.json();

            if (!reponse.ok) {
                setMessageErreur(donnees.message || "Impossible de charger les détails de cet artisan.");
                return;
            }

            setIdEnEdition(artisanId);
            setFormulaire({
                nom: donnees.nom || '',
                id_specialite: donnees.id_specialite ? String(donnees.id_specialite) : '',
                ville: donnees.ville || '',
                note: donnees.note !== null && donnees.note !== undefined ? String(donnees.note) : '0',
                description: donnees.description || '',
                email: donnees.email || '',
                site: donnees.site || '',
                image: donnees.image || '',
                top: Boolean(donnees.top)
            });
            setAfficherFormulaire(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (erreur) {
            console.error("Erreur lors du chargement de la fiche artisan :", erreur);
            setMessageErreur("Erreur réseau lors du chargement de l'artisan.");
        } finally {
            setChargementFiche(false);
        }
    };

    const fermerFormulaire = () => {
        setAfficherFormulaire(false);
        setIdEnEdition(null);
        setFormulaire(FORMULAIRE_INITIAL);
        setMessageErreur('');
    };

    const gererChangement = (e) => {
        const { name, value, type, checked } = e.target;
        setFormulaire((precedent) => ({
            ...precedent,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    // Soumission Création (POST) ou Modification (PUT)
    const gererSoumission = async (e) => {
        e.preventDefault();
        setMessageSucces('');
        setMessageErreur('');
        setEnCoursEnvoi(true);

        const url = idEnEdition
            ? `${API_URL}/api/artisans/${idEnEdition}`
            : `${API_URL}/api/artisans`;
        const methode = idEnEdition ? 'PUT' : 'POST';

        try {
            const reponse = await fetch(url, {
                method: methode,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    nom: formulaire.nom,
                    id_specialite: Number(formulaire.id_specialite),
                    ville: formulaire.ville,
                    note: formulaire.note === '' ? 0 : Number(formulaire.note),
                    description: formulaire.description,
                    email: formulaire.email,
                    site: formulaire.site,
                    image: formulaire.image,
                    top: formulaire.top
                })
            });

            if (reponse.status === 401 || reponse.status === 403) {
                onSessionExpiree();
                return;
            }

            const donnees = await reponse.json();

            if (!reponse.ok) {
                setMessageErreur(donnees.message || "Erreur lors de l'enregistrement de l'artisan.");
                return;
            }

            setMessageSucces(donnees.message || "Opération effectuée avec succès.");
            fermerFormulaire();
            await onRafraichir();
        } catch (erreur) {
            console.error("Erreur lors de l'enregistrement :", erreur);
            setMessageErreur("Impossible de joindre le serveur.");
        } finally {
            setEnCoursEnvoi(false);
        }
    };

    // Suppression définitive (DELETE) avec boîte de confirmation
    const gererSuppression = async (artisan) => {
        const confirme = window.confirm(
            `Voulez-vous vraiment supprimer définitivement l'artisan "${artisan.nom}" ?`
        );
        if (!confirme) return;

        setMessageSucces('');
        setMessageErreur('');

        try {
            const reponse = await fetch(`${API_URL}/api/artisans/${artisan.id}`, {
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
                setMessageErreur(donnees.message || "Erreur lors de la suppression.");
                return;
            }

            setMessageSucces(donnees.message || "Artisan supprimé avec succès.");
            if (idEnEdition === artisan.id) {
                fermerFormulaire();
            }
            await onRafraichir();
        } catch (erreur) {
            console.error("Erreur lors de la suppression :", erreur);
            setMessageErreur("Impossible de joindre le serveur.");
        }
    };

    return (
        <div>
            {/* Messages de retour utilisateur */}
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

            {/* Formulaire Création / Modification */}
            {afficherFormulaire && (
                <div className="card shadow-sm border-primary mb-4">
                    <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                        <h2 className="h5 mb-0">
                            <i className={`fas ${idEnEdition ? 'fa-edit' : 'fa-plus-circle'} me-2`}></i>
                            {idEnEdition ? `Modifier l'artisan #${idEnEdition}` : 'Ajouter un nouvel artisan'}
                        </h2>
                        <button
                            type="button"
                            className="btn btn-sm btn-light"
                            onClick={fermerFormulaire}
                        >
                            Annuler
                        </button>
                    </div>

                    <div className="card-body">
                        <form onSubmit={gererSoumission}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label htmlFor="artisan-nom" className="form-label fw-semibold">
                                        Nom de l&apos;artisan *
                                    </label>
                                    <input
                                        id="artisan-nom"
                                        name="nom"
                                        type="text"
                                        className="form-control"
                                        value={formulaire.nom}
                                        onChange={gererChangement}
                                        required
                                        minLength={2}
                                        maxLength={100}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="artisan-specialite" className="form-label fw-semibold">
                                        Spécialité / Métier *
                                    </label>
                                    <select
                                        id="artisan-specialite"
                                        name="id_specialite"
                                        className="form-select"
                                        value={formulaire.id_specialite}
                                        onChange={gererChangement}
                                        required
                                    >
                                        <option value="">-- Choisir une spécialité --</option>
                                        {Object.entries(specialitesParCategorie).map(([categorie, specs]) => (
                                            <optgroup key={categorie} label={categorie}>
                                                {specs.map((spec) => (
                                                    <option key={spec.id} value={spec.id}>
                                                        {spec.nom}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-md-4">
                                    <label htmlFor="artisan-ville" className="form-label fw-semibold">
                                        Ville *
                                    </label>
                                    <input
                                        id="artisan-ville"
                                        name="ville"
                                        type="text"
                                        className="form-control"
                                        value={formulaire.ville}
                                        onChange={gererChangement}
                                        required
                                        minLength={2}
                                        maxLength={100}
                                    />
                                </div>

                                <div className="col-md-5">
                                    <label htmlFor="artisan-email" className="form-label fw-semibold">
                                        Adresse e-mail *
                                    </label>
                                    <input
                                        id="artisan-email"
                                        name="email"
                                        type="email"
                                        className="form-control"
                                        value={formulaire.email}
                                        onChange={gererChangement}
                                        required
                                    />
                                </div>

                                <div className="col-md-3">
                                    <label htmlFor="artisan-note" className="form-label fw-semibold">
                                        Note (0 à 5)
                                    </label>
                                    <input
                                        id="artisan-note"
                                        name="note"
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="5"
                                        className="form-control"
                                        value={formulaire.note}
                                        onChange={gererChangement}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="artisan-site" className="form-label fw-semibold">
                                        Site web (optionnel)
                                    </label>
                                    <input
                                        id="artisan-site"
                                        name="site"
                                        type="url"
                                        className="form-control"
                                        placeholder="https://exemple.fr"
                                        value={formulaire.site}
                                        onChange={gererChangement}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label htmlFor="artisan-image" className="form-label fw-semibold">
                                        Nom du fichier image (optionnel)
                                    </label>
                                    <input
                                        id="artisan-image"
                                        name="image"
                                        type="text"
                                        className="form-control"
                                        placeholder="ex: boulanger.jpg"
                                        value={formulaire.image}
                                        onChange={gererChangement}
                                    />
                                </div>

                                <div className="col-12">
                                    <label htmlFor="artisan-description" className="form-label fw-semibold">
                                        À propos / Description
                                    </label>
                                    <textarea
                                        id="artisan-description"
                                        name="description"
                                        rows="3"
                                        className="form-control"
                                        value={formulaire.description}
                                        onChange={gererChangement}
                                    ></textarea>
                                </div>

                                <div className="col-12">
                                    <div className="form-check">
                                        <input
                                            id="artisan-top"
                                            name="top"
                                            type="checkbox"
                                            className="form-check-input"
                                            checked={formulaire.top}
                                            onChange={gererChangement}
                                        />
                                        <label htmlFor="artisan-top" className="form-check-label fw-semibold">
                                            Mettre en avant dans « Artisans du mois » (Top Artisan)
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={fermerFormulaire}
                                    disabled={enCoursEnvoi}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary fw-bold"
                                    disabled={enCoursEnvoi}
                                >
                                    {enCoursEnvoi
                                        ? 'Enregistrement...'
                                        : idEnEdition
                                            ? 'Enregistrer les modifications'
                                            : "Créer l'artisan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Barre d'actions : filtre rapide + bouton Ajouter */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div className="input-group" style={{ maxWidth: '340px' }}>
                    <span className="input-group-text bg-white">
                        <i className="fas fa-search text-muted"></i>
                    </span>
                    <input
                        type="search"
                        className="form-control"
                        placeholder="Filtrer (nom, métier, ville)..."
                        value={filtre}
                        onChange={(e) => setFiltre(e.target.value)}
                    />
                </div>

                {!afficherFormulaire && (
                    <button
                        type="button"
                        className="btn btn-primary fw-bold"
                        onClick={ouvrirCreation}
                    >
                        <i className="fas fa-plus me-2"></i>
                        Ajouter un artisan
                    </button>
                )}
            </div>

            {/* Tableau responsive des artisans */}
            <div className="table-responsive bg-white rounded shadow-sm">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                        <tr>
                            <th>Nom</th>
                            <th>Métier</th>
                            <th>Catégorie</th>
                            <th>Ville</th>
                            <th>Note</th>
                            <th className="text-center">Top</th>
                            <th className="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {artisansFiltres.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="text-center py-4 text-muted">
                                    Aucun artisan ne correspond à votre recherche.
                                </td>
                            </tr>
                        ) : (
                            artisansFiltres.map((artisan) => (
                                <tr key={artisan.id}>
                                    <td className="fw-semibold">{artisan.nom}</td>
                                    <td>{artisan.metier}</td>
                                    <td>
                                        <span className="badge bg-light text-dark border">
                                            {artisan.categorie}
                                        </span>
                                    </td>
                                    <td>{artisan.ville}</td>
                                    <td>
                                        <i className="fas fa-star text-warning me-1"></i>
                                        {artisan.note}
                                    </td>
                                    <td className="text-center">
                                        {artisan.top ? (
                                            <span className="badge bg-success">Top</span>
                                        ) : (
                                            <span className="text-muted small">—</span>
                                        )}
                                    </td>
                                    <td className="text-end text-nowrap">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-primary me-2"
                                            onClick={() => ouvrirModification(artisan.id)}
                                            disabled={chargementFiche}
                                            title="Modifier cet artisan"
                                        >
                                            <i className="fas fa-edit me-1"></i>
                                            Modifier
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => gererSuppression(artisan)}
                                            title="Supprimer cet artisan"
                                        >
                                            <i className="fas fa-trash-alt me-1"></i>
                                            Supprimer
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminArtisans;