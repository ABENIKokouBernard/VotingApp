import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter } from 'lucide-react';

interface CandidateFiltersProps {
  nationalities: string[];
  selectedNationality: string;
  onNationalityChange: (value: string) => void;
}

/**
 * Composant de filtrage des candidats
 */
export const CandidateFilters = ({
  nationalities,
  selectedNationality,
  onNationalityChange,
}: CandidateFiltersProps) => {
  return (
    <div className="flex items-center gap-3">
      <Filter className="h-4 w-4 text-muted-foreground" />
      <Select value={selectedNationality} onValueChange={onNationalityChange}>
        <SelectTrigger className="w-full sm:w-[200px]">
          <SelectValue placeholder="Toutes les nationalités" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Toutes les nationalités</SelectItem>
          {nationalities.map((nationality) => (
            <SelectItem key={nationality} value={nationality}>
              {nationality}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
