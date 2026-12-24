import './Home.css';
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ANH_TRUOT = [
  ['bitexco', 'trang_chu_1.png'],
  ['benthanh', 'trang_chu_2.jpg'],
  ['hungking', 'trang_chu_3.png'],
  ['notredame', 'trang_chu_4.jpg'],
  ['museum', 'trang_chu_5.jpg'],
  ['independence', 'trang_chu_6.jpg'],
  ['starlight', 'trang_chu_7.png'],
  ['postoffice', 'trang_chu_8.jpg'],
  ['tandinh', 'trang_chu_9.jpg'],
  ['suoitien', 'trang_chu_10.jpg'],
  ['anhsao', 'trang_chu_11.jpg'],
];

const DIA_LI = [
  ['location', '/vi-tri', 'dia_ly_1.jfif'],
  ['nature', '/tu-nhien', 'dia_ly_2.jpg'],
  ['economy', '/kinh-te', 'dia_ly_3.jpg'],
  ['population', '/dan-cu', 'dia_ly_4.jpg'],
];

const LICH_SU = [
  ['relic', '/di-tich', 'lich_su_2.jpg'],
  ['figure', '/nhan-vat', 'lich_su_3.jpg'],
];

const VAN_HOA = [
  ['food', '/am-thuc', 'vanhoa_xahoi_1.jpg'],
  ['festival', '/le-hoi', 'vanhoa_xahoi_3.jpg'],
  ['craft', '/lang-nghe', 'vanhoa_xahoi_4.jpg'],
];

const HOC_TAP = [
  ['doc', '/tai-lieu', 'tailieu_hoctap_1.jpg', 'btn_view'],
  ['game', '/bai-tap', 'tailieu_hoctap_2.jpg', 'btn_play'],
];

// Tiêu đề trong bản dịch có <br />, ở đây viết trên một dòng
const boXuongDong = (chuoi) => chuoi.replace(/<br\s*\/?>\s*(.)/g, (_, chu) => ` ${chu.toLowerCase()}`);

const MuiTen = () => <i className="fas fa-arrow-right" aria-hidden="true"></i>;

