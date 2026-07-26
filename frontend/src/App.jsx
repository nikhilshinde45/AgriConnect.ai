import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import AppRouter from './routes/AppRouter';

const App = () => (
  <AuthProvider>
    <CartProvider>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: 'var(--radius-xl)',
            background: 'var(--color-surface-overlay)',
            color: 'var(--color-foreground)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-elevated)',
            fontSize: '14px',
            fontWeight: 500,
          },
          success: { iconTheme: { primary: 'var(--color-success-500)', secondary: 'var(--color-surface)' } },
          error: { iconTheme: { primary: 'var(--color-danger-500)', secondary: 'var(--color-surface)' } },
        }}
      />
    </CartProvider>
  </AuthProvider>
);

export default App;
