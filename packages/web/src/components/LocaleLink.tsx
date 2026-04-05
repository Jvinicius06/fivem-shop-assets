import { Link, type LinkProps, useParams } from 'react-router';

interface LocaleLinkProps extends Omit<LinkProps, 'to'> {
  to: string;
}

export function LocaleLink({ to, ...props }: LocaleLinkProps) {
  const { locale } = useParams();
  const localizedTo = to.startsWith('/') ? `/${locale || 'pt-BR'}${to}` : to;
  return <Link to={localizedTo} {...props} />;
}
