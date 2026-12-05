export default function LoadError({message, detail, onRetry}: {message: string; detail: string; onRetry: () => void}) {
  return <section className="panel" role="alert"><h2>{message}</h2><p>{detail}</p>
    <button type="button" className="primary" onClick={onRetry}>Erneut versuchen</button></section>;
}
