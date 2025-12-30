import { Property } from '../../../lib/supabase';

interface PropertyInfoProps {
  property: Property;
}

export default function PropertyInfo({ property }: PropertyInfoProps) {
  return (
    <div className="border-b border-gray-200 pb-8">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <i className="ri-star-fill text-[#FFA500]"></i>
              <span className="font-semibold">{property.rating}</span>
              <span className="text-gray-600">({property.review_count} değerlendirme)</span>
            </div>
            <span className="text-gray-600">·</span>
            <span className="text-gray-600 underline cursor-pointer hover:text-gray-900">{property.location}, {property.city}</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors cursor-pointer">
            <i className="ri-share-line text-xl"></i>
          </button>
          <button className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors cursor-pointer">
            <i className="ri-heart-line text-xl"></i>
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-6 text-gray-700 mb-6">
        <div className="flex items-center space-x-2">
          <i className="ri-user-line text-xl"></i>
          <span>{property.max_guests} misafir</span>
        </div>
        <div className="flex items-center space-x-2">
          <i className="ri-hotel-bed-line text-xl"></i>
          <span>{property.bedrooms} yatak odası</span>
        </div>
        <div className="flex items-center space-x-2">
          <i className="ri-drop-line text-xl"></i>
          <span>{property.bathrooms} banyo</span>
        </div>
        <div className="flex items-center space-x-2">
          <i className="ri-home-line text-xl"></i>
          <span>{property.property_type}</span>
        </div>
      </div>

      <div className="flex items-center space-x-4 mb-6">
        <img 
          src="https://readdy.ai/api/search-image?query=professional%20host%20portrait%20smiling%20friendly%20face%20neutral%20background&width=100&height=100&seq=host1&orientation=squarish" 
          alt="Ev Sahibi"
          className="w-12 h-12 rounded-full object-cover object-top"
        />
        <div>
          <p className="font-semibold text-gray-900">Ev sahibi: Ahmet Yılmaz</p>
          <p className="text-sm text-gray-600">Süper Ev Sahibi · 5 yıldır ev sahibi</p>
        </div>
      </div>

      <p className="text-gray-700 leading-relaxed">
        {property.description}
      </p>
    </div>
  );
}
