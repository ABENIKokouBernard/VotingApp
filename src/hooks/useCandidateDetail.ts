import { useState, useEffect } from 'react';
import { candidateService } from '@/services/candidateService';
import { Candidate } from '@/types/candidate';
import { toast } from '@/hooks/use-toast';

/**
 * Hook personnalisé pour gérer les détails d'un candidat
 */
export const useCandidateDetail = (id: number | null) => {
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setCandidate(null);
      return;
    }

    const fetchCandidate = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await candidateService.getById(id);
        setCandidate(data);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement du candidat';
        setError(errorMessage);
        toast({
          variant: 'destructive',
          title: 'Erreur',
          description: errorMessage,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCandidate();
  }, [id]);

  return { candidate, loading, error };
};
