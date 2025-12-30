interface SeasonalPricing {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  price_per_night: number;
}

interface PricingTableProps {
  pricePerNight: number;
  cleaningFee: number;
  seasonalPricing?: SeasonalPricing[];
}

export default function PricingTable({ pricePerNight, cleaningFee, seasonalPricing = [] }: PricingTableProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="border-b border-gray-200 pb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Fiyatlandırma</h2>
      
      {/* Base Pricing */}
      <div className="bg-gray-50 rounded-lg p-6 space-y-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-gray-700">Standart Gecelik Ücret</span>
          <span className="font-semibold text-gray-900">₺{pricePerNight.toLocaleString('tr-TR')}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-700">Temizlik ücreti (sabit)</span>
          <span className="font-semibold text-gray-900">₺{cleaningFee.toLocaleString('tr-TR')}</span>
        </div>
        <div className="border-t border-gray-300 pt-4 flex justify-between items-center">
          <span className="font-bold text-gray-900">Toplam (1 gece)</span>
          <span className="font-bold text-gray-900 text-xl">₺{(pricePerNight + cleaningFee).toLocaleString('tr-TR')}</span>
        </div>
      </div>

      {/* Seasonal Pricing Table */}
      {seasonalPricing.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Sezonluk Fiyatlar</h3>
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Sezon Adı</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Başlangıç Tarihi</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Bitiş Tarihi</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Gecelik Fiyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {seasonalPricing.map((season) => (
                  <tr key={season.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{season.season_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{formatDate(season.start_date)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{formatDate(season.end_date)}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                      ₺{season.price_per_night.toLocaleString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-sm text-gray-600 mt-4">
        * Fiyatlar rezervasyon tarihlerine göre değişiklik gösterebilir. Sezonluk fiyatlar belirtilen tarih aralıklarında geçerlidir.
      </p>
    </div>
  );
}
