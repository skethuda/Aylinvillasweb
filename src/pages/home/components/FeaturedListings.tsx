import { useState, useEffect } from 'react';
import { supabase, Property, PropertyImage } from '../../../lib/supabase';

interface FeaturedListingsProps {
  onBookingClick: () => void;
}

interface PropertyWithImage extends Property {
  primary_image?: string;
}

export default function FeaturedListings({ onBookingClick }: FeaturedListingsProps) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [properties, setProperties] = useState<PropertyWithImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      
      // Fetch featured properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .eq('is_featured', true)
        .eq('is_available', true)
        .order('created_at', { ascending: false });

      if (propertiesError) throw propertiesError;

      // Fetch primary images for each property
      const propertiesWithImages = await Promise.all(
        (propertiesData || []).map(async (property) => {
          const { data: imageData } = await supabase
            .from('property_images')
            .select('image_url')
            .eq('property_id', property.id)
            .eq('is_primary', true)
            .single();

          return {
            ...property,
            primary_image: imageData?.image_url
          };
        })
      );

      setProperties(propertiesWithImages);
    } catch (error) {
      console.error('Konaklama yerleri yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fav => fav !== id) : [...prev, id]
    );
  };

  if (loading) {
    return (
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="w-12 h-12 border-4 border-[#FF5A5F] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" data-product-shop>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-[#2C2C2C]">Öne Çıkan Konaklama Yerleri</h2>
        <button className="text-[#FF5A5F] font-semibold hover:underline whitespace-nowrap">
          Tümünü Gör <i className="ri-arrow-right-line ml-1"></i>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {properties.map((property) => (
          <div key={property.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
            <div className="relative h-64 w-full">
              <img 
                src={property.primary_image || 'https://readdy.ai/api/search-image?query=modern%20property%20exterior%20professional%20real%20estate%20photography&width=800&height=600&seq=default&orientation=landscape'} 
                alt={property.title}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                <span className="text-xs font-semibold text-[#2C2C2C]">Süper Ev Sahibi</span>
              </div>
              <button 
                onClick={() => toggleFavorite(property.id)}
                className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors cursor-pointer"
              >
                <i className={`${favorites.includes(property.id) ? 'ri-heart-fill text-red-500' : 'ri-heart-line text-gray-700'} text-xl`}></i>
              </button>
            </div>

            <div className="p-5">
              <div className="flex justify-between items-start mb-2">
                <span className="text-sm font-medium text-gray-600">{property.location}, {property.city}</span>
                <div className="flex items-center space-x-1">
                  <i className="ri-star-fill text-[#FFA500] text-sm"></i>
                  <span className="text-sm font-semibold text-gray-900">{property.rating}</span>
                  <span className="text-xs text-gray-500">({property.review_count})</span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">{property.title}</h3>

              <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                <span>{property.max_guests} misafir</span>
                <span>·</span>
                <span>{property.bedrooms} yatak odası</span>
                <span>·</span>
                <span>{property.bathrooms} banyo</span>
              </div>

              <div className="flex justify-between items-center mb-4">
                <div>
                  <span className="text-2xl font-bold text-gray-900">₺{property.price_per_night.toLocaleString('tr-TR')}</span>
                  <span className="text-sm text-gray-600 ml-1">/gece</span>
                </div>
              </div>

              <button className="w-full bg-[#FF5A5F] text-white py-3 rounded-lg font-semibold hover:bg-[#E54950] transition-colors whitespace-nowrap" onClick={() => window.REACT_APP_NAVIGATE(`/property/${property.id}`)}>
                Hızlı Rezervasyon
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
