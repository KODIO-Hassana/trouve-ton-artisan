import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

// URL centralisée de l'API back-end (chargée depuis .env, ou localhost:5000 par défaut)
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const Contact = () => {
  // Récupère l'artisan transmis depuis la fiche détail (null si accès direct au menu Contact)
  const location = useLocation();
  const idArtisan = location.state?.id_artisan || null;
  const nomArtisan = location.state?.nom_artisan || null;

  // État local contenant les valeurs saisies dans les champs du formulaire
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  });

  // États d'interface pour gérer la confirmation, le chargement et les erreurs serveur
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Met à jour dynamiquement le champ modifié par l'utilisateur
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Envoie le formulaire vers notre API REST Express (qui sauvegarde en MySQL)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // On envoie aussi id_artisan (null si contact général au site)
        body: JSON.stringify({
          nom: formData.nom,
          email: formData.email,
          objet: formData.sujet,
          message: formData.message,
          id_artisan: idArtisan
        }),
      });

      // Lecture sécurisée de la réponse JSON renvoyée par Express
      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        // Succès (code HTTP 201 Created) : on affiche la confirmation et on vide le formulaire
        setIsSubmitted(true);
        setFormData({ nom: '', email: '', sujet: '', message: '' });
      } else {
        // Erreur de validation (400) ou erreur serveur (500) renvoyée par le back-end
        setErrorMessage(data.message || "Une erreur est survenue lors de l'envoi du message.");
      }
    } catch (error) {
      console.error("❌ Erreur de connexion réseau :", error);
      setErrorMessage("Impossible de joindre le serveur. Vérifiez que le back-end est bien démarré.");
    } finally {
      // Réactive le bouton d'envoi dans tous les cas (succès ou échec)
      setIsLoading(false);
    }
  };

  return (
    <main className='container py-5'>
      <Helmet>
        <title>
          {nomArtisan ? `Contacter ${nomArtisan} - Trouve Ton Artisan` : 'Contact - Trouve Ton Artisan'}
        </title>
        <meta name="description" content="Contactez-nous pour toute question ou demande de renseignement." />
      </Helmet>

      <div className='row justify-content-center'>
        <div className='col-12 col-md-8 col-lg-6'>

          <div className='card shadow-sm p-4 p-md-5 border-0 rounded-3 bg-white'>
            <h1 className='text-center text-primary mb-4 fs-2 fw-bold'>
              {nomArtisan ? `Contacter ${nomArtisan}` : 'Contactez-nous'}
            </h1>

            {/* Bandeau contextuel lorsque le visiteur arrive depuis la fiche d'un artisan */}
            {nomArtisan && (
              <div className="alert alert-info d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4" role="status">
                <span>
                  <i className="fas fa-hard-hat me-2"></i>
                  Destinataire : <strong>{nomArtisan}</strong>
                </span>
                {idArtisan && (
                  <Link to={`/artisan/${idArtisan}`} className="small fw-bold text-decoration-none">
                    ← Retour à la fiche
                  </Link>
                )}
              </div>
            )}

            {isSubmitted ? (
              <div className="text-center py-4">
                <div className="alert alert-success shadow-sm border-0" role="alert">
                  <h4 className="alert-heading fw-bold mb-3">Message envoyé !</h4>
                  <p className="mb-0 text-dark">
                    {nomArtisan
                      ? `Votre message destiné à ${nomArtisan} a bien été enregistré. Une réponse vous sera apportée sous 48h.`
                      : 'Merci de nous avoir contactés. Votre message a bien été enregistré et nous vous répondrons sous 48h.'}
                  </p>
                </div>
                <button
                  className="btn btn-outline-primary mt-3 fw-bold"
                  onClick={() => setIsSubmitted(false)}
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                {/* Affichage d'un message d'erreur clair si le serveur rejette la demande */}
                {errorMessage && (
                  <div className="alert alert-danger" role="alert">
                    {errorMessage}
                  </div>
                )}

                <div className='mb-3'>
                  <label htmlFor="nom" className='form-label fw-bold text-dark'>Nom :</label>
                  <input
                    type="text"
                    id="nom"
                    name="nom"
                    className='form-control form-control-lg bg-light border-0 shadow-none'
                    placeholder="Votre nom complet"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className='mb-3'>
                  <label htmlFor="email" className='form-label fw-bold text-dark'>Adresse e-mail :</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className='form-control form-control-lg bg-light border-0 shadow-none'
                    placeholder="exemple@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className='mb-3'>
                  <label htmlFor="sujet" className='form-label fw-bold text-dark'>Sujet :</label>
                  <input
                    type="text"
                    id="sujet"
                    name="sujet"
                    className='form-control form-control-lg bg-light border-0 shadow-none'
                    placeholder="Objet de votre message"
                    value={formData.sujet}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className='mb-4'>
                  <label htmlFor="message" className='form-label fw-bold text-dark'>Message :</label>
                  <textarea
                    id="message"
                    name="message"
                    rows="5"
                    className='form-control form-control-lg bg-light border-0 shadow-none'
                    placeholder="Rédigez votre message ici..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className='btn btn-primary btn-lg w-100 fs-5 fw-bold mt-2 shadow-sm'
                  disabled={isLoading}
                >
                  {isLoading ? 'Envoi en cours...' : 'Envoyer le message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Contact;