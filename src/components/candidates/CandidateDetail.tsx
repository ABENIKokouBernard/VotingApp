import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCandidateDetail } from '@/hooks/useCandidateDetail';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { calculateIMC, getIMCCategory } from '@/services/candidateService';
import { candidateService } from '@/services/candidateService';
import { toast } from '@/hooks/use-toast';
import { User, Calendar, Weight, Ruler, Activity, Pencil, Trash2 } from 'lucide-react';

interface CandidateDetailProps {
  candidateId: number | null;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Modal de détail d'un candidat
 */
export const CandidateDetail = ({ candidateId, open, onClose, onEdit, onDelete }: CandidateDetailProps) => {
  const { candidate, loading, error } = useCandidateDetail(candidateId);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!candidateId) return;
    
    try {
      setIsDeleting(true);
      await candidateService.delete(candidateId);
      toast({
        title: 'Succès',
        description: 'Le candidat a été supprimé avec succès',
      });
      onDelete();
      onClose();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Erreur lors de la suppression',
      });
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <LoadingSpinner message="Chargement des détails..." />
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl">
          <ErrorMessage message={error} />
        </DialogContent>
      </Dialog>
    );
  }

  if (!candidate) return null;

  const imc = calculateIMC(candidate.poids, candidate.taille);
  const imcCategory = getIMCCategory(imc);

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-start justify-between">
              <div>
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  {candidate.prenom} {candidate.nom}
                </DialogTitle>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={onEdit}
                  className="hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowDeleteDialog(true)}
                  className="hover:bg-destructive hover:text-destructive-foreground transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </DialogHeader>

        <div className="space-y-6">
          {/* Photo de profil */}
          <div className="relative aspect-video overflow-hidden rounded-lg bg-secondary">
            {candidate.photo_profil ? (
              <img
                src={candidate.photo_profil}
                alt={`${candidate.prenom} ${candidate.nom}`}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.svg';
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <User className="h-24 w-24 text-muted-foreground/50" />
              </div>
            )}
          </div>

          {/* Informations principales */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <User className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Nationalité</p>
                <p className="font-semibold">{candidate.nationalite}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <Calendar className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Âge</p>
                <p className="font-semibold">{candidate.age} ans</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <Weight className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Poids</p>
                <p className="font-semibold">{candidate.poids} kg</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50">
              <Ruler className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Taille</p>
                <p className="font-semibold">{candidate.taille} m</p>
              </div>
            </div>
          </div>

          {/* IMC */}
          <div className="p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5 text-primary" />
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Indice de Masse Corporelle (IMC)</p>
                <p className="text-2xl font-bold text-foreground">{imc}</p>
              </div>
              <Badge variant="secondary" className="text-sm">
                {imcCategory}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Description rapide */}
          <div>
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <span className="h-1 w-8 bg-primary rounded-full"></span>
              Description rapide
            </h3>
            <p className="text-foreground/90 leading-relaxed">
              {candidate.description_rapide}
            </p>
          </div>

          {/* Description complète */}
          <div>
            <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <span className="h-1 w-8 bg-primary rounded-full"></span>
              Description complète
            </h3>
            <p className="text-foreground/80 leading-relaxed whitespace-pre-line">
              {candidate.description_complete}
            </p>
          </div>

            {/* Dates */}
            <div className="text-xs text-muted-foreground pt-4 border-t">
              <p>Créé le : {new Date(candidate.created_at).toLocaleDateString('fr-FR')}</p>
              <p>Mis à jour le : {new Date(candidate.updated_at).toLocaleDateString('fr-FR')}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmation de suppression */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer ce candidat ? Cette action est
              irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
