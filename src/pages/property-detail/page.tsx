import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase, Property, PropertyImage, Amenity, Review } from '../../lib/supabase';
import ImageGallery from './components/ImageGallery';
import PropertyInfo from './components/PropertyInfo';
import AvailabilityCalendar from './components/AvailabilityCalendar';
import Amenities from './components/Amenities';
import Reviews from './components/Reviews';
import BookingCard from './components/BookingCard';
import Footer from '../home/components/Footer';

interface SeasonalPricing {
  id: string;
  season_name: string;
  start_date: string;
  end_date: string;
  price_per_night: number;
}

export default function PropertyDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedCheckIn, setSelectedCheckIn] = useState<Date | null>(null);
  const [selectedCheckOut, setSelectedCheckOut] = useState<Date | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [seasonalPricing, setSeasonalPricing] = useState<SeasonalPricing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (id) {
      fetchPropertyData();
    }
  }, [id]);

  const fetchPropertyData = async () => {
    try {
      setLoading(true);

      // Fetch property details
      const { data: propertyData, error: propertyError } = await supabase
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (propertyError) throw propertyError;
      setProperty(propertyData);

      // Fetch property images
      const { data: imagesData, error: imagesError } = await supabase
        .from('property_images')
        .select('*')
        .eq('property_id', id)
        .order('display_order', { ascending: true });

      if (imagesError) throw imagesError;
      setImages(imagesData || []);

      // Fetch amenities
      const { data: amenitiesData, error: amenitiesError } = await supabase
        .from('amenities')
        .select('*')
        .eq('property_id', id);

      if (amenitiesError) throw amenitiesError;
      setAmenities(amenitiesData || []);

      // Fetch reviews
      const { data: reviewsData, error: reviewsError } = await supabase
        .from('reviews')
        .select('*')
        .eq('property_id', id)
        .order('created_at', { ascending: false });

      if (reviewsError) throw reviewsError;
      setReviews(reviewsData || []);

      // Fetch seasonal pricing
      const { data: seasonalData, error: seasonalError } = await supabase
        .from('seasonal_pricing')
        .select('*')
        .eq('property_id', id)
        .order('start_date', { ascending: true });

      if (seasonalError) throw seasonalError;
      setSeasonalPricing(seasonalData || []);

    } catch (error) {
      console.error('Konaklama yeri bilgileri yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (checkIn: Date | null, checkOut: Date | null) => {
    setSelectedCheckIn(checkIn);
    setSelectedCheckOut(checkOut);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#FF5A5F] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Konaklama yeri bulunamadı</h2>
          <button 
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-[#FF5A5F] text-white rounded-lg font-semibold hover:bg-[#E54950] transition-colors whitespace-nowrap"
          >
            Ana Sayfaya Dön
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-3">
              <button onClick={() => navigate('/')} className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
                <img src="https://public.readdy.ai/ai/img_res/bf93f0a3-795b-41b5-a70f-73359ca2b60d.png" alt="Logo" className="h-10 w-10 object-contain" />
                <span className="text-2xl font-bold text-[#2C2C2C]">KonaklaYer</span>
              </button>
            </div>
            <div className="flex items-center space-x-3">
              <button className="px-6 py-2 border-2 border-[#2C2C2C] text-[#2C2C2C] rounded-full font-semibold hover:bg-[#2C2C2C] hover:text-white transition-colors whitespace-nowrap">
                Giriş Yap
              </button>
              <button className="px-6 py-2 bg-[#FF5A5F] text-white rounded-full font-semibold hover:bg-[#E54950] transition-colors whitespace-nowrap">
                Kayıt Ol
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Image Gallery */}
          <ImageGallery images={images} propertyName={property.name} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              <PropertyInfo property={property} />
              <Amenities amenities={amenities} />
              <AvailabilityCalendar 
                propertyId={property.id}
                onDateSelect={handleDateSelect}
              />
              <Reviews 
                reviews={reviews}
                rating={property.rating}
                reviewCount={property.review_count}
              />
            </div>

            {/* Right Column - Booking Card */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <BookingCard 
                  checkInDate={selectedCheckIn}
                  checkOutDate={selectedCheckOut}
                  property={property}
                  seasonalPricing={seasonalPricing}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
