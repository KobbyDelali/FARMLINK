import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import { Sprout, CloudRain, TrendingUp, Users, CheckCircle, ShoppingBasket, Clock, Star, ChevronRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-cream to-white">
        <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block bg-fresh/10 text-forest text-xs font-semibold px-3 py-1 rounded-full mb-4">
              Smart Agricultural Marketplace
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-charcoal">
              Grow More. <span className="text-forest">Waste Less.</span><br/>
              Sell Smarter.
            </h1>
            <p className="mt-5 text-gray-600 text-lg">
              FarmLink connects farmers directly with buyers, making it easier to sell produce before harvest,
              monitor weather conditions, and reduce post-harvest losses.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Join FarmLink</Link>
              <Link to="/login" className="btn-outline">Explore Produce</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2"><CheckCircle size={16} className="text-fresh"/> Pre-order before harvest</div>
              <div className="flex items-center gap-2"><CloudRain size={16} className="text-fresh"/> Weather alerts</div>
              <div className="flex items-center gap-2"><TrendingUp size={16} className="text-fresh"/> Reduce food loss</div>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80"
              alt="Farm"
              className="rounded-2xl shadow-xl object-cover w-full h-[420px]"
            />
            <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow p-3 text-sm">
              <p className="font-bold text-forest">+800 farmers</p>
              <p className="text-gray-500 text-xs">already selling smarter</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2">How FarmLink Works</h2>
          <p className="text-center text-gray-600 mb-12">A simple path from farm to market</p>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Sprout, t: 'Farmers List Produce', d: 'Add crops before harvest with expected dates and quantities.' },
              { icon: ShoppingBasket, t: 'Buyers Browse & Pre-Order', d: 'Buyers reserve produce early with transparent pricing.' },
              { icon: Clock, t: 'Harvest, Deliver, Get Paid', d: 'Deliveries are coordinated and payment handled securely.' },
            ].map((s, i) => (
              <div key={i} className="card text-center">
                <div className="mx-auto w-14 h-14 rounded-xl bg-forest text-white flex items-center justify-center mb-4"><s.icon size={26}/></div>
                <h3 className="font-bold mb-2">{s.t}</h3>
                <p className="text-sm text-gray-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[['800+','Farmers'],['1,500+','Buyers'],['5K+','Transactions'],['15%','Average Waste Reduction']].map(([v,l],i)=>(
            <div key={i}>
              <p className="text-3xl md:text-4xl font-extrabold text-golden">{v}</p>
              <p className="text-sm opacity-80 mt-1">{l}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-xs opacity-60 mt-6">Grow More.  Waste Less.  Sell Smarter.</p>
      </section>

      {/* Featured */}
      <section id="browse" className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-2">Featured Produce</h2>
          <p className="text-center text-gray-600 mb-12">Fresh from trusted farmers</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              ['Tomatoes','https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600'],
              ['Maize','https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600'],
              ['Pineapple','https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600'],
              ['Cassava','https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=600'],
            ].map(([n,img],i)=>(
              <div key={i} className="card p-0 overflow-hidden">
                <img src={img} alt={n} className="w-full h-40 object-cover" />
                <div className="p-3"><p className="font-semibold text-sm">{n}</p></div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/login" className="btn-primary">Browse All Produce <ChevronRight size={16}/></Link>
          </div>
        </div>
      </section>

        {/* About Us */}
      <section id="about" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            {/* New Image: Farmer in cocoa farm with smartphone */}
                        <img
              src="https://images.pexels.com/photos/442589/pexels-photo-442589.jpeg?auto=compress&cs=tinysrgb&w=1200"
              alt="Smiling farmer in his farm holding a smartphone"
              className="rounded-2xl shadow-xl object-cover object-top w-full h-[450px]"
            />
            
            {/* Floating Tech Badge */}
            <div className="absolute -bottom-6 -right-6 bg-white p-4 rounded-xl shadow-lg border border-gray-100 flex items-center gap-3">
              <div className="bg-fresh/20 p-2 rounded-lg text-fresh">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-charcoal">+40% Income</p>
                <p className="text-xs text-gray-500">For connected farmers</p>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-charcoal mb-4">
              About <span className="text-forest">FarmLink</span>
            </h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              FarmLink was born out of a simple observation: while Ghanaian farmers produce some of the finest crops in the world, a significant portion of their harvest is lost due to poor market access, unpredictable weather, and lack of direct connections to buyers.
            </p>
            <p className="text-gray-600 mb-6 leading-relaxed">
              We built FarmLink to bridge this gap. By combining technology with agriculture, we empower smallholder farmers to sell their produce <b>before</b> it is even harvested, monitor weather conditions to prevent post-harvest losses, and connect directly with wholesalers, retailers, and consumers who value fresh, local food.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-cream p-4 rounded-xl border border-green-100">
                <h3 className="font-bold text-forest mb-1 flex items-center gap-2">
                  <Sprout size={16} /> Our Mission
                </h3>
                <p className="text-sm text-gray-600">To reduce post-harvest losses and increase farmer income through smart technology.</p>
              </div>
              <div className="bg-cream p-4 rounded-xl border border-green-100">
                <h3 className="font-bold text-forest mb-1 flex items-center gap-2">
                  <Users size={16} /> Our Vision
                </h3>
                <p className="text-sm text-gray-600">A future where no harvest goes to waste and every farmer has direct access to the market.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">What Users Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              ['Kofi M.', 'Farmer, Ashanti', 'I sold my tomatoes before harvest for the first time. No more wasted produce!'],
              ['Ama O.', 'Farmer, Northern', 'The weather alerts warned me about rain — I harvested early and saved my maize.'],
              ['Kwame B.', 'Wholesaler, Accra', 'Fresh produce directly from farmers at fair prices. FarmLink is a game changer.'],
            ].map(([n,r,q],i)=>(
              <div key={i} className="card">
                <div className="flex text-golden mb-2">{[...Array(5)].map((_,x)=><Star key={x} size={16} fill="currentColor"/>)}</div>
                <p className="text-sm italic text-gray-700">"{q}"</p>
                <p className="mt-3 text-sm font-semibold">{n} <span className="text-gray-500 font-normal">— {r}</span></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="py-20 bg-forest text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Ready to connect with farmers?</h2>
          <p className="opacity-90 mb-8">Join thousands of farmers and buyers trading smarter on FarmLink.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/register" className="btn-gold">Get Started Free</Link>
            <a href="https://wa.me/233546598353" className="btn-outline !text-white !border-white">Contact Us</a>
          </div>
        </div>
      </section>

      <footer className="bg-charcoal text-white py-10">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="font-bold text-lg flex items-center gap-2"><Sprout size={18}/> FarmLink</p>
            <p className="opacity-70 mt-2">Connecting farmers to markets, reducing food loss.</p>
          </div>
          <div>
            <p className="font-semibold mb-2">Platform</p>
            <ul className="space-y-1 opacity-70">
              <li><a href="/#how">How It Works</a></li>
              <li><a href="/#browse">Browse Produce</a></li>
              <li><Link to="/register">Get Started</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-2">Company</p>
            <ul className="space-y-1 opacity-70">
              <li><a href="/#about">About Us</a></li>
              <li><a href="https://wa.me/233546598353">Contact</a></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold mb-2">Contact</p>
            <p className="opacity-70">farmlink.gh@gmail.com</p>
            <p className="opacity-70">+233 54 659 8353</p>
            <p className="opacity-70">Ho, Ghana</p>
          </div>
        </div>
        <p className="text-center opacity-50 text-xs mt-6">© {new Date().getFullYear()} FarmLink. All rights reserved.</p>
      </footer>
    </div>
  );
}