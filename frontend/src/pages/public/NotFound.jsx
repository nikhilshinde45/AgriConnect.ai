import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import Button from '../../components/ui/Button';

const NotFound = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
    <p className="text-8xl font-extrabold text-primary-200">404</p>
    <h1 className="text-2xl font-bold text-slate-900 mt-4">Page not found</h1>
    <p className="text-slate-500 mt-2 max-w-md">The page you&apos;re looking for doesn&apos;t exist or has been moved.</p>
    <Link to="/" className="mt-8">
      <Button leftIcon={<Home size={18} />}>Back to Home</Button>
    </Link>
  </div>
);

export default NotFound;
