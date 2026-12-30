import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';

// Contexte d'authentification
import { AuthProvider } from './context/AuthContext';

// Importation des composants publics
import Header from './components/Header';
import Home from './components/Home';
import Artisan from './components/Artisan';
import ListeArtisans from './components/ListeArtisans';
import Contact from './components/Contact';
import MentionsLegales from './components/MentionsLegales';
import Footer from './components/Footer';
import NotFound from './components/NotFound';

// Importation des composants d'administration
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Header />

          <div className="main-content">
            <Routes>
              {/* Routes publiques */}
              <Route path="/" element={<Home />} />
              <Route path="/artisan/:id" element={<Artisan />} />
              <Route path="/artisans" element={<ListeArtisans />} />
              <Route path="/artisans/:categorie" element={<ListeArtisans />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/mentions-legales" element={<MentionsLegales />} />

              {/* Authentification et espace Administrateur protégé */}
              <Route path="/login" element={<Login />} />
              <Route
                path="/admin"
                element={
                  <PrivateRoute>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />

              {/* Page 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;