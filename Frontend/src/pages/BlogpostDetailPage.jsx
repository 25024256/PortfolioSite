// src/pages/BlogpostDetailPage.jsx
import ItemDetail from '../components/ItemDetail.jsx';

// Detailpagina voor een losse blogpost (/blogposts/:id)
export default function BlogpostDetailPage() {
  return (
    <ItemDetail
      resource="blogposts"
      backTo="/blogposts"
      backLabel="Terug naar blogposts"
      bodyField="content"
      notFoundText="Deze blogpost bestaat niet of is verwijderd."
    />
  );
}