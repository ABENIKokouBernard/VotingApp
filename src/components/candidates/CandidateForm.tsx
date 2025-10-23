import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Candidate, CandidateFormData } from '@/types/candidate';
import { candidateService } from '@/services/candidateService';
import { toast } from '@/hooks/use-toast';
import axios from 'axios';

// Palette choisie (3 couleurs professionnelles) :
// - Indigo (ton principal)
// - Teal (accent accueillant)
// - Amber (accent chaud pour actions)

const candidateFormSchema = z.object({
  nom: z.string().min(2, 'Le nom doit contenir au moins 2 caractères').max(50),
  prenom: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères').max(50),
  nationalite: z.string().min(2, 'La nationalité doit contenir au moins 2 caractères').max(50),
  age: z.coerce.number().min(18, "L'âge minimum est 18 ans").max(100, "L'âge maximum est 100 ans"),
  poids: z.coerce.number().min(30, 'Le poids minimum est 30 kg').max(300, 'Le poids maximum est 300 kg'),
  taille: z.coerce.number().min(1, 'La taille minimum est 1 m').max(2.5, 'La taille maximum est 2.5 m'),
  description_rapide: z.string().min(10, 'La description rapide doit contenir au moins 10 caractères').max(200),
  description_complete: z.string().min(50, 'La description complète doit contenir au moins 30 caractères').max(2000),
  // Acceptation d'un fichier (image) ou d'une chaîne (cas ancien) ; facultatif
  photo_profil: z.any().optional(),
});

interface CandidateFormProps {
  open: boolean;
  onClose: () => void;
  candidate?: Candidate | null;
  onSuccess: () => void;
}

export const CandidateForm: React.FC<CandidateFormProps> = ({
  open,
  onClose,
  candidate,
  onSuccess,
}) => {
  const isEditing = !!candidate;
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [previewSrc, setPreviewSrc] = React.useState<string | null>(null);

  const form = useForm<CandidateFormData | any>({
    resolver: zodResolver(candidateFormSchema),
    defaultValues: {
      nom: '',
      prenom: '',
      nationalite: '',
      age: 18,
      poids: 70,
      taille: 1.75,
      description_rapide: '',
      description_complete: '',
      photo_profil: null,
    },
  });

  useEffect(() => {
    if (candidate) {
      form.reset({
        nom: candidate.nom,
        prenom: candidate.prenom,
        nationalite: candidate.nationalite,
        age: candidate.age,
        poids: candidate.poids,
        taille: candidate.taille,
        description_rapide: candidate.description_rapide,
        description_complete: candidate.description_complete,
        photo_profil: null, // on n'utilise plus l'URL directe comme champ d'upload
      });

      // si le backend stocke une URL dans candidate.photo_profil, on la montre en aperçu
      if (candidate.photo_profil) {
        setPreviewSrc(candidate.photo_profil);
      } else {
        setPreviewSrc(null);
      }
    } else {
      form.reset({
        nom: '',
        prenom: '',
        nationalite: '',
        age: 18,
        poids: 70,
        taille: 1.75,
        description_rapide: '',
        description_complete: '',
        photo_profil: null,
      });
      setPreviewSrc(null);
    }
  }, [candidate, form]);

  // Preview when user selects a file
  const handleFileChange = (file?: File | null) => {
    if (!file) {
      setPreviewSrc(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreviewSrc(String(reader.result));
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);

      // Si l'utilisateur a fourni un fichier image, on envoie multipart/form-data directement
      const file: File | undefined = data.photo_profil;

      if (file instanceof File) {
        const formData = new FormData();
        formData.append('nom', data.nom);
        formData.append('prenom', data.prenom);
        formData.append('nationalite', data.nationalite);
        formData.append('age', String(data.age));
        formData.append('poids', String(data.poids));
        formData.append('taille', String(data.taille));
        formData.append('description_rapide', data.description_rapide);
        formData.append('description_complete', data.description_complete);
        formData.append('photo_profil', file);

        const api = axios.create({
            baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
        });

        if (isEditing && candidate?.id) {
            formData.append('_method', 'PUT'); // pour Laravel

            const res = await api.post(`/candidates/${candidate.id}`, formData, {
                headers: {
                'Content-Type': 'multipart/form-data',
                },
                withCredentials: true,
            });
          if (res.status >= 400) {
            const errorMessage = res.data?.message || 'Erreur lors de la mise à jour';
            throw new Error(errorMessage);
          }
        } else {
           const res = await api.post(`/candidates`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                withCredentials: true,
            });
          if (res.status >= 400) {
            const errorMessage = res.data?.message || 'Erreur lors de la création';
            throw new Error(errorMessage);
          }
        }

        toast({
          title: 'Succès',
          description: isEditing ? 'Le candidat a été modifié avec succès' : 'Le candidat a été créé avec succès',
        });
      } else {
        // Aucun fichier : on réutilise le service existant (JSON)
        if (isEditing && candidate) {
          await candidateService.update(candidate.id, data);
          toast({ title: 'Succès', description: 'Le candidat a été modifié avec succès' });
        } else {
          await candidateService.create(data);
          toast({ title: 'Succès', description: 'Le candidat a été créé avec succès' });
        }
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Une erreur est survenue',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold bg-gradient-to-r from-indigo-800 via-teal-500 to-amber-500 bg-clip-text text-transparent">
            {isEditing ? 'Modifier le candidat' : 'Nouveau candidat'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Modifiez les informations du candidat ci-dessous.'
              : "Remplissez le formulaire pour créer un nouveau candidat."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nom</FormLabel>
                    <FormControl>
                      <Input placeholder="Dupont" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="prenom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prénom</FormLabel>
                    <FormControl>
                      <Input placeholder="Jean" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="nationalite"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nationalité</FormLabel>
                    <FormControl>
                      <Input placeholder="FR" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Âge</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="45" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="poids"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Poids (kg)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="78.5" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="taille"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Taille (m)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="1.82" {...field} className="border-indigo-200 focus:border-indigo-600" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Photo upload */}
            <FormField
              control={form.control}
              name="photo_profil"
              render={() => (
                <FormItem>
                  <FormLabel>Photo de profil</FormLabel>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 rounded-md overflow-hidden bg-gray-50 border border-indigo-100 flex items-center justify-center">
                      {previewSrc ? (
                        // eslint-disable-next-line jsx-a11y/img-redundant-alt
                        <img src={previewSrc} alt="aperçu photo" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-sm text-indigo-400">Aperçu</div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      <input
                        id="photo_profil_input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          form.setValue('photo_profil', file);
                          handleFileChange(file || null);
                        }}
                        className="text-sm"
                      />

                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            form.setValue('photo_profil', null);
                            setPreviewSrc(null);
                            const el = document.getElementById('photo_profil_input') as HTMLInputElement | null;
                            if (el) el.value = '';
                          }}
                          className="border-indigo-300"
                        >
                          Supprimer
                        </Button>
                      </div>
                      <FormMessage />
                    </div>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description_rapide"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description rapide</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Candidat sérieux et engagé..." className="min-h-[80px] border-indigo-200" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description_complete"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description complète</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Description détaillée du candidat..." className="min-h-[120px] border-indigo-200" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="border-indigo-300 text-indigo-700"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-indigo-700 via-teal-500 to-amber-400 hover:from-indigo-800 hover:to-amber-500 text-white"
              >
                {isSubmitting ? 'En cours...' : isEditing ? 'Modifier' : 'Créer'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
