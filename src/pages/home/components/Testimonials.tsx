import { useState } from 'react';

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      id: 1,
      rating: 5.0,
      text: 'Harika bir deneyimdi! Ev tam olarak fotoğraflardaki gibiydi. Ev sahibi çok yardımcı oldu ve her şey mükemmeldi. Kesinlikle tekrar rezervasyon yapacağım.',
      name: 'Ayşe Yılmaz',
      location: 'İstanbul, Türkiye',
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20portrait%20photo%20of%20smiling%20Turkish%20woman%20in%20her%2030s%2C%20friendly%20expression%2C%20natural%20lighting%2C%20clean%20simple%20background%2C%20high%20quality%20headshot&width=200&height=200&seq=avatar-001&orientation=squarish'
    },
    {
      id: 2,
      rating: 5.0,
      text: 'Ailecek harika bir tatil geçirdik. Villa çok temiz ve konforlu. Denize yakınlığı ve manzarası muhteşemdi. Herkese tavsiye ederim!',
      name: 'Mehmet Demir',
      location: 'Ankara, Türkiye',
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20portrait%20photo%20of%20smiling%20Turkish%20man%20in%20his%2040s%2C%20friendly%20expression%2C%20natural%20lighting%2C%20clean%20simple%20background%2C%20high%20quality%20headshot&width=200&height=200&seq=avatar-002&orientation=squarish'
    },
    {
      id: 3,
      rating: 5.0,
      text: 'Rezervasyon süreci çok kolaydı. Müşteri hizmetleri ekibi sorularımı hemen yanıtladı. Konaklama yerinin konumu ve olanakları harikaydı.',
      name: 'Zeynep Kaya',
      location: 'İzmir, Türkiye',
      avatar: 'https://readdy.ai/api/search-image?query=Professional%20portrait%20photo%20of%20smiling%20Turkish%20woman%20in%20her%2020s%2C%20friendly%20expression%2C%20natural%20lighting%2C%20clean%20simple%20background%2C%20high%20quality%20headshot&width=200&height=200&seq=avatar-003&orientation=squarish'
    }
  ];

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F7F7F5]">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-[#2C2C2C]">Misafirlerimiz Ne Diyor?</h2>
          <div className="flex space-x-3">
            <button 
              onClick={prevSlide}
              className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <i className="ri-arrow-left-s-line text-xl"></i>
            </button>
            <button 
              onClick={nextSlide}
              className="w-12 h-12 flex items-center justify-center border-2 border-gray-300 rounded-lg hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <i className="ri-arrow-right-s-line text-xl"></i>
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <div 
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="w-full flex-shrink-0 px-2">
                <div className="bg-white rounded-2xl shadow-lg p-8 max-w-3xl mx-auto">
                  <div className="flex items-center justify-start mb-6">
                    <div className="bg-black px-4 py-2 rounded-full flex items-center space-x-2">
                      <i className="ri-star-fill text-[#FFA500] text-lg"></i>
                      <span className="text-white font-bold">{testimonial.rating}</span>
                    </div>
                  </div>

                  <p className="text-gray-700 text-lg leading-relaxed mb-8 italic">
                    "{testimonial.text}"
                  </p>

                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 flex items-center justify-center">
                      <img 
                        src={testimonial.avatar} 
                        alt={testimonial.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.location}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center space-x-2 mt-8">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                index === currentIndex ? 'bg-[#D4AF37] w-8' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
