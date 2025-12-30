import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

interface AvailabilityCalendarProps {
  onDateSelect: (checkIn: Date | null, checkOut: Date | null) => void;
  propertyId: string;
  minimumNights: number;
}

interface BookedDate {
  check_in_date: string;
  check_out_date: string;
}

export default function AvailabilityCalendar({ onDateSelect, propertyId, minimumNights }: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCheckIn, setSelectedCheckIn] = useState<Date | null>(null);
  const [selectedCheckOut, setSelectedCheckOut] = useState<Date | null>(null);
  const [bookedDates, setBookedDates] = useState<BookedDate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookedDates();
  }, [propertyId]);

  const fetchBookedDates = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('check_in_date, check_out_date')
        .eq('property_id', propertyId)
        .in('status', ['pending', 'confirmed']);

      if (error) throw error;
      setBookedDates(data || []);
    } catch (error) {
      console.error('Rezervasyon tarihleri yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const isDateBooked = (date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    
    return bookedDates.some(booking => {
      const checkIn = new Date(booking.check_in_date);
      const checkOut = new Date(booking.check_out_date);
      const currentDate = new Date(dateStr);
      
      // Çıkış günü dahil değil, sadece giriş günü ile çıkış günü arasındaki günler dolu
      return currentDate >= checkIn && currentDate < checkOut;
    });
  };

  const isCheckOutDate = (date: Date): boolean => {
    const dateStr = date.toISOString().split('T')[0];
    
    return bookedDates.some(booking => {
      const checkOut = new Date(booking.check_out_date);
      const currentDate = new Date(dateStr);
      
      return currentDate.getTime() === checkOut.getTime();
    });
  };

  const isDateInPast = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek };
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    
    // Geçmiş tarih veya dolu tarih kontrolü
    if (isDateInPast(clickedDate) || isDateBooked(clickedDate)) {
      return;
    }
    
    if (!selectedCheckIn || (selectedCheckIn && selectedCheckOut)) {
      setSelectedCheckIn(clickedDate);
      setSelectedCheckOut(null);
      onDateSelect(clickedDate, null);
    } else if (selectedCheckIn && !selectedCheckOut) {
      if (clickedDate > selectedCheckIn) {
        // Gece sayısını hesapla
        const nightCount = Math.ceil((clickedDate.getTime() - selectedCheckIn.getTime()) / (1000 * 60 * 60 * 24));
        
        // Minimum konaklama süresi kontrolü
        if (nightCount < minimumNights) {
          alert(`Bu konaklama yeri için minimum ${minimumNights} gece konaklama gereklidir.`);
          return;
        }
        
        // Seçilen aralıkta dolu tarih var mı kontrol et
        const hasBookedDateInRange = checkDateRangeAvailability(selectedCheckIn, clickedDate);
        
        if (hasBookedDateInRange) {
          alert('Seçtiğiniz tarih aralığında dolu günler var. Lütfen farklı tarihler seçin.');
          return;
        }
        
        setSelectedCheckOut(clickedDate);
        onDateSelect(selectedCheckIn, clickedDate);
      } else {
        setSelectedCheckIn(clickedDate);
        setSelectedCheckOut(null);
        onDateSelect(clickedDate, null);
      }
    }
  };

  const checkDateRangeAvailability = (startDate: Date, endDate: Date): boolean => {
    const current = new Date(startDate);
    current.setDate(current.getDate() + 1); // Giriş gününü dahil etme
    
    while (current < endDate) {
      if (isDateBooked(current)) {
        return true;
      }
      current.setDate(current.getDate() + 1);
    }
    
    return false;
  };

  const isDateInRange = (day: number) => {
    if (!selectedCheckIn || !selectedCheckOut) return false;
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return date > selectedCheckIn && date < selectedCheckOut;
  };

  const isDateSelected = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return (selectedCheckIn && date.getTime() === selectedCheckIn.getTime()) ||
           (selectedCheckOut && date.getTime() === selectedCheckOut.getTime());
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentMonth);

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  if (loading) {
    return (
      <div className="border-b border-gray-200 pb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Müsaitlik Takvimi</h2>
        <div className="bg-white border border-gray-200 rounded-lg p-6 flex items-center justify-center h-96">
          <div className="text-gray-500">Yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-gray-200 pb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Müsaitlik Takvimi</h2>
        {minimumNights > 1 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 rounded-lg">
            <i className="ri-information-line"></i>
            <span className="text-sm font-medium">Minimum {minimumNights} gece konaklama</span>
          </div>
        )}
      </div>
      
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <button 
            onClick={previousMonth}
            className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <i className="ri-arrow-left-s-line text-xl"></i>
          </button>
          <h3 className="text-lg font-semibold text-gray-900">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h3>
          <button 
            onClick={nextMonth}
            className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
          >
            <i className="ri-arrow-right-s-line text-xl"></i>
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {[...Array(startingDayOfWeek)].map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square"></div>
          ))}
          
          {[...Array(daysInMonth)].map((_, index) => {
            const day = index + 1;
            const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const isSelected = isDateSelected(day);
            const isInRange = isDateInRange(day);
            const isBooked = isDateBooked(date);
            const isCheckOut = isCheckOutDate(date);
            const isPast = isDateInPast(date);
            const isDisabled = isBooked || isPast;
            
            return (
              <button
                key={day}
                onClick={() => handleDateClick(day)}
                disabled={isDisabled}
                className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-colors relative overflow-hidden
                  ${isSelected ? 'bg-[#FF5A5F] text-white' : ''}
                  ${isInRange ? 'bg-[#FFE5E6]' : ''}
                  ${isBooked ? 'bg-gray-200 text-gray-400 line-through cursor-not-allowed' : ''}
                  ${isPast && !isBooked && !isCheckOut ? 'text-gray-300 cursor-not-allowed' : ''}
                  ${!isSelected && !isInRange && !isDisabled && !isCheckOut ? 'hover:bg-gray-100 text-gray-900 cursor-pointer' : ''}
                  ${isDisabled && !isBooked && !isCheckOut ? 'cursor-not-allowed' : ''}
                  ${isCheckOut && !isPast ? 'cursor-pointer hover:bg-gray-100' : ''}
                `}
              >
                {isCheckOut && !isPast && !isSelected && (
                  <div className="absolute inset-0 flex">
                    <div className="w-1/2 bg-gray-200"></div>
                    <div className="w-1/2 bg-white"></div>
                  </div>
                )}
                {isCheckOut && !isPast && isSelected && (
                  <div className="absolute inset-0 flex">
                    <div className="w-1/2 bg-gray-200"></div>
                    <div className="w-1/2 bg-[#FF5A5F]"></div>
                  </div>
                )}
                <span className={`relative z-10 ${isSelected ? 'text-white' : isCheckOut && !isPast ? 'text-gray-700' : ''}`}>{day}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-[#FF5A5F] rounded"></div>
              <span className="text-gray-600">Seçili</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-[#FFE5E6] rounded"></div>
              <span className="text-gray-600">Aralık</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gray-200 rounded"></div>
              <span className="text-gray-600">Dolu</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded overflow-hidden flex">
                <div className="w-1/2 bg-gray-200"></div>
                <div className="w-1/2 bg-white border border-gray-300"></div>
              </div>
              <span className="text-gray-600">Çıkış Günü</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
