import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Button from '../../components/ui/Button';

const Unauthorized = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
    <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-5">
      <ShieldAlert size={32} />
    </div>
    <h1 className="text-2xl font-bold text-slate-900">Access Denied</h1>
    <p className="text-slate-500 mt-2 max-w-md">You don&apos;t have permission to access this page.</p>
    <Link to="/" className="mt-8">
      <Button>Go to Home</Button>
    </Link>
  </div>
);

export default Unauthorized;
