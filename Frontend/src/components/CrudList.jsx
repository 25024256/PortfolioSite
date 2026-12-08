import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../auth/useAuth.js';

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

  // Maakt een nieuw item aan (POST) of werkt een bestaand item bij (PUT)
  async function handleSave(e) {
    e.preventDefault();
    setMsg('');
    const payload = { titel: title, [bodyField]: text };

    try {
      if (editId) {
        await api(`/${resource}/${editId}`, { method: 'PUT', body: payload });
        setMsg('Bijgewerkt.');
      } else {
        await api(`/${resource}`, { method: 'POST', body: payload });
        setMsg('Toegevoegd.');
      }
      setEditId(null);
      setTitle('');
      setText('');
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }

  // Verwijdert een item (DELETE) en ververst daarna de lijst
  async function handleDelete(id) {
    setMsg('');
    try {
      await api(`/${resource}/${id}`, { method: 'DELETE' });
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
          <h3>{editId ? 'Bewerken' : 'Nieuw item'}</h3>
          <input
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
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setTitle('');
                setText('');
              }}
            >
              Annuleren
            </button>
          )}
        </form>
      )}

      {/* Lijst met items */}
      {items.map((item) => (
        <article key={item.id}>
          <h3>{item.titel}</h3>
          <p>{item[bodyField]}</p>
          {canEdit && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setEditId(item.id);
                  setTitle(item.titel);
                  setText(item[bodyField] || '');
                }}
              >
                Wijzigen
              </button>
              <button type="button" onClick={() => handleDelete(item.id)}>
                Verwijderen
              </button>
            </div>
          )}
        </article>
      ))}
    </main>
  );
}