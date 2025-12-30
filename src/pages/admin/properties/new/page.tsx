import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../../../lib/supabase';
import AdminLayout from '../../components/AdminLayout';
import SeasonalPricingManager from '../components/SeasonalPricingManager';

export default function NewProperty() {
  const { id } = useParams();
  const isEditMode = !!id;
  
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    city: '',
    price_per_night: '',
    cleaning_fee: '',
    bedrooms: '',
    bathrooms: '',
    max_guests: '',
    property_type: 'Villa',
    minimum_nights: '1',
    is_featured: false,
    is_available: true,
  });

  const [images, setImages] = useState<Array<{ url: string; file?: File }>>([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
  const [amenities, setAmenities] = useState<Array<{ name: string; icon: string; category: string }>>([
    { name: '', icon: 'ri-wifi-line', category: 'Temel' }
  ]);

  useEffect(() => {
    if (id) {
      loadProperty();
    }
  }, [id]);

  const loadProperty = async () => {
    try {
      setInitialLoading(true);
      
      // Konaklama bilgilerini yükle
      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (propertyError) throw propertyError;

      if (propertyData) {
        setFormData({
          title: propertyData.title,
          description: propertyData.description,
          location: propertyData.location,
          city: propertyData.city || '',
          price_per_night: propertyData.price_per_night.toString(),
          cleaning_fee: propertyData.cleaning_fee?.toString() || '0',
          bedrooms: propertyData.bedrooms.toString(),
          bathrooms: propertyData.bathrooms.toString(),
          max_guests: propertyData.max_guests.toString(),
          property_type: propertyData.property_type,
          minimum_nights: propertyData.minimum_nights.toString(),
          is_featured: propertyData.is_featured,
          is_available: propertyData.is_available,
        });
      }

      // Resimleri yükle
      const { data: imagesData, error: imagesError } = await supabase
        .from('property_images')
        .select('*')
        .eq('property_id', id)
        .order('display_order', { ascending: true });

      if (imagesError) throw imagesError;

      if (imagesData && imagesData.length > 0) {
        const loadedImages = imagesData.map(img => ({ url: img.image_url }));
        setImages(loadedImages);
        
        const primaryIndex = imagesData.findIndex(img => img.is_primary);
        if (primaryIndex !== -1) {
          setPrimaryImageIndex(primaryIndex);
        }
      }

      // Olanakları yükle
      const { data: amenitiesData, error: amenitiesError } = await supabase
        .from('amenities')
        .select('*')
        .eq('property_id', id);

      if (amenitiesError) throw amenitiesError;

      if (amenitiesData && amenitiesData.length > 0) {
        setAmenities(amenitiesData.map(a => ({
          name: a.name,
          icon: a.icon,
          category: a.category
        })));
      }

    } catch (error) {
      console.error('Konaklama yüklenirken hata:', error);
      alert('Konaklama yüklenirken bir hata oluştu');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages(prev => [...prev, { 
              url: event.target!.result as string,
              file: file 
            }]);
          }
        };
        reader.readAsDataURL(file);
      }
    });

    e.target.value = '';
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    if (primaryImageIndex === index) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > index) {
      setPrimaryImageIndex(primaryImageIndex - 1);
    }
  };

  const setPrimaryImage = (index: number) => {
    setPrimaryImageIndex(index);
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newImages = [...images];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= images.length) return;
    
    [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
    setImages(newImages);
    
    if (primaryImageIndex === index) {
      setPrimaryImageIndex(newIndex);
    } else if (primaryImageIndex === newIndex) {
      setPrimaryImageIndex(index);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const propertyData = {
        title: formData.title,
        description: formData.description,
        location: formData.location,
        city: formData.city,
        price_per_night: parseInt(formData.price_per_night),
        cleaning_fee: parseInt(formData.cleaning_fee) || 0,
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        max_guests: parseInt(formData.max_guests),
        property_type: formData.property_type,
        minimum_nights: parseInt(formData.minimum_nights),
        is_featured: formData.is_featured,
        is_available: formData.is_available,
      };

      if (isEditMode) {
        const { error: propertyError } = await supabase
          .from('properties')
          .update(propertyData)
          .eq('id', id);

        if (propertyError) throw propertyError;

        await supabase.from('property_images').delete().eq('property_id', id);
        await supabase.from('amenities').delete().eq('property_id', id);

        const imagePromises = images
          .filter(img => img.url.trim())
          .map((img, index) =>
            supabase.from('property_images').insert([{
              property_id: id,
              image_url: img.url,
              is_primary: index === primaryImageIndex,
              display_order: index,
            }])
          );

        const amenityPromises = amenities
          .filter(a => a.name.trim())
          .map(amenity =>
            supabase.from('amenities').insert([{
              property_id: id,
              ...amenity,
            }])
          );

        await Promise.all([...imagePromises, ...amenityPromises]);

        alert('Konaklama yeri başarıyla güncellendi!');
      } else {
        const { data: property, error: propertyError } = await supabase
          .from('properties')
          .insert([{
            ...propertyData,
            rating: 0,
            review_count: 0,
          }])
          .select()
          .single();

        if (propertyError) throw propertyError;

        const imagePromises = images
          .filter(img => img.url.trim())
          .map((img, index) =>
            supabase.from('property_images').insert([{
              property_id: property.id,
              image_url: img.url,
              is_primary: index === primaryImageIndex,
              display_order: index,
            }])
          );

        const amenityPromises = amenities
          .filter(a => a.name.trim())
          .map(amenity =>
            supabase.from('amenities').insert([{
              property_id: property.id,
              ...amenity,
            }])
          );

        await Promise.all([...imagePromises, ...amenityPromises]);

        alert('Konaklama yeri başarıyla eklendi!');
      }
      
      window.REACT_APP_NAVIGATE('/admin/properties');
    } catch (error) {
      console.error('İşlem hatası:', error);
      alert('Bir hata oluştu!');
    } finally {
      setLoading(false);
    }
  };

  const addAmenity = () => setAmenities([...amenities, { name: '', icon: 'ri-checkbox-circle-line', category: 'Temel' }]);
  const removeAmenity = (index: number) => setAmenities(amenities.filter((_, i) => i !== index));
  const updateAmenity = (index: number, field: string, value: string) => {
    const newAmenities = [...amenities];
    newAmenities[index] = { ...newAmenities[index], [field]: value };
    setAmenities(newAmenities);
  };

  if (initialLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <i className="ri-loader-4-line text-4xl text-teal-500 animate-spin"></i>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <button
          onClick={() => window.REACT_APP_NAVIGATE('/admin/properties')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <i className="ri-arrow-left-line"></i>
          Geri Dön
        </button>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditMode ? 'Konaklama Yerini Düzenle' : 'Yeni Konaklama Yeri Ekle'}
        </h1>
        <p className="text-gray-600">
          {isEditMode ? 'Konaklama yeri bilgilerini güncelleyin' : 'Sisteme yeni bir konaklama yeri ekleyin'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Temel Bilgiler */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Temel Bilgiler</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Başlık *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Açıklama *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Şehir *</label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Konum *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tür *</label>
              <select
                value={formData.property_type}
                onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
              >
                <option>Villa</option>
                <option>Daire</option>
                <option>Butik Otel</option>
                <option>Bungalov</option>
                <option>Çiftlik Evi</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Gecelik Fiyat (₺)
                </label>
                <input
                  type="number"
                  name="price_per_night"
                  value={formData.price_per_night}
                  onChange={(e) => setFormData({ ...formData, price_per_night: e.target.value })}
                  required
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="3000"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Temizlik Ücreti (₺)
                </label>
                <input
                  type="number"
                  name="cleaning_fee"
                  value={formData.cleaning_fee}
                  onChange={(e) => setFormData({ ...formData, cleaning_fee: e.target.value })}
                  required
                  min="0"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  placeholder="300"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Yatak Odası *</label>
              <input
                type="number"
                value={formData.bedrooms}
                onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Banyo *</label>
              <input
                type="number"
                value={formData.bathrooms}
                onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Maksimum Misafir *</label>
              <input
                type="number"
                value={formData.max_guests}
                onChange={(e) => setFormData({ ...formData, max_guests: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Konaklama (Gece) *</label>
              <input
                type="number"
                min="1"
                value={formData.minimum_nights}
                onChange={(e) => setFormData({ ...formData, minimum_nights: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                required
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_featured}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  className="w-5 h-5 text-teal-500 rounded focus:ring-teal-500"
                />
                <span className="text-sm font-medium text-gray-700">Öne Çıkan</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_available}
                  onChange={(e) => setFormData({ ...formData, is_available: e.target.checked })}
                  className="w-5 h-5 text-teal-500 rounded focus:ring-teal-500"
                />
                <span className="text-sm font-medium text-gray-700">Müsait</span>
              </label>
            </div>
          </div>
        </div>

        {/* Resimler */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Resimler</h2>
              <p className="text-sm text-gray-500 mt-1">{images.length} resim yüklendi</p>
            </div>
            <label className="flex items-center gap-2 px-4 py-2 text-sm bg-teal-500 hover:bg-teal-600 text-white rounded-lg transition-all whitespace-nowrap cursor-pointer">
              <i className="ri-upload-2-line"></i>
              Resim Yükle
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((img, index) => (
                <div key={index} className="relative group bg-gray-50 rounded-lg overflow-hidden border-2 border-gray-200">
                  <div className="aspect-video w-full h-full">
                    <img 
                      src={img.url} 
                      alt={`Resim ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Ana Resim Badge */}
                  {primaryImageIndex === index && (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-teal-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
                      <i className="ri-star-fill"></i>
                      Ana Resim
                    </div>
                  )}

                  {/* Kontrol Butonları */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                    {/* Ana Resim Yap */}
                    {primaryImageIndex !== index && (
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(index)}
                        className="w-10 h-10 flex items-center justify-center bg-teal-500 hover:bg-teal-600 text-white rounded-lg transition-all"
                        title="Ana Resim Yap"
                      >
                        <i className="ri-star-line text-lg"></i>
                      </button>
                    )}

                    {/* Yukarı Taşı */}
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => moveImage(index, 'up')}
                        className="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all"
                        title="Yukarı Taşı"
                      >
                        <i className="ri-arrow-up-line text-lg"></i>
                      </button>
                    )}

                    {/* Aşağı Taşı */}
                    {index < images.length - 1 && (
                      <button
                        type="button"
                        onClick={() => moveImage(index, 'down')}
                        className="w-10 h-10 flex items-center justify-center bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all"
                        title="Aşağı Taşı"
                      >
                        <i className="ri-arrow-down-line text-lg"></i>
                      </button>
                    )}

                    {/* Sil */}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="w-10 h-10 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all"
                      title="Sil"
                    >
                      <i className="ri-delete-bin-line text-lg"></i>
                    </button>
                  </div>

                  {/* Sıra Numarası */}
                  <div className="absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center bg-black/70 text-white text-sm font-medium rounded-full">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>
          )}

          {images.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
              <i className="ri-image-add-line text-5xl text-gray-300 mb-4"></i>
              <p className="text-gray-500 mb-2">Henüz resim yüklenmedi</p>
              <p className="text-sm text-gray-400">Bilgisayarınızdan resim yüklemek için yukarıdaki butona tıklayın</p>
            </div>
          )}
        </div>

        {/* Olanaklar */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Olanaklar</h2>
            <button
              type="button"
              onClick={addAmenity}
              className="flex items-center gap-2 px-4 py-2 text-sm text-teal-600 hover:bg-teal-50 rounded-lg transition-all whitespace-nowrap"
            >
              <i className="ri-add-line"></i>
              Olanak Ekle
            </button>
          </div>
          <div className="space-y-3">
            {amenities.map((amenity, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="text"
                  value={amenity.name}
                  onChange={(e) => updateAmenity(index, 'name', e.target.value)}
                  placeholder="Olanak adı (örn: WiFi)"
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
                <input
                  type="text"
                  value={amenity.icon}
                  onChange={(e) => updateAmenity(index, 'icon', e.target.value)}
                  placeholder="Icon (örn: ri-wifi-line)"
                  className="w-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                />
                {amenities.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeAmenity(index)}
                    className="w-10 h-10 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sezonluk Fiyatlandırma - Sadece düzenleme modunda göster */}
        {isEditMode && id && (
          <SeasonalPricingManager propertyId={id} />
        )}

        {/* Submit Buttons */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
          >
            {loading ? (
              <>
                <i className="ri-loader-4-line animate-spin"></i>
                {isEditMode ? 'Güncelleniyor...' : 'Kaydediliyor...'}
              </>
            ) : (
              <>
                <i className="ri-save-line"></i>
                {isEditMode ? 'Güncelle' : 'Kaydet'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => window.REACT_APP_NAVIGATE('/admin/properties')}
            className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-all whitespace-nowrap"
          >
            İptal
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}
