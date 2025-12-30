import { useState } from 'react';
import Hero from './components/Hero';
import FilterBar from './components/FilterBar';
import FeaturedListings from './components/FeaturedListings';
import Features from './components/Features';
import Testimonials from './components/Testimonials';
import Footer from './components/Footer';

export default function HomePage() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F7F7F5]">
      <Hero onLoginClick={() => setIsLoginOpen(true)} />
      <FilterBar />
      <FeaturedListings onBookingClick={() => setIsBookingOpen(true)} />
      <Features />
      <Testimonials />
      <Footer />
      
      {isLoginOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setIsLoginOpen(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Giriş Yap</h2>
              <button onClick={() => setIsLoginOpen(false)} className="text-gray-400 hover:text-gray-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
                <input type="email" placeholder="ornek@email.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37]" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Şifre</label>
                <input type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37]" />
              </div>
              <button type="submit" className="w-full bg-[#D4AF37] text-white py-3 rounded-lg font-semibold hover:bg-[#B8960D] transition-colors whitespace-nowrap">
                Giriş Yap
              </button>
              <div className="text-center text-sm text-gray-600">
                Hesabınız yok mu? <button type="button" className="text-[#D4AF37] font-semibold hover:underline">Kayıt Olun</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isBookingOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setIsBookingOpen(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Rezervasyon Yap</h2>
              <button onClick={() => setIsBookingOpen(false)} className="text-gray-400 hover:text-gray-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>
            <form className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ad</label>
                  <input type="text" placeholder="Adınız" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Soyad</label>
                  <input type="text" placeholder="Soyadınız" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
                <input type="email" placeholder="ornek@email.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Telefon</label>
                <input type="tel" placeholder="+90 5XX XXX XX XX" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Giriş Tarihi</label>
                  <input type="date" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Çıkış Tarihi</label>
                  <input type="date" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Yetişkin Sayısı</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm" required>
                    <option value="1">1 Yetişkin</option>
                    <option value="2">2 Yetişkin</option>
                    <option value="3">3 Yetişkin</option>
                    <option value="4">4 Yetişkin</option>
                    <option value="5">5+ Yetişkin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Çocuk Sayısı</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm">
                    <option value="0">Çocuk Yok</option>
                    <option value="1">1 Çocuk</option>
                    <option value="2">2 Çocuk</option>
                    <option value="3">3 Çocuk</option>
                    <option value="4">4+ Çocuk</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Özel İstekler (İsteğe Bağlı)</label>
                <textarea placeholder="Özel isteklerinizi buraya yazabilirsiniz..." rows={4} maxLength={500} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-[#D4AF37] text-sm resize-none"></textarea>
                <p className="text-xs text-gray-500 mt-1">Maksimum 500 karakter</p>
              </div>

              <div className="bg-[#F7F7F5] p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Toplam Tutar</span>
                  <span className="text-2xl font-bold text-gray-900">₺2,450</span>
                </div>
                <p className="text-xs text-gray-500">Vergiler ve ücretler dahildir</p>
              </div>

              <button type="submit" className="w-full bg-[#D4AF37] text-white py-4 rounded-lg font-semibold hover:bg-[#B8960D] transition-colors whitespace-nowrap">
                Rezervasyonu Tamamla
              </button>

              <p className="text-xs text-gray-500 text-center">
                Rezervasyon yaparak <a href="#" className="text-[#D4AF37] hover:underline">Kullanım Koşulları</a> ve <a href="#" className="text-[#D4AF37] hover:underline">Gizlilik Politikası</a>'nı kabul etmiş olursunuz.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
