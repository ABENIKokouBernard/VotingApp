import { useState } from 'react';
import { useCandidates } from '@/hooks/useCandidates';
import { CandidateCard } from './CandidateCard';
import { CandidateDetail } from './CandidateDetail';
import { CandidateForm } from './CandidateForm';
import { CandidateFilters } from './CandidateFilters';
import { SearchBar } from '@/components/common/SearchBar';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { Button } from '@/components/ui/button';
import { Users, Plus } from 'lucide-react';
import { Candidate } from '@/types/candidate';

/**
 * Composant principal de la liste des candidats
 */
export const CandidateList = () => {
  const {
    candidates,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    selectedNationality,
    setSelectedNationality,
    nationalities,
    refetch,
  } = useCandidates();

  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);

  const handleEdit = (candidate: Candidate) => {
    setEditingCandidate(candidate);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingCandidate(null);
  };

  const handleFormSuccess = () => {
    refetch();
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingSpinner size="lg" message="Chargement des candidats..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <ErrorMessage message={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Barre de recherche et filtres */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Rechercher par nom ou prénom..."
          />
        </div>
        <div className="flex gap-2">
          <CandidateFilters
            nationalities={nationalities}
            selectedNationality={selectedNationality}
            onNationalityChange={setSelectedNationality}
          />
          <Button
            onClick={() => setIsFormOpen(true)}
            className="group relative overflow-hidden bg-gradient-to-r from-primary to-accent hover:scale-105 transition-transform duration-300 shadow-lg hover:shadow-primary/50"
          >
            <Plus className="mr-2 h-5 w-5" />
            Nouveau candidat
          </Button>
        </div>
      </div>

      {/* Compteur de résultats */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <Users className="h-4 w-4" />
        <p className="text-sm">
          {candidates.length} candidat{candidates.length > 1 ? 's' : ''} trouvé{candidates.length > 1 ? 's' : ''}
        </p>
      </div>

      {/* Grille de candidats */}
      {candidates.length === 0 ? (
        <div className="text-center py-12">
          <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-lg font-medium text-muted-foreground">
            Aucun candidat trouvé
          </p>
          <p className="text-sm text-muted-foreground/80 mt-2">
            Essayez de modifier vos critères de recherche
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              onViewDetails={setSelectedCandidateId}
              onEdit={() => handleEdit(candidate)}
              onDelete={refetch}
            />
          ))}
        </div>
      )}

      {/* Modal de détail */}
      {selectedCandidateId && (
        <CandidateDetail
          candidateId={selectedCandidateId}
          open={!!selectedCandidateId}
          onClose={() => setSelectedCandidateId(null)}
          onEdit={() => {
            const candidate = candidates.find(c => c.id === selectedCandidateId);
            if (candidate) {
              handleEdit(candidate);
              setSelectedCandidateId(null);
            }
          }}
          onDelete={() => {
            refetch();
            setSelectedCandidateId(null);
          }}
        />
      )}

      {/* Formulaire de création/modification */}
      <CandidateForm
        open={isFormOpen}
        onClose={handleCloseForm}
        candidate={editingCandidate}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
};
