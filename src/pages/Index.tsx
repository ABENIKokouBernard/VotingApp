import { CandidateList } from '@/components/candidates/CandidateList';
import { Vote } from 'lucide-react';

/**
 * Page principale - Gestion des candidats électoraux
 */
const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background/95">
      {/* En-tête Professionnel avec Animation */}
      <header className="border-b glass-card sticky top-0 z-50 animate-fade-in-down">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-primary shadow-lg shadow-primary/25 animate-pulse-glow">
              <Vote className="h-7 w-7 text-primary-foreground" />
              <div className="absolute inset-0 rounded-2xl bg-gradient-primary opacity-0 group-hover:opacity-100 blur-xl transition-opacity" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-display font-bold bg-gradient-primary bg-clip-text text-primary-foreground">
                Gestion des Candidats
              </h1>
              <p className="text-sm text-muted-foreground font-medium">
                Plateforme moderne de gestion électorale
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Contenu principal avec Animation */}
      <main className="container mx-auto px-4 py-10 animate-fade-in-up">
        <CandidateList />
      </main>

      {/* Pied de page Moderne */}
      <footer className="border-t glass-card mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-foreground">
              Plateforme de Gestion Électorale
            </p>
            <p className="text-xs text-muted-foreground">
              © 2025 • Tous droits réservés
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
