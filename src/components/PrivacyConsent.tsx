import { Link } from 'react-router-dom';
import { Checkbox } from '@/components/ui/checkbox';

interface Props {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** Mandatory acceptance of the privacy policy before any form that stores personal data. */
const PrivacyConsent = ({ id, checked, onChange }: Props) => (
  <div className="flex items-start gap-2">
    <Checkbox id={id} checked={checked} onCheckedChange={(value) => onChange(value === true)} className="mt-0.5" />
    <label htmlFor={id} className="cursor-pointer text-sm leading-snug text-muted-foreground">
      He leído y acepto la{' '}
      <Link to="/privacy-policy" target="_blank" className="text-primary underline">Política de privacidad</Link>{' '}
      y el <Link to="/aviso-legal" target="_blank" className="text-primary underline">Aviso legal</Link>.
    </label>
  </div>
);

export default PrivacyConsent;
