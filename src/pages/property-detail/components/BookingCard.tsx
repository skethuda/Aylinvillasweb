import { useState, useEffect } from 'react';
import { Property, supabase } from '../../../lib/supabase';
import BookingModal from './BookingModal';

interface BookingCardProps {
  checkInDate: Date | null;
  checkOutDate: Date | null;
  property: Property;
}

interface SeasonalPrice {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  price_per_night: number;
}

export default function BookingCard({ checkInDate, checkOutDate, property }: BookingCardProps) {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [seasonalPrices, setSeasonalPrices] = useState<SeasonalPrice[]>([]);
  const [calculatedPrice, setCalculatedPrice] = useState<number>(0);
  const [priceBreakdown, setPriceBreakdown] = useState<Array<{ date: string; price: number; seasonName: string }>>([]);

  useEffect(() => {
    loadSeasonalPrices();
  }, [property.id]);

  useEffect(() => {
    if (checkInDate && checkOutDate) {
      calculateSeasonalPrice();
    }
  }, [checkInDate, checkOutDate, seasonalPrices]);

  const loadSeasonalPrices = async () => {
    try {
      const { data, error } = await supabase
        .from('seasonal_pricing')
        .select('*')
        .eq('property_id', property.id)
        .order('start_date', { ascending: true });

      if (error) throw error;
      setSeasonalPrices(data || []);
    } catch (error) {
      console.error('Sezonluk fiyatlar yüklenirken hata:', error);
    }
  };

  const calculateSeasonalPrice = () => {
    if (!checkInDate || !checkOutDate) {
      setCalculatedPrice(0);
      setPriceBreakdown([]);
      return;
    }

    let totalPrice = 0;
    const breakdown: Array<{ date: string; price: number; seasonName: string }> = [];
    const currentDate = new Date(checkInDate);
    const endDate = new Date(checkOutDate);

    while (currentDate < endDate) {
      const dateStr = currentDate.toISOString().split('T')[0];
      
      // Bu tarih için uygun sezonu bul
      const matchingSeason = seasonalPrices.find(season => {
        const seasonStart = new Date(season.start_date);
        const seasonEnd = new Date(season.end_date);
        return currentDate >= seasonStart && currentDate <= seasonEnd;
      });

      const nightPrice = matchingSeason ? matchingSeason.price_per_night : property.price_per_night;
      const seasonName = matchingSeason ? matchingSeason.season_name : 'Normal Fiyat';

      totalPrice += nightPrice;
      breakdown.push({
        date: dateStr,
        price: nightPrice,
        seasonName: seasonName
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    setCalculatedPrice(totalPrice);
    setPriceBreakdown(breakdown);
  };

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const diffTime = Math.abs(checkOutDate.getTime() - checkInDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const nights = calculateNights();
  // Sezon fiyatı varsa calculatedPrice kullan, yoksa normal fiyattan hesapla
  const basePrice = (calculatedPrice > 0 && nights > 0) ? calculatedPrice : property.price_per_night * nights;
  const cleaningFee = property.cleaning_fee || 0; // Backend'den gelen temizlik ücreti
  const totalPrice = basePrice + cleaningFee;

  // Sezon bazında gruplandırılmış fiyat özeti
  const getSeasonSummary = () => {
    const summary: { [key: string]: { nights: number; totalPrice: number } } = {};
    
    priceBreakdown.forEach(item => {
      if (!summary[item.seasonName]) {
        summary[item.seasonName] = { nights: 0, totalPrice: 0 };
      }
      summary[item.seasonName].nights += 1;
      summary[item.seasonName].totalPrice += item.price;
    });

    return summary;
  };

  const seasonSummary = getSeasonSummary();
  // Sezon fiyatı var mı kontrol et
  const hasSeasonalPricing = seasonalPrices.length > 0 && Object.keys(seasonSummary).length > 0;

  const handleBooking = () => {
    if (!checkInDate || !checkOutDate) {
      alert('Lütfen giriş ve çıkış tarihlerini seçin');
      return;
    }
    if (adults + children > property.max_guests) {
      alert(`Bu konaklama yeri maksimum ${property.max_guests} misafir kabul ediyor`);
      return;
    }
    setShowBookingModal(true);
  };

  return (
    <>
      <div className="bg-white border border-gray-300 rounded-xl p-6 shadow-lg sticky top-24">
        <div className="flex justify-between items-center mb-6">
          <div>
            <span className="text-2xl font-bold text-gray-900">₺{property.price_per_night.toLocaleString('tr-TR')}</span>
            <span className="text-gray-600 ml-1">/gece</span>
            {seasonalPrices.length > 0 && (
              <div className="text-xs text-teal-600 mt-1">Sezonluk fiyatlandırma aktif</div>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <i className="ri-star-fill text-[#FFA500]"></i>
            <span className="font-semibold">{property.rating}</span>
            <span className="text-gray-600 text-sm">({property.review_count})</span>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 border border-gray-300 rounded-lg overflow-hidden">
            <div className="p-3 border-r border-gray-300">
              <label className="text-xs font-semibold text-gray-900 block mb-1">GİRİŞ</label>
              <input 
                type="text" 
                value={checkInDate ? checkInDate.toLocaleDateString('tr-TR') : ''} 
                placeholder="Tarih seçin"
                readOnly
                className="text-sm text-gray-700 w-full outline-none bg-transparent cursor-pointer"
              />
            </div>
            <div className="p-3">
              <label className="text-xs font-semibold text-gray-900 block mb-1">ÇIKIŞ</label>
              <input 
                type="text" 
                value={checkOutDate ? checkOutDate.toLocaleDateString('tr-TR') : ''} 
                placeholder="Tarih seçin"
                readOnly
                className="text-sm text-gray-700 w-full outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          <div className="border border-gray-300 rounded-lg p-3">
            <label className="text-xs font-semibold text-gray-900 block mb-2">MİSAFİRLER</label>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Yetişkin</span>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:border-gray-900 transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line"></i>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">{adults}</span>
                  <button 
                    onClick={() => setAdults(Math.min(property.max_guests, adults + 1))}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:border-gray-900 transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line"></i>
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Çocuk</span>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:border-gray-900 transition-colors cursor-pointer"
                  >
                    <i className="ri-subtract-line"></i>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">{children}</span>
                  <button 
                    onClick={() => setChildren(Math.min(property.max_guests - adults, children + 1))}
                    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-full hover:border-gray-900 transition-colors cursor-pointer"
                  >
                    <i className="ri-add-line"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={handleBooking}
          className="w-full bg-[#FF5A5F] text-white py-3 rounded-lg font-semibold hover:bg-[#E54950] transition-colors mb-4 whitespace-nowrap cursor-pointer"
        >
          Rezervasyon Yap
        </button>

        {nights > 0 && (
          <div className="space-y-3 pt-4 border-t border-gray-200">
            {/* Sezon bazında fiyat detayı - sadece sezon fiyatı varsa göster */}
            {hasSeasonalPricing && (
              <div className="space-y-2 mb-3 pb-3 border-b border-gray-200">
                {Object.entries(seasonSummary).map(([seasonName, data]) => (
                  <div key={seasonName} className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      {seasonName} ({data.nights} gece)
                    </span>
                    <span className="text-gray-900">₺{data.totalPrice.toLocaleString('tr-TR')}</span>
                  </div>
                ))}
              </div>
            )}
            
            {/* Normal fiyat gösterimi - sezon yoksa */}
            {!hasSeasonalPricing && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">₺{property.price_per_night.toLocaleString('tr-TR')} x {nights} gece</span>
                <span className="text-gray-900">₺{basePrice.toLocaleString('tr-TR')}</span>
              </div>
            )}
            
            <div className="flex justify-between text-sm">
              <span className="text-gray-700">Temizlik ücreti (sabit)</span>
              <span className="text-gray-900">₺{cleaningFee.toLocaleString('tr-TR')}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-200">
              <span className="font-semibold text-gray-900">Toplam</span>
              <span className="font-semibold text-gray-900">₺{totalPrice.toLocaleString('tr-TR')}</span>
            </div>
          </div>
        )}
      </div>

      {showBookingModal && (
        <BookingModal
          property={property}
          checkInDate={checkInDate!}
          checkOutDate={checkOutDate!}
          adults={adults}
          children={children}
          totalAmount={totalPrice}
          onClose={() => setShowBookingModal(false)}
        />
      )}
    </>
  );
}
