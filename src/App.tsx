import { useUserProfile } from './hooks/useUserProfile';

export default function App() {
  const { user, loading, error, fetchUser } = useUserProfile();

  return (
    <main>
      <h1>VaultApp</h1>

      <button onClick={fetchUser} disabled={loading}>
        {loading ? 'Fetching...' : 'Test Protected API Call'}
      </button>

      {error && <p role="alert">{error}</p>}

      {user && <pre>{JSON.stringify(user, null, 2)}</pre>}
    </main>
  );
}
