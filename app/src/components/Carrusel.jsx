import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation } from 'swiper/modules';

export default function Carrusel() {
  return (
    <Swiper
      navigation={true}
      modules={[Navigation]}
      style={{
        width: '100%',
        maxWidth: 800,
        height: 400,
        margin: 'auto',
        overflow: 'hidden',  // <--- Esto evita que se salga el contenido
      }}
    >
      {[1, 2, 3, 4, 5].map((num) => (
        <SwiperSlide
          key={num}
          style={{
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <img
            src={`/images/slide${num}.jpg`}
            alt={`Slide ${num}`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
