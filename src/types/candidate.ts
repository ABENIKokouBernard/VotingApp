export interface Candidate {
  id: number;
  nom: string;
  prenom: string;
  nationalite: string;
  age: number;
  poids: number;
  taille: number;
  description_rapide: string;
  description_complete: string;
  photo_profil: string;
  created_at: string;
  updated_at: string;
}

export interface CandidateFormData {
  nom: string;
  prenom: string;
  nationalite: string;
  age: number;
  poids: number;
  taille: number;
  description_rapide: string;
  description_complete: string;
  photo_profil: string;
}
