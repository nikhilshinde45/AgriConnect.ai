import { motion } from 'framer-motion';
import { Heart, Globe, Users } from 'lucide-react';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';

const values = [
  { icon: Heart, title: 'Community First', desc: 'We believe in empowering local farming communities and building lasting relationships.' },
  { icon: Globe, title: 'Sustainability', desc: 'Reducing food miles and promoting sustainable agricultural practices across India.' },
  { icon: Users, title: 'Transparency', desc: 'Know exactly where your food comes from and who grows it.' },
];

const About = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <PageHeader title="About AgriConnect" subtitle="Bridging the gap between farmers and consumers" />
    <div className="grid lg:grid-cols-2 gap-10 items-center mb-16">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <div className="rounded-2xl overflow-hidden aspect-[4/3]">
          <img src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=800" alt="Farmers" className="w-full h-full object-cover" />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
        <p className="text-slate-600 leading-relaxed mb-4">
          AgriConnect is a farm-to-table marketplace that connects local farmers directly with consumers.
          We eliminate middlemen, ensure fair pricing, and deliver the freshest produce to your doorstep.
        </p>
        <p className="text-slate-600 leading-relaxed">
          Founded with a vision to transform India&apos;s agricultural supply chain, we provide farmers
          with a digital platform to reach customers and give consumers access to verified, fresh produce.
        </p>
      </motion.div>
    </div>
    <div className="grid md:grid-cols-3 gap-6">
      {values.map((v, i) => (
        <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
          <Card hover className="text-center h-full">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
              <v.icon size={24} />
            </div>
            <h3 className="font-bold text-slate-900">{v.title}</h3>
            <p className="text-sm text-slate-500 mt-2">{v.desc}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  </div>
);

export default About;
