import { useState, useEffect, useCallback } from 'react';
import { candidateService } from '@/services/candidateService';
import { Candidate } from '@/types/candidate';
import { toast } from '@/hooks/use-toast';

/**
 * Hook personnalisé pour gérer la liste des candidats
 */
export const useCandidates = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedNationality, setSelectedNationality] = useState<string>('');

  // Charge la liste des candidats
  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await candidateService.getAll();
      setCandidates(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement des candidats';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Charge les candidats au montage
  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  // Filtre les candidats selon la recherche et la nationalité
  const filteredCandidates = candidates.filter((candidate) => {
    const matchesSearch =
      candidate.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      candidate.prenom.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesNationality =
      !selectedNationality || candidate.nationalite === selectedNationality;

    return matchesSearch && matchesNationality;
  });

  // Récupère la liste unique des nationalités
  const nationalities = Array.from(
    new Set(candidates.map((c) => c.nationalite))
  ).sort();

  return {
    candidates: filteredCandidates,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedNationality,
    setSelectedNationality,
    nationalities,
    refetch: fetchCandidates,
  };
};
