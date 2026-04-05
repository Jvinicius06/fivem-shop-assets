import { useParams } from 'react-router';

export function ScriptDetailPage() {
  const { slug } = useParams();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Script: {slug}</h1>
      <p className="mt-2 text-muted-foreground">Detalhes do script</p>
    </div>
  );
}
