import axios from 'axios';

// Configuration de l'instance Axios
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000,
});

// Intercepteur pour les réponses d'erreur
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Le serveur a répondu avec un code d'erreur
      console.error('Erreur API:', error.response.data);
      throw new Error(error.response.data.message || 'Une erreur est survenue');
    } else if (error.request) {
      // La requête a été envoyée mais aucune réponse
      console.error('Pas de réponse du serveur:', error.request);
      throw new Error('Impossible de contacter le serveur. Vérifiez que votre backend Laravel est actif.');
    } else {
      // Erreur lors de la configuration de la requête
      console.error('Erreur de configuration:', error.message);
      throw new Error('Erreur lors de la requête');
    }
  }
);

export default api;
