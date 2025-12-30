import { useState } from 'react';

export default function FilterBar() {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showAllFilters, setShowAllFilters] = useState(false);

  const filters = [
    { id: 'all', label: 'Tüm Konaklama Türleri', icon: 'ri-home-line' },
    { id: 'houses', label: 'Evler', icon: 'ri-home-4-line' },
    { id: 'apartments', label: 'Apartmanlar', icon: 'ri-building-line' },
    { id: 'villas', label: 'Villalar', icon: 'ri-hotel-line' },
    { id: 'boutique', label: 'Butik Oteller', icon: 'ri-store-2-line' },
    { id: 'mountain', label: 'Dağ Evleri', icon: 'ri-landscape-line' },
  ];

  return (
    <div className="sticky top-20 z-30 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center space-x-3 overflow-x-auto scrollbar-hide">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedFilter(filter.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full border-2 transition-all whitespace-nowrap ${
                selectedFilter === filter.id
                  ? 'bg-[#2C2C2C] text-white border-[#2C2C2C]'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-[#2C2C2C]'
              }`}
            >
              <i className={`${filter.icon} text-lg`}></i>
              <span className="font-medium text-sm">{filter.label}</span>
            </button>
          ))}
          
          <button
            onClick={() => setShowAllFilters(true)}
            className="flex items-center space-x-2 px-6 py-3 rounded-full border-2 border-gray-300 bg-white text-gray-700 hover:border-[#2C2C2C] transition-all whitespace-nowrap"
          >
            <i className="ri-equalizer-line text-lg"></i>
            <span className="font-medium text-sm">Tüm Filtreler</span>
          </button>
        </div>
      </div>

      {showAllFilters && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAllFilters(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Filtreler</h2>
              <button onClick={() => setShowAllFilters(false)} className="text-gray-400 hover:text-gray-600">
                <i className="ri-close-line text-2xl"></i>
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Fiyat Aralığı</h3>
                <div className="flex items-center space-x-4">
                  <input type="number" placeholder="Min" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg" />
                  <span className="text-gray-500">-</span>
                  <input type="number" placeholder="Max" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Oda Sayısı</h3>
                <div className="grid grid-cols-4 gap-3">
                  {['1', '2', '3', '4+'].map((room) => (
                    <button key={room} className="px-4 py-3 border-2 border-gray-300 rounded-lg hover:border-[#D4AF37] transition-colors whitespace-nowrap">
                      {room}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Özellikler</h3>
                <div className="grid grid-cols-2 gap-3">
                  {['WiFi', 'Klima', 'Otopark', 'Havuz', 'Mutfak', 'Çamaşır Makinesi'].map((feature) => (
                    <label key={feature} className="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" className="w-5 h-5 text-[#D4AF37] rounded" />
                      <span className="text-gray-700">{feature}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex space-x-3 mt-8">
              <button onClick={() => setShowAllFilters(false)} className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors whitespace-nowrap">
                Temizle
              </button>
              <button onClick={() => setShowAllFilters(false)} className="flex-1 px-6 py-3 bg-[#D4AF37] text-white rounded-lg font-semibold hover:bg-[#B8960D] transition-colors whitespace-nowrap">
                Uygula
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
