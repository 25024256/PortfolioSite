import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/useAuth.js';
import { Link } from 'react-router-dom';

// resource = 'projects' of 'blogposts', bodyField = 'beschrijving' of 'inhoud'
export default function CrudList({ heading, resource, bodyField = 'beschrijving' }) {
  const { canEdit } = useAuth();

  // Lijst, schermstatus ('loading' | 'ok' | 'empty' | 'error'), melding en formulierstate
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('loading');
  const [msg, setMsg] = useState('');
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);

  // Houdt bij voor welk item-ID om bevestiging voor verwijderen wordt gevraagd
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Ref naar de titel-input zodat bij wijzigen makkelijk gefocust/gescrold kan worden
  const titleInputRef = useRef(null);

  // Haalt de items op bij de backend en zet de juiste schermstatus
  function load() {
    api(`/${resource}`)
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setItems(list);
        setStatus(list.length ? 'ok' : 'empty');
      })
      .catch((err) => {
        setMsg(err.message);
        setStatus('error');
      });
  }

  // Laadt de lijst opnieuw zodra het resource verandert
  useEffect(() => {
    api(`/${resource}`)
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setItems(list);
        setStatus(list.length ? 'ok' : 'empty');
      })
      .catch((err) => {
        setMsg(err.message);
        setStatus('error');
      });
  }, [resource]);

  // Vult het formulier voor met de bestaande gegevens van het geselecteerde item (stap 2)
  function startEdit(item) {
    setMsg('');
    setConfirmDeleteId(null);
    setEditId(item.id);
    setTitle(item.titel ?? '');
    setText(item[bodyField] ?? '');

    // Zet focus op het titelveld en scroll rustig naar het formulier
    requestAnimationFrame(() => {
      titleInputRef.current?.focus();
      titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Reset de bewerkmodus en maakt de formuliervelden leeg
  function cancelEdit() {
    setEditId(null);
    setTitle('');
    setText('');
  }

  // Maakt een nieuw item aan (POST) of werkt een bestaand item bij (PUT)
  async function handleSave(e) {
    e.preventDefault();
    setMsg('');

    const trimmedTitle = title.trim();
    const trimmedText = text.trim();
    if (!trimmedTitle || !trimmedText) {
      setMsg('Vul zowel een titel als een tekst in.');
      return;
    }

    const payload = { titel: trimmedTitle, [bodyField]: trimmedText };

    try {
      if (editId) {
        await api(`/${resource}/${editId}`, { method: 'PUT', body: payload });
        setMsg('Bijgewerkt.');
      } else {
        await api(`/${resource}`, { method: 'POST', body: payload });
        setMsg('Toegevoegd.');
      }
      cancelEdit();
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  // Verwijdert een item (DELETE) nadat de gebruiker heeft bevestigd (stap 3)
  async function handleDelete(id) {
    setMsg('');
    try {
      await api(`/${resource}/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      if (editId === id) {
        cancelEdit();
      }
      setMsg('Verwijderd.');
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  return (
    <main className="container">
      <h2>{heading}</h2>

      {/* Duidelijke schermtoestanden en feedback */}
      {status === 'loading' && <p>Laden...</p>}
      {status === 'error' && <p>Fout bij laden: {msg}</p>}
      {status === 'empty' && <p>Geen items gevonden.</p>}
      {msg && <p>{msg}</p>}

      {/* Formulier alleen zichtbaar als de gebruiker Editor of Admin is */}
      {canEdit && (
        <form onSubmit={handleSave}>
          <h3>{editId ? `Item #${editId} bewerken` : 'Nieuw item'}</h3>
          <input
            ref={titleInputRef}
            placeholder="Titel"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            placeholder="Tekst"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit">Opslaan</button>
          {editId && (
            <button type="button" onClick={cancelEdit}>
              Annuleren
            </button>
          )}
        </form>
      )}

      {/* Lijst met items */}
      {items.map((item) => (
        <article key={item.id}>
          <h3>
            {/* Linkt naar de detailpagina van dit item op basis van het resource en id */}
            <Link to={`/${resource}/${item.id}`}>{item.titel}</Link>
          </h3>
          <p>{item[bodyField]}</p>
          {canEdit && (
            <div>
              <button type="button" onClick={() => startEdit(item)}>
                Wijzigen
              </button>

              {/* Eerst om bevestiging vragen voordat DELETE wordt verstuurd */}
              {confirmDeleteId === item.id ? (
                <span>
                  {' '}
                  Weet je zeker dat je &ldquo;{item.titel}&rdquo; wilt verwijderen?{' '}
                  <button type="button" onClick={() => handleDelete(item.id)}>
                    Ja, verwijderen
                  </button>{' '}
                  <button type="button" onClick={() => setConfirmDeleteId(null)}>
                    Annuleren
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMsg('');
                    setConfirmDeleteId(item.id);
                  }}
                >
                  Verwijderen
                </button>
              )}
            </div>
          )}
        </article>
      ))}
    </main>
  );
}