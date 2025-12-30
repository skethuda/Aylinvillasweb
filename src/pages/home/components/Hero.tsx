import { useState } from 'react';

interface HeroProps {
  onLoginClick: () => void;
}

export default function Hero({ onLoginClick }: HeroProps) {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('1');
  const [isScrolled, setIsScrolled] = useState(false);

  useState(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({ location, checkIn, checkOut, guests });
  };

  return (
    <div className="relative min-h-screen">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white/90 backdrop-blur-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <img src="https://public.readdy.ai/ai/img_res/bf93f0a3-795b-41b5-a70f-73359ca2b60d.png" alt="Logo" className="h-10 w-10 object-contain" />
              <span className="text-2xl font-bold text-[#2C2C2C]">KonaklaYer</span>
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={onLoginClick} className="px-6 py-2 border-2 border-[#2C2C2C] text-[#2C2C2C] rounded-full font-semibold hover:bg-[#2C2C2C] hover:text-white transition-colors whitespace-nowrap">
                Giriş Yap
              </button>
              <button className="px-6 py-2 bg-[#FF5A5F] text-white rounded-full font-semibold hover:bg-[#E54950] transition-colors whitespace-nowrap">
                Kayıt Ol
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-20 min-h-screen flex items-center">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://readdy.ai/api/search-image?query=Modern%20luxury%20vacation%20rental%20interior%20with%20warm%20ambient%20lighting%2C%20cozy%20living%20room%20with%20large%20windows%20overlooking%20scenic%20mountain%20views%2C%20contemporary%20furniture%2C%20soft%20textures%2C%20inviting%20atmosphere%2C%20professional%20real%20estate%20photography%20style%2C%20golden%20hour%20lighting%2C%20ultra%20realistic%2C%208k%20quality&width=1920&height=1080&seq=hero-bg-001&orientation=landscape" 
            alt="Hero Background" 
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/40"></div>
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-white mb-4 leading-tight">
              Hayalinizdeki<br />Konaklamayı Keşfedin
            </h1>
            <p className="text-xl text-gray-100 font-light">
              Dünyanın dört bir yanından benzersiz yerler
            </p>
          </div>

          {/* Search Card */}
          <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-2xl p-6 max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center space-x-3 px-4 py-3 border border-gray-200 rounded-lg hover:border-[#FF5A5F] transition-colors">
                <i className="ri-map-pin-line text-2xl text-[#FF5A5F]"></i>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Konum</label>
                  <input 
                    type="text" 
                    placeholder="Nereye?" 
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full text-sm font-medium text-gray-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 px-4 py-3 border border-gray-200 rounded-lg hover:border-[#FF5A5F] transition-colors">
                <i className="ri-calendar-line text-2xl text-[#FF5A5F]"></i>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Giriş</label>
                  <input 
                    type="date" 
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full text-sm font-medium text-gray-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 px-4 py-3 border border-gray-200 rounded-lg hover:border-[#FF5A5F] transition-colors">
                <i className="ri-calendar-check-line text-2xl text-[#FF5A5F]"></i>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Çıkış</label>
                  <input 
                    type="date" 
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full text-sm font-medium text-gray-900 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 px-4 py-3 border border-gray-200 rounded-lg hover:border-[#FF5A5F] transition-colors">
                <i className="ri-user-line text-2xl text-[#FF5A5F]"></i>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Misafir</label>
                  <select 
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full text-sm font-medium text-gray-900 outline-none"
                  >
                    <option value="1">1 Misafir</option>
                    <option value="2">2 Misafir</option>
                    <option value="3">3 Misafir</option>
                    <option value="4">4 Misafir</option>
                    <option value="5">5+ Misafir</option>
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" className="w-full mt-6 bg-[#FF5A5F] text-white py-4 rounded-full font-bold text-lg hover:bg-[#E54950] transition-colors flex items-center justify-center space-x-2 whitespace-nowrap">
              <i className="ri-search-line text-xl"></i>
              <span>Ara</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
