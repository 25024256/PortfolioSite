import CrudList from '../components/CrudList.jsx';

// Gebruikt de herbruikbare CrudList voor het endpoint /api/blogposts
export default function BlogpostsPage() {
  return (
    <CrudList
      key="blogposts"
      heading="Blogposts"
      resource="blogposts"
      bodyField="content"
    />
  );
}