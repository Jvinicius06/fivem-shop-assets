import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router';
import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export function DiscordCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { locale } = useParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setError('Token nao encontrado');
      return;
    }

    signInWithCustomToken(auth, token)
      .then(() => {
        navigate(`/${locale || 'pt-BR'}/dashboard`, { replace: true });
      })
      .catch((err) => {
        setError(err.message || 'Erro na autenticacao');
      });
  }, [searchParams, navigate, locale]);

  if (error) {
    return (
      <div className="text-center">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      <p className="text-muted-foreground">Autenticando...</p>
    </div>
  );
}
