import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import { useAuth } from './auth/useAuth.js';
import HomePage from './pages/HomePage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import ProjectDetailPage from './pages/ProjectDetailPage.jsx';
import BlogpostsPage from './pages/BlogpostsPage.jsx';
import BlogpostDetailPage from './pages/BlogpostDetailPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

// Kleine navigatiebalk die ook laat zien wie is ingelogd
function NavBar() {
  const { user } = useAuth();

  return (
    <header className="header">
      <nav aria-label="Main Navigation">
        <Link to="/">Home</Link> | <Link to="/projects">Projects</Link> |{' '}
        <Link to="/blogposts">Blogposts</Link> |{' '}
        <Link to="/account">{user ? user.email : 'Account'}</Link>
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route path="/blogposts/:id" element={<BlogpostDetailPage />} />
          <Route path="/account" element={<AuthPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}