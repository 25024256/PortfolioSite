import CrudList from '../components/CrudList.jsx';

// Gebruikt de herbruikbare CrudList voor het endpoint /api/projects
export default function ProjectsPage() {
  return <CrudList heading="Projects" resource="projects" bodyField="description" />;
}