import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';

// Toont één item op basis van het :id-parameter in de URL
export default function ItemDetail({
  resource,
  backTo,
  backLabel,
  bodyField = 'description',
  notFoundText = 'Het opgevraagde item is niet gevonden.',
}) {
  // Haalt :id uit de actieve route (/projects/:id of /blogposts/:id)
  const { id } = useParams();

  // State voor het opgehaalde item, de schermstatus ('loading' | 'ok' | 'notfound' | 'error') en fouttekst
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');

  // Haalt het item op wanneer resource of id verandert
  useEffect(() => {
    let cancelled = false;

    api(`/${resource}/${encodeURIComponent(id)}`)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setItem(null);
          setStatus('notfound');
          return;
        }
        setItem(data);
        setErrorMsg('');
        setStatus('ok');
      })
      .catch((err) => {
        if (cancelled) return;
        setItem(null);
        if (err.status === 404) {
          setStatus('notfound');
          return;
        }
        setErrorMsg(err.message || 'Kon het item niet ophalen.');
        setStatus('error');
      });

    // Voorkomt state-updates nadat de component is verlaten of id is gewijzigd
    return () => {
      cancelled = true;
    };
  }, [resource, id]);

  return (
    <main className="container">
      {/* Teruglink naar de bijbehorende overzichtspagina */}
      <p>
        <Link to={backTo}>{backLabel}</Link>
      </p>

      {/* Schermtoestanden voor laden, 404, fout en succesvol resultaat */}
      {status === 'loading' && <p>Detailgegevens laden...</p>}

      {status === 'notfound' && (
        <section aria-live="polite">
          <h2>Niet gevonden (404)</h2>
          <p>{notFoundText}</p>
        </section>
      )}

      {status === 'error' && (
        <section aria-live="polite">
          <h2>Fout bij ophalen</h2>
          <p>{errorMsg}</p>
        </section>
      )}

      {status === 'ok' && item && (
        <article>
          <h2>{item.titel ?? item.title ?? `Item #${id}`}</h2>
          <p>{item[bodyField] ?? item.beschrijving ?? item.inhoud ?? ''}</p>
        </article>
      )}
    </main>
  );
}