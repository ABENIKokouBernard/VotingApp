import { useState } from 'react';
import { Candidate } from '@/types/candidate';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { candidateService } from '@/services/candidateService';
import { toast } from '@/hooks/use-toast';
import { User, Eye, Pencil, Trash2 } from 'lucide-react';

interface CandidateCardProps {
  candidate: Candidate;
  onViewDetails: (id: number) => void;
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * Carte candidat pour l'affichage en grille
 */
export const CandidateCard = ({ candidate, onViewDetails, onEdit, onDelete }: CandidateCardProps) => {
  const { id, nom, prenom, nationalite, age, photo_profil, description_rapide } = candidate;
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await candidateService.delete(id);
      toast({
        title: 'Succès',
        description: 'Le candidat a été supprimé avec succès',
      });
      onDelete();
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

  return (
    <>
      <Card className="group overflow-hidden transition-slow hover:shadow-hover hover:scale-[1.02] bg-gradient-card border-border/50 animate-fade-in">
      <CardContent className="p-0">
        {/* Photo de profil avec Overlay Gradient */}
        <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
          {photo_profil ? (
            <>
              <img
                src={photo_profil}
                alt={`${prenom} ${nom}`}
                className="h-full w-full object-cover transition-slow group-hover:scale-110 group-hover:brightness-105"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.svg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-slow" />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-muted">
              <User className="h-16 w-16 text-muted-foreground/30" />
            </div>
          )}
          {/* Badge nationalité avec Animation */}
          <div className="absolute top-3 right-3 animate-fade-in">
            <Badge variant="secondary" className="glass font-semibold shadow-md">
              {nationalite}
            </Badge>
          </div>
        </div>

        {/* Informations avec Typographie Améliorée */}
        <div className="p-6 space-y-3">
          <div>
            <h3 className="text-xl font-display font-bold text-foreground group-hover:text-primary transition-colors">
              {prenom} {nom}
            </h3>
            <p className="text-sm font-medium text-muted-foreground mt-1 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-primary/60"></span>
              {age} ans
            </p>
          </div>
          
          <p className="text-sm text-foreground/70 line-clamp-2 leading-relaxed">
            {description_rapide}
          </p>
        </div>
      </CardContent>

        <CardFooter className="p-6 pt-0 flex gap-2">
          <Button 
            onClick={() => onViewDetails(id)} 
            className="flex-1 font-semibold shadow-md hover:shadow-lg transition-all group-hover:bg-gradient-primary"
            variant="default"
            size="sm"
          >
            <Eye className="mr-2 h-4 w-4" />
            Détails
          </Button>
          <Button 
            onClick={onEdit} 
            className="flex-1 font-semibold shadow-md hover:shadow-lg transition-all"
            variant="outline"
            size="sm"
          >
            <Pencil className="mr-2 h-4 w-4" />
            Modifier
          </Button>
          <Button 
            onClick={() => setShowDeleteDialog(true)} 
            className="font-semibold shadow-md hover:shadow-lg transition-all hover:bg-destructive hover:text-destructive-foreground"
            variant="outline"
            size="sm"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      {/* Dialog de confirmation de suppression */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le candidat{' '}
              <span className="font-semibold text-foreground">
                {prenom} {nom}
              </span>
              ? Cette action est irréversible.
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
