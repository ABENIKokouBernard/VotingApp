import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Composant d'affichage d'erreur réutilisable
 */
export const ErrorMessage = ({ message, onRetry }: ErrorMessageProps) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12 px-4">
      <div className="flex items-center gap-3 text-destructive">
        <AlertCircle className="h-6 w-6" />
        <p className="text-lg font-medium">Une erreur est survenue</p>
      </div>
      <p className="text-center text-muted-foreground max-w-md">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="default" className="mt-2">
          Réessayer
        </Button>
      )}
    </div>
  );
};
