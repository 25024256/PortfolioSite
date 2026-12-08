// src/pages/HomePage.jsx
export default function HomePage() {
  const skills = ['HTML', 'CSS', 'Java', 'JavaScript', 'PHP'];

  return (
    <main className="container">
      <h2>About Me</h2>
      <p>
        Hello! I&apos;m Emma, a web developer based in Leiden. Feel free to explore my
        portfolio and learn more about my work and experiences.
      </p>

      <h3>Skills</h3>
      <ul>
        {skills.map((skill) => (
          <li key={skill}>{skill}</li>
        ))}
      </ul>

      <aside aria-label="Lofi Music Player">
        <h3>Lofi Music Player</h3>
        <p>Listen to some relaxing lofi music while you browse my portfolio!</p>
      </aside>

      <footer>
        <p>&copy; 2026 Emma van Iterson</p>
      </footer>
    </main>
    );
}