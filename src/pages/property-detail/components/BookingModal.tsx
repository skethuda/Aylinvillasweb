
import { useState } from 'react';
import { Property, supabase } from '../../../lib/supabase';

interface BookingModalProps {
  property: Property;
  checkInDate: Date;
  checkOutDate: Date;
  adults: number;
  children: number;
  totalAmount: number;
  onClose: () => void;
}

export default function BookingModal({
  property,
  checkInDate,
  checkOutDate,
  adults,
  children,
  totalAmount,
  onClose
}: BookingModalProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Tarih çakışması kontrolü - çıkış günü dahil değil
      const checkInStr = checkInDate.toISOString().split('T')[0];
      const checkOutStr = checkOutDate.toISOString().split('T')[0];

      const { data: existingBookings, error: checkError } = await supabase
        .from('bookings')
        .select('*')
        .eq('property_id', property.id)
        .in('status', ['pending', 'confirmed'])
        .or(`and(check_in_date.lt.${checkOutStr},check_out_date.gt.${checkInStr})`);

      if (checkError) throw checkError;

      if (existingBookings && existingBookings.length > 0) {
        alert('Seçtiğiniz tarihler için bu konaklama yeri zaten rezerve edilmiş. Lütfen farklı tarihler seçin.');
        setLoading(false);
        return;
      }

      // Rezervasyon oluştur
      const { error } = await supabase.from('bookings').insert({
        property_id: property.id,
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        check_in_date: checkInStr,
        check_out_date: checkOutStr,
        adults,
        children,
        special_requests: formData.specialRequests,
        total_amount: totalAmount,
        status: 'pending'
      });

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Rezervasyon hatası:', error);
      alert('Rezervasyon yapılırken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-check-line text-3xl text-green-600"></i>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Rezervasyon Başarılı!</h3>
          <p className="text-gray-600">Rezervasyonunuz alındı. En kısa sürede size dönüş yapılacaktır.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl max-w-2xl w-full my-8">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Rezervasyon Bilgileri</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">{property.title}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Giriş:</span>
                <p className="font-semibold text-gray-900">{checkInDate.toLocaleDateString('tr-TR')}</p>
              </div>
              <div>
                <span className="text-gray-600">Çıkış:</span>
                <p className="font-semibold text-gray-900">{checkOutDate.toLocaleDateString('tr-TR')}</p>
              </div>
              <div>
                <span className="text-gray-600">Misafirler:</span>
                <p className="font-semibold text-gray-900">{adults} yetişkin, {children} çocuk</p>
              </div>
              <div>
                <span className="text-gray-600">Toplam Tutar:</span>
                <p className="font-semibold text-[#FF5A5F] text-lg">₺{totalAmount.toLocaleString('tr-TR')}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Ad</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] text-sm"
                  placeholder="Adınız"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Soyad</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] text-sm"
                  placeholder="Soyadınız"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">E-posta</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] text-sm"
                placeholder="ornek@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Telefon</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] text-sm"
                placeholder="+90 5XX XXX XX XX"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">Özel İstekler (Opsiyonel)</label>
              <textarea
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleChange}
                rows={3}
                maxLength={500}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5A5F] text-sm resize-none"
                placeholder="Varsa özel isteklerinizi buraya yazabilirsiniz..."
              />
              <p className="text-xs text-gray-500 mt-1">{formData.specialRequests.length}/500 karakter</p>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-[#FF5A5F] text-white rounded-lg font-semibold hover:bg-[#E54950] transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
              >
                {loading ? 'Kaydediliyor...' : 'Rezervasyonu Onayla'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
