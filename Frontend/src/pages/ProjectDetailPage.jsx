// src/pages/ProjectDetailPage.jsx
import ItemDetail from '../components/ItemDetail.jsx';

// Detailpagina voor een los project (/projects/:id)
export default function ProjectDetailPage() {
  return (
    <ItemDetail
      resource="projects"
      backTo="/projects"
      backLabel="Terug naar projecten"
      bodyField="description"
      notFoundText="Dit project bestaat niet of is verwijderd."
    />
  );
}