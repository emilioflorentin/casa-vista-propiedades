import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const CONFIRM_WORD = 'ELIMINAR';

/** Lets a user erase their own account and everything published from it. */
const DeleteAccountCard = () => {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const { signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke('delete-account', { body: { confirm: CONFIRM_WORD } });
      if (error || !data?.success) {
        let message = data?.error as string | undefined;
        if (!message && error && 'context' in error) {
          message = (await (error.context as Response).json().catch(() => null))?.error;
        }
        toast({ title: 'No se pudo eliminar la cuenta', description: message || 'Inténtalo de nuevo.', variant: 'destructive' });
        return;
      }
      await signOut();
      toast({ title: 'Cuenta eliminada', description: 'Tu cuenta y tus datos se han borrado.' });
      navigate('/inicio', { replace: true });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-base text-destructive">Eliminar mi cuenta</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Se borrarán de forma definitiva tu perfil, tus anuncios y sus fotos, tus habitaciones de Roomie Finder y
          los datos de tus inquilinos. Esta acción no se puede deshacer.
        </p>
        <Button variant="destructive" onClick={() => { setTyped(''); setOpen(true); }}>
          <Trash2 className="mr-2 h-4 w-4" />
          Eliminar mi cuenta
        </Button>
      </CardContent>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar tu cuenta definitivamente?</AlertDialogTitle>
            <AlertDialogDescription>
              Se borrarán tu perfil, tus anuncios y todos los datos asociados. Para confirmar, escribe {CONFIRM_WORD}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="delete-confirm">Escribe {CONFIRM_WORD}</Label>
            <Input id="delete-confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancelar</AlertDialogCancel>
            <Button variant="destructive" onClick={deleteAccount} disabled={typed.trim() !== CONFIRM_WORD || deleting}>
              {deleting ? 'Eliminando…' : 'Eliminar cuenta'}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export default DeleteAccountCard;
