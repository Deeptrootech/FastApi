import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return <main className="auth-card"><h1>Page not found</h1><Link to="/projects">Go to projects</Link></main>;
}
