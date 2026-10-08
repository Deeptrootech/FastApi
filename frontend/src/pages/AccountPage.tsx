import { useAuth } from "../auth/AuthContext";
export default function AccountPage() {
  const { user } = useAuth();
  return <><header className="page-heading"><h1>My account</h1></header>
    <section className="panel padded"><dl>
      <dt>Name</dt><dd>{user?.name}</dd><dt>Email</dt><dd>{user?.email}</dd>
      <dt>Account role</dt><dd>{user?.user_role}</dd>
    </dl></section></>;
}
