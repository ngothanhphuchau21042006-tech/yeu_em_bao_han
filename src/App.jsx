import React, { useState, useEffect, useRef } from 'react';
import ThreeScene from './components/ThreeScene';
import { Heart, Camera, Send, Music, Volume2, VolumeX, Sparkles, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import confetti from 'canvas-confetti';

function App() {
  const [images, setImages] = useState(() => JSON.parse(localStorage.getItem('love_images') || '[]'));
  const [message, setMessage] = useState(() => localStorage.getItem('love_message') || '');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [displayText, setDisplayText] = useState('');
  const [showGallery, setShowGallery] = useState(false);
  
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const handleHeartClick = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.3 },
      colors: ['#ff4d6d', '#ff758f', '#ffccd5']
    });
  };
  
  const fullLetter = message || "Gửi người anh yêu thương nhất,\n\nCảm ơn em đã luôn ở bên cạnh anh, chia sẻ mọi buồn vui và tạo nên những kỷ niệm tuyệt vời nhất. Mỗi ngày trôi qua, anh lại thấy mình yêu thương em nhiều hơn. Món quà nhỏ này là tất cả tấm lòng anh dành cho em. \n\nMãi yêu em!";
  
  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      setDisplayText(fullLetter.slice(0, index));
      index++;
      if (index > fullLetter.length) clearInterval(timer);
    }, 100);
    return () => clearInterval(timer);
  }, [fullLetter]);

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setImages(prev => {
          const updated = [...prev, base64String].slice(-12);
          localStorage.setItem('love_images', JSON.stringify(updated));
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff4d6d', '#ff758f', '#ffccd5']
    });
  };

  return (
    <div className="app-container">
      <motion.div className="progress-bar" style={{ scaleX }} />
      <header>
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Heart className="heart-icon" size={48} color="#ff4d6d" fill="#ff4d6d" style={{ marginBottom: '10px' }} />
          <h1 className="hero-title">Your Love Box</h1>
          <p className="subtitle">Lưu giữ những khoảnh khắc ngọt ngào nhất</p>
        </motion.div>
      </header>

      <main>
        {/* 3D Visualizer Section */}
        <section className="interaction-section">
          <ThreeScene images={images} onHeartClick={handleHeartClick} />
          <div className="overlay-controls">
            <label className="romantic-btn">
              <Camera size={20} />
              Tải Ảnh Lên
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
            </label>
            <button className="romantic-btn" onClick={() => setShowGallery(!showGallery)}>
              <ImageIcon size={20} />
              {showGallery ? 'Ẩn Gallery' : 'Xem Kỷ Niệm'}
            </button>
          </div>
        </section>

        {/* Gallery Section */}
        <AnimatePresence>
          {showGallery && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="gallery-section"
            >
              {(images.length > 0 ? images : Array(6).fill('https://picsum.photos/400/400')).map((img, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.05, rotate: 0 }}
                  className="polaroid"
                  style={{ '--rotation': `${(i % 3 - 1) * 5}deg` }}
                >
                  <img src={img} alt={`Memory ${i}`} />
                </motion.div>
              ))}
            </motion.section>
          )}
        </AnimatePresence>

        {/* Love Letter Section */}
        <motion.section 
          className="letter-section glass"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ color: '#ff4d6d' }}>Lời Chúc Từ Trái Tim</h2>
            <ImageIcon size={20} style={{ opacity: 0.5 }} />
          </div>
          
          <textarea 
            className="romantic-input"
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              localStorage.setItem('love_message', e.target.value);
            }}
            placeholder="Nhấn vào đây để viết lời chúc của riêng bạn..."
            rows={6}
          />

          <div className="letter-content" style={{ whiteSpace: 'pre-wrap', marginTop: '20px', pointerEvents: 'none' }}>
            {displayText}
            <span className="cursor"></span>
          </div>
        </motion.section>

        {/* Floating Action Buttons */}
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <button 
            className="romantic-btn" 
            style={{ padding: '15px' }}
            onClick={() => setIsAudioPlaying(!isAudioPlaying)}
          >
            {isAudioPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
          <button 
            className="romantic-btn" 
            style={{ padding: '15px' }}
            onClick={() => confetti({ particleCount: 100, spread: 100, origin: { x: 1, y: 1 } })}
          >
            <Sparkles size={24} />
          </button>
        </div>
      </main>

      <footer style={{ textAlign: 'center', padding: '40px 0', opacity: 0.6, fontSize: '0.9rem' }}>
        <p>© 2026 Made with Love for You</p>
      </footer>
    </div>
  );
}

export default App;
