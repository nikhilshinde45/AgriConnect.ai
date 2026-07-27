import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Truck, IndianRupee, Star, Leaf, TrendingUp, Heart } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAuth } from '../../contexts/AuthContext';

const features = [
  { icon: ShieldCheck, title: 'Verified Farmers', desc: 'Every farmer is verified by our admin team before they can sell on our platform.' },
  { icon: Truck, title: 'Fast Delivery', desc: 'Fresh produce delivered straight from the farm to your doorstep within hours.' },
  { icon: IndianRupee, title: 'Fair Pricing', desc: 'No middlemen involved. Farmers set prices, and you get the best possible deals.' },
  { icon: Leaf, title: '100% Organic', desc: 'We promote pesticide-free, organic farming practices for a healthier lifestyle.' },
  { icon: TrendingUp, title: 'Empowering Farmers', desc: 'Direct market access helps farmers double their income and grow their business.' },
  { icon: Heart, title: 'Community First', desc: 'Join a community that cares about sustainable agriculture and local business.' },
];

const stats = [
  { value: '500+', label: 'Active Farmers' },
  { value: '10K+', label: 'Happy Customers' },
  { value: '50+', label: 'Cities Covered' },
  { value: '99%', label: 'Satisfaction Rate' },
];

const testimonials = [
  { name: 'Priya Sharma', role: 'Customer, Pune', text: 'The freshest vegetables I have ever bought online. Love supporting local farmers directly!', rating: 5 },
  { name: 'Rajesh Patil', role: 'Farmer, Nashik', text: 'AgriConnect helped me reach customers directly. My income has literally doubled.', rating: 5 },
  { name: 'Amit Desai', role: 'Customer, Mumbai', text: 'Transparent pricing and reliable delivery. This is how food shopping should always be.', rating: 5 },
];

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const dashboardLink = user?.role === 'delivery boy' ? '/delivery/dashboard' : `/${user?.role || 'customer'}/dashboard`;

  return (
  <div className="bg-surface">
    {/* Hero */}
    <section className="relative bg-slate-900 text-white overflow-hidden min-h-[85vh] flex items-center">
      <div className="absolute inset-0">
        <img
          src="https://imgs.search.brave.com/ZReG91RDbzPCKbISrS8d1se0QSElIDe70buPvKbDI8o/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdl/cy5jb20vaWQvMTk0/MDAwNTM3My9waG90/by9oYXBweS13b21h/bi1zZWxsaW5nLWhl/ci1ob21lZ3Jvd24t/cHJvZHVjZS1hdC1h/LWZhcm1lcnMtbWFy/a2V0LmpwZz9zPTYx/Mng2MTImdz0wJms9/MjAmYz01T3pjZVB3/UU56STNfSlFtWFJZ/SjVXTER4QllGa0NY/UE5oSGw3MDRMT2k4/PQ"
          alt="Happy woman selling homegrown produce"
          className="w-full h-full object-cover opacity-50"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32 lg:py-40 z-10 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-accent-400 animate-pulse" />
            Farm to Table Marketplace
          </motion.div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight text-white drop-shadow-lg">
            Fresh produce, straight from{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-300 to-primary-200">local farmers</span>
          </h1>
          <p className="mt-8 text-xl text-primary-50/90 max-w-xl leading-relaxed drop-shadow-md font-medium">
            Connect with verified farmers in your area. Buy organic, fresh produce at fair prices
            with fast doorstep delivery.
          </p>
          <div className="mt-12 flex flex-wrap gap-5">
            <Link to="/products">
              <Button variant="white" size="lg" className="shadow-2xl shadow-black/20 text-lg px-8 py-4 h-auto" rightIcon={<ArrowRight />}>
                Browse Products
              </Button>
            </Link>
            {isAuthenticated ? (
              <Link to={dashboardLink}>
                <Button variant="white-outline" size="lg" className="text-lg px-8 py-4 h-auto backdrop-blur-sm">
                  Go to Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/register">
                <Button variant="white-outline" size="lg" className="text-lg px-8 py-4 h-auto backdrop-blur-sm">
                  Join as Farmer
                </Button>
              </Link>
            )}
          </div>
        </motion.div>
      </div>
    </section>

    {/* Stats */}
    <section className="bg-surface relative -mt-16 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-surface rounded-3xl shadow-elevated border border-border p-8 sm:p-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center group"
            >
              <p className="text-4xl sm:text-5xl font-black text-primary-600 tracking-tight group-hover:scale-110 transition-transform duration-300">{s.value}</p>
              <p className="text-sm text-muted mt-2 font-medium uppercase tracking-wider">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="gradient-mesh pt-20 pb-16 sm:pt-28 sm:pb-20 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">Why AgriConnect?</h2>
            <p className="text-lg text-muted mt-4 max-w-2xl mx-auto">A modern marketplace built to empower farmers and provide consumers with the freshest, healthiest options.</p>
          </motion.div>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="text-center h-full hover:-translate-y-2 hover:shadow-xl transition-all duration-300 border-border/60 bg-surface/80 backdrop-blur-sm">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-50 to-primary-100 text-primary-600 flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <f.icon size={32} strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{f.title}</h3>
                <p className="text-base text-muted leading-relaxed">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* Testimonials */}
    <section className="pt-16 pb-20 sm:pt-20 sm:pb-28 bg-surface-overlay border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-foreground tracking-tight mb-4">What people say</h2>
          <p className="text-lg text-muted">Don't just take our word for it.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300 bg-surface">
                <div className="flex gap-1.5 mb-6">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="text-amber-400 fill-amber-400" size={18} />
                  ))}
                </div>
                <p className="text-foreground text-lg italic leading-relaxed mb-6">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-auto pt-6 border-t border-border flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{t.name}</p>
                    <p className="text-sm text-muted">{t.role}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="relative bg-black py-16 sm:py-24 overflow-hidden mb-8 rounded-3xl mx-4 sm:mx-6 lg:mx-8 shadow-xl">
      <div className="absolute inset-0">
        <img
          src="https://imgs.search.brave.com/7gqi7pwvpCwbtFsLt6mSXsJ29HI5zYuXHTDBBE_Uk9M/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRp/YS5nZXR0eWltYWdl/cy5jb20vaWQvMTkz/OTk3MzM0My9waG90/by9oYXBweS1ncm91/cC1vZi1mYXJtZXJz/LXNlbGxpbmctdGhl/aXItcHJvZHVjZS1h/dC1hLWZhcm1lcnMt/bWFya2V0LmpwZz9z/PTYxMng2MTImdz0w/Jms9MjAmYz1PNFZJ/dGNNVlhaTl8zMXlH/UXo4VUMwMmZaNkNR/OXR4enhZYjd5NGV5/TWNZPQ"
          alt="Happy group of farmers"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>
      <div className="relative max-w-4xl mx-auto text-center px-4 z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">Ready to join the movement?</h2>
          <p className="text-xl text-primary-100 mt-6 font-medium max-w-2xl mx-auto">Experience the future of agriculture. Join thousands of farmers and customers on AgriConnect today.</p>
          <div className="mt-12 flex flex-wrap justify-center gap-5">
            {!isAuthenticated ? (
              <Link to="/register">
                <Button variant="white" size="lg" className="shadow-2xl text-lg px-8 py-4 h-auto">Create Account</Button>
              </Link>
            ) : (
              <Link to={dashboardLink}>
                <Button variant="white" size="lg" className="shadow-2xl text-lg px-8 py-4 h-auto">Go to Dashboard</Button>
              </Link>
            )}
            <Link to="/products">
              <Button variant="white-outline" size="lg" className="text-lg px-8 py-4 h-auto backdrop-blur-md">Explore Products</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  </div>
  );
};

export default Home;