export default function Home() {
  const { t, i18n } = useTranslation();
  const sliderTrackRef = useRef(null);
  const counterRef = useRef(null);
  const videoWrapperRef = useRef(null); // Ref for the video section

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    // === SLIDER LOGIC (INFINITE LOOP - FIXED) ===
    const track = sliderTrackRef.current;
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');

    if (!track || !nextBtn || !prevBtn) return;

    // Lấy tất cả slides gốc
    let slides = Array.from(track.getElementsByClassName('slide-item')).filter(
      slide => !slide.id || (!slide.id.includes('clone'))
    );

    if (slides.length === 0) return;

    const TOTAL_ORIGINAL = slides.length; // 11 slides

    // Tạo clone
    const firstSlide = slides[0].cloneNode(true);
    firstSlide.id = 'first-clone';
    const lastSlide = slides[slides.length - 1].cloneNode(true);
    lastSlide.id = 'last-clone';

    // Xóa clone cũ nếu có
    track.querySelectorAll('[id*="clone"]').forEach(el => el.remove());

    // Thêm clone mới
    track.prepend(lastSlide);   // [clone-slide10, slide0, slide1, ..., slide10]
    track.append(firstSlide);   // [clone-slide10, slide0, slide1, ..., slide10, clone-slide0]

    // State
    let counter = 1; // Bắt đầu ở slide 0 thực
    let isAnimating = false;
    let autoSlideInterval = null;

    // Set position ban đầu
    track.style.transition = 'none';
    track.style.transform = `translateX(${-counter * 100}%)`;

    const goToSlide = (slideIndex, animate = true) => {
      if (isAnimating) return;
      isAnimating = true;

      counter = slideIndex;
      track.style.transition = animate ? 'transform 1s ease-in-out' : 'none';
      track.style.transform = `translateX(${-counter * 100}%)`;
    };

    const next = () => goToSlide(counter + 1, true);
    const prev = () => goToSlide(counter - 1, true);

    const handleTransitionEnd = () => {
      isAnimating = false;

      // Jump từ clone về gốc
      if (counter >= TOTAL_ORIGINAL + 1) {
        // Tới clone-slide0 ở cuối
        track.style.transition = 'none';
        counter = 1;
        track.style.transform = `translateX(${-counter * 100}%)`;
      } else if (counter <= 0) {
        // Tới clone-slide10 ở đầu
        track.style.transition = 'none';
        counter = TOTAL_ORIGINAL;
        track.style.transform = `translateX(${-counter * 100}%)`;
      }
    };

    track.addEventListener('transitionend', handleTransitionEnd);

    // Auto-slide
    const itChuyenDong = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const startAutoSlide = () => {
      clearInterval(autoSlideInterval);
      if (itChuyenDong) return;
      autoSlideInterval = setInterval(next, 5000);
    };

    startAutoSlide();

    const handleNextClick = () => {
      next();
      startAutoSlide();
    };

    const handlePrevClick = () => {
      prev();
      startAutoSlide();
    };

    nextBtn.addEventListener('click', handleNextClick);
    prevBtn.addEventListener('click', handlePrevClick);

    const handleVisibilityChange = () => {
      if (document.hidden) clearInterval(autoSlideInterval);
      else startAutoSlide();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(autoSlideInterval);
      track.removeEventListener('transitionend', handleTransitionEnd);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      nextBtn.removeEventListener('click', handleNextClick);
      prevBtn.removeEventListener('click', handlePrevClick);
    };
  }, [i18n.resolvedLanguage]);

  useEffect(() => {
    // === COUNTER ANIMATION ===
    const runCounter = (el) => {
      const target = +el.getAttribute('data-target');
      const start = +el.getAttribute('data-start') || 0;
      const speed = 20;
      let count = start;

      const updateCount = () => {
        const distance = target - count;
        const inc = distance / speed;

        if (distance > 1) {
          count += inc;
          el.innerText = Math.ceil(count);
          setTimeout(updateCount, 20);
        } else {
          el.innerText = target;
        }
      };
      updateCount();
    };

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
        } else {
          const startVal = entry.target.getAttribute('data-start') || 0;
          entry.target.innerText = startVal;
        }
      });
    }, { threshold: 0.5 });

    if (counterRef.current) {
      counterObserver.observe(counterRef.current);
    }

    return () => {
      if (counterRef.current) {
        counterObserver.unobserve(counterRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // === REVEAL ANIMATIONS (Delayed to ensure initial hidden state) ===
    // Delay to let elements render in hidden state
    const setupTimer = setTimeout(() => {
      const sectionWrappers = document.querySelectorAll('.section-wrapper');

      if (sectionWrappers.length === 0) {
        console.warn('No section wrappers found!');
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('active');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.15,
          rootMargin: '0px 0px -60px 0px'
        }
      );

      sectionWrappers.forEach((el) => {
        observer.observe(el);
      });

      return () => observer.disconnect();
    }, 300); // Wait 300ms for initial render

    return () => clearTimeout(setupTimer);
  }, []);

  // === AUDIO LOGIC ===
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // Khôi phục trạng thái "tạm dừng" từ session nếu có
  const isSessionPaused = () => sessionStorage.getItem('khampha_home_music_session_paused') === 'true';

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Luôn bắt đầu lại từ đầu khi vào trang chủ (chạy chung với video background)
    audio.currentTime = 0;
    
    // KHÔNG reset trạng thái ở đây để giữ "trí nhớ" khi chuyển trang
    const currentlyPaused = isSessionPaused();

    const checkPlayState = () => setIsPlaying(!audio.paused);
    audio.addEventListener('play', checkPlayState);
    audio.addEventListener('pause', checkPlayState);

    // Cố gắng phát ngay từ đầu cùng với video (nếu không bị pause từ trước)
    if (!isSessionPaused()) {
      audio.play().catch(() => console.log('Chờ tương tác để phát nhạc...'));
    }

    // Chờ người dùng chạm/nhấp vào trang để vượt rào chặn autoplay của trình duyệt
    const forcePlayOnInteraction = () => {
      // Chỉ tự động phát nếu người dùng chưa bấm nút Tắt trong phiên này
      if (audio.paused && !isSessionPaused()) {
        audio.play().catch(() => {});
      }
      document.removeEventListener('click', forcePlayOnInteraction);
      document.removeEventListener('touchstart', forcePlayOnInteraction);
    };
    document.addEventListener('click', forcePlayOnInteraction);
    document.addEventListener('touchstart', forcePlayOnInteraction);

    // Xử lý khi chuyển tab trình duyệt
    const handleVisibilityChange = () => {
      if (document.hidden) {
        audio.pause();
      } else {
        // Chỉ phát lại nếu người dùng không chủ động tắt trước đó
        if (!isSessionPaused()) {
          audio.play().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      audio.removeEventListener('play', checkPlayState);
      audio.removeEventListener('pause', checkPlayState);
      document.removeEventListener('click', forcePlayOnInteraction);
      document.removeEventListener('touchstart', forcePlayOnInteraction);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      audio.pause();
    };
  }, []);

  const togglePlay = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      sessionStorage.setItem('khampha_home_music_session_paused', 'true');
    } else {
      sessionStorage.setItem('khampha_home_music_session_paused', 'false');
      audio.play().catch(() => {});
    }
  };

  return (
    <>
      {/* Audio Element */}
      <audio 
        ref={audioRef} 
        src="/audio/The_City_Wakes_In_Red.mp3" 
        loop={true} 
        preload="auto"
      />
      
      <div className="video-wrapper" ref={videoWrapperRef} style={{ position: "relative" }}>
        {/* Floating button at bottom left of the video */}
        <button 
          className="audio-toggle-btn-bottomleft" 
          onClick={togglePlay} 
          title={isPlaying ? t("home.music_pause") : t("home.music_play")}
        >
          {isPlaying ? <i className="fas fa-volume-up"></i> : <i className="fas fa-volume-mute"></i>}
        </button>

        <div className="video-container">
          <div style={{ width: "100%", aspectRatio: "16/9" }}>
            <iframe
              src="https://www.youtube.com/embed/a-HnU3k7ZfM?autoplay=1&mute=1&controls=0&loop=1&playlist=a-HnU3k7ZfM"
              style={{ width: "100%", height: "100%", border: "none" }}
              allow="autoplay"
              allowFullScreen
              title="Video nền YouTube"
            ></iframe>
          </div>
          <div className="overlay"></div>
        </div>
      </div>

      <main className="tcm">
        {/* ── XIN CHÀO: ảnh chạy sát mép trái, chữ bên phải ── */}
        <section className="tcm-chao">
          <div className="tcm-truot">
            <div className="tcm-truot-ray" ref={sliderTrackRef}>
              {ANH_TRUOT.map(([khoa, anh]) => (
                <figure className="slide-item" key={khoa}>
                  <img src={`/images/${anh}`} alt="" />
                  <figcaption>
                    <strong>{t(`home.slider.${khoa}_title`)}</strong>
                    <span>{t(`home.slider.${khoa}_desc`)}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className="tcm-truot-nut">
              <button type="button" id="prevBtn" aria-label={t("home.slider.prev")}><i className="fas fa-arrow-left" aria-hidden="true"></i></button>
              <button type="button" id="nextBtn" aria-label={t("home.slider.next")}><MuiTen /></button>
            </div>
          </div>

          <div className="tcm-chao-chu section-wrapper">
            <h2 className="fade-up">{t("home.about.title_1")} <span>{t("home.about.title_2")}</span></h2>
            <p className="fade-up delay-100" dangerouslySetInnerHTML={{ __html: t("home.about.desc_1") }}></p>
            <p className="fade-up delay-100">{t("home.about.desc_2")}</p>
            <p className="tcm-nam fade-up delay-200">
              <strong><span data-start="0" data-target="300" ref={counterRef}>0</span>+</strong>
              <span dangerouslySetInnerHTML={{ __html: t("home.about.exp_badge") }}></span>
            </p>
          </div>
        </section>

        {/* ── ĐỊA LÍ: bốn tấm ảnh cao, rê chuột vào tấm nào thì tấm đó mở rộng ── */}
        <section className="tcm-dia-li">
          <div className="tcm-khung tcm-dau section-wrapper">
            <h2 className="fade-up">{t("home.geo.title_1")} <span>{t("home.geo.title_2")}</span></h2>
            <div className="fade-up delay-100">
              <p>{t("home.geo.desc_1")}</p>
              <Link to="/dia-ly" className="tcm-nut">{t("home.geo.btn_explore")} <MuiTen /></Link>
            </div>
          </div>
          <div className="tcm-tam">
            {DIA_LI.map(([khoa, den, anh]) => (
              <Link key={khoa} to={den}>
                <img src={`/images/${anh}`} alt="" loading="lazy" />
                <span>{t(`home.geo.tag_${khoa}`)} <MuiTen /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── LỊCH SỬ ── */}
        <section className="tcm-lich-su">
          <div className="tcm-khung tcm-dau section-wrapper">
            <h2 className="fade-up">{t("home.history.title")}</h2>
            <div className="fade-up delay-100">
              <p>{t("home.history.desc")}</p>
              <Link to="/lich-su" className="tcm-nut">{t("home.history.btn_more")} <MuiTen /></Link>
            </div>
          </div>
          <div className="tcm-doi">
            {LICH_SU.map(([khoa, den, anh]) => (
              <Link key={khoa} to={den}>
                <img src={`/images/${anh}`} alt="" loading="lazy" />
                <div>
                  <h3>{boXuongDong(t(`home.history.${khoa}_title`))}</h3>
                  <p>{t(`home.history.${khoa}_desc`)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── VĂN HÓA: ba ảnh lệch nhau ── */}
        <section className="tcm-van-hoa">
          <div className="tcm-khung tcm-van-hoa-luoi">
            <div className="tcm-van-hoa-chu section-wrapper">
              <h2 className="fade-up">{t("home.culture.title")}</h2>
              <p className="fade-up delay-100">{t("home.culture.desc_1")}</p>
              <Link to="/van-hoa" className="tcm-nut fade-up delay-200">{t("home.culture.btn_explore")} <MuiTen /></Link>
            </div>
            {VAN_HOA.map(([khoa, den, anh]) => (
              <Link key={khoa} to={den} className={`tcm-anh tcm-anh-${khoa}`}>
                <div><img src={`/images/${anh}`} alt="" loading="lazy" /></div>
                <span>{t(`home.culture.tag_${khoa}`)} <MuiTen /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── TÀI LIỆU & ÔN TẬP: hai dải màu ── */}
        <section className="tcm-hoc" aria-label={t("home.learning.title")}>
          {HOC_TAP.map(([khoa, den, anh, nut]) => (
            <Link key={khoa} to={den} className={`tcm-dai tcm-dai-${khoa}`}>
              <div>
                <h2>{t(`home.learning.${khoa}_title`)}</h2>
                <p>{t(`home.learning.${khoa}_desc`)}</p>
                <span>{t(`home.learning.${nut}`)} <MuiTen /></span>
              </div>
              <img src={`/images/${anh}`} alt="" loading="lazy" />
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
