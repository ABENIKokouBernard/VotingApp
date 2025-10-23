import api from './api';
import { Candidate, CandidateFormData } from '@/types/candidate';

/**
 * Service pour gérer les opérations CRUD sur les candidats
 */
export const candidateService = {
  /**
   * Récupère tous les candidats
   */
  getAll: async (): Promise<Candidate[]> => {
    const response = await api.get<Candidate[]>('/candidates');
    return response.data;
  },

  /**
   * Récupère un candidat par son ID
   */
  getById: async (id: number): Promise<Candidate> => {
    const response = await api.get<Candidate>(`/candidates/${id}`);
    return response.data;
  },

  /**
   * Crée un nouveau candidat
   */
  create: async (data: CandidateFormData): Promise<Candidate> => {
    const response = await api.post<Candidate>('/candidates', data);
    return response.data;
  },

  /**
   * Met à jour un candidat existant
   */
  update: async (id: number, data: Partial<CandidateFormData>): Promise<Candidate> => {
    const response = await api.put<Candidate>(`/candidates/${id}`, data);
    return response.data;
  },

  /**
   * Supprime un candidat
   */
  delete: async (id: number): Promise<void> => {
    await api.delete(`/candidates/${id}`);
  },
};

/**
 * Calcule l'IMC (Indice de Masse Corporelle)
 * @param poids - Poids en kg
 * @param taille - Taille en mètres
 */
export const calculateIMC = (poids: number, taille: number): number => {
  if (taille <= 0) return 0;
  return parseFloat((poids / (taille * taille)).toFixed(2));
};

/**
 * Retourne la catégorie d'IMC
 */
export const getIMCCategory = (imc: number): string => {
  if (imc < 18.5) return 'Insuffisance pondérale';
  if (imc < 25) return 'Poids normal';
  if (imc < 30) return 'Surpoids';
  return 'Obésité';
};
