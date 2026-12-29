import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

/** Ficha de profesional de oficios (carpintero, electricista…). Null si la cuenta no lo es. */
export const useProfessionalProfile = () => {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['professional-profile', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('professional_profiles')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
};
