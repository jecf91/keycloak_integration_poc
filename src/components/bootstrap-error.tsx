interface BootstrapErrorProps {
  message: string;
}

export function BootstrapError({ message }: BootstrapErrorProps) {
  return (
    <main role="alert">
      <h1>VaultApp</h1>
      <h2>Unable to initialize the application</h2>
      <p>{message}</p>
    </main>
  );
}
