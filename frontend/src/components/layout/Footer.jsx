import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3 group cursor-pointer w-fit">
            <div className="w-7 h-7 rounded-lg bg-primary-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <span className="text-white font-bold text-xs tracking-tighter">AC</span>
            </div>
            <span className="text-base font-bold text-white group-hover:text-primary-400 transition-colors">AgriConnect</span>
          </div>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            Connecting local farmers directly with consumers. Fresh produce, fair prices,
            sustainable agriculture — delivered to your doorstep.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-1.5 text-xs">
            {['/', '/products', '/about', '/contact', '/register'].map((path) => (
              <li key={path}>
                <Link to={path} className="hover:text-primary-400 hover:translate-x-1 inline-block transition-all">
                  {path === '/' ? 'Home' : path.slice(1).charAt(0).toUpperCase() + path.slice(2)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Contact</h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer group"><Mail size={14} className="text-slate-500 group-hover:text-primary-400 transition-colors" /> support@agriconnect.com</li>
            <li className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer group"><Phone size={14} className="text-slate-500 group-hover:text-primary-400 transition-colors" /> +91 98765 43210</li>
            <li className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer group"><MapPin size={14} className="text-slate-500 group-hover:text-primary-400 transition-colors" /> Pune, Maharashtra</li>
          </ul>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} AgriConnect. All rights reserved.</p>
        <div className="flex gap-4">
          <Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="#" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
