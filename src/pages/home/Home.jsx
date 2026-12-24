import './Home.css';
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ANH_TRUOT = [
  { khoa: 'bitexco', anh: 'trang_chu_1.png' },
  { khoa: 'benthanh', anh: 'trang_chu_2.jpg' },
  { khoa: 'hungking', anh: 'trang_chu_3.png' },
  { khoa: 'notredame', anh: 'trang_chu_4.jpg' },
  { khoa: 'museum', anh: 'trang_chu_5.jpg' },
  { khoa: 'independence', anh: 'trang_chu_6.jpg' },
  { khoa: 'starlight', anh: 'trang_chu_7.png' },
  { khoa: 'postoffice', anh: 'trang_chu_8.jpg' },
  { khoa: 'tandinh', anh: 'trang_chu_9.jpg' },
  { khoa: 'suoitien', anh: 'trang_chu_10.jpg' },
  { khoa: 'anhsao', anh: 'trang_chu_11.jpg' },
];

const ANH_DIA_LI = [
  { khoa: 'location', den: '/vi-tri', anh: 'dia_ly_1.jfif' },
  { khoa: 'nature', den: '/tu-nhien', anh: 'dia_ly_2.jpg' },
  { khoa: 'economy', den: '/kinh-te', anh: 'dia_ly_3.jpg' },
  { khoa: 'population', den: '/dan-cu', anh: 'dia_ly_4.jpg' },
];

const ANH_VAN_HOA = [
  { khoa: 'food', den: '/am-thuc', anh: 'vanhoa_xahoi_1.jpg' },
  { khoa: 'festival', den: '/le-hoi', anh: 'vanhoa_xahoi_3.jpg' },
  { khoa: 'craft', den: '/lang-nghe', anh: 'vanhoa_xahoi_4.jpg' },
];

// Tiêu đề trong bản dịch có <br />, ở đây viết trên một dòng
const boXuongDong = (chuoi) => chuoi.replace(/<br\s*\/?>\s*(.)/g, (_, chu) => ` ${chu.toLowerCase()}`);

export default function Home() {
  const { t, i18n } = useTranslation();
  const sliderTrackRef = useRef(null);
  const counterRef = useRef(null);
  const videoWrapperRef = useRef(null); // Ref for the video section
  const diaLiRef = useRef(null);

  const xemTiep = () => diaLiRef.current?.scrollIntoView({ behavior: 'smooth' });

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

      if (sectionWrappers.length === 0) return;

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

      <main className="tch-page">
        {/* ── XIN CHÀO ── */}
        <section className="tch-about">
          <div className="section-wrapper">
            <div className="container tch-about-grid">
              <div className="tch-slider fade-up">
                <div className="tch-slider-window">
                  <div className="tch-slider-track" ref={sliderTrackRef}>
                    {ANH_TRUOT.map(({ khoa, anh }) => (
                      <figure className="slide-item" key={khoa}>
                        <img src={`/images/${anh}`} alt="" />
                        <figcaption>
                          <strong>{t(`home.slider.${khoa}_title`)}</strong>
                          <span>{t(`home.slider.${khoa}_desc`)}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </div>

                <div className="tch-slider-nav">
                  <button type="button" id="prevBtn" aria-label={t("home.slider.prev")}><i className="fas fa-arrow-left" aria-hidden="true"></i></button>
                  <button type="button" id="nextBtn" aria-label={t("home.slider.next")}><i className="fas fa-arrow-right" aria-hidden="true"></i></button>
                </div>

                <p className="tch-years">
                  <strong><span data-start="0" data-target="300" ref={counterRef}>0</span>+</strong>
                  <span dangerouslySetInnerHTML={{ __html: t("home.about.exp_badge") }}></span>
                </p>
              </div>

              <div className="fade-up delay-100">
                <p className="sub-title">{t("home.about.greeting")}</p>
                <h2 className="main-title">{t("home.about.title_1")} <span className="tch-lien">{t("home.about.title_2")}</span></h2>
                <p className="desc-text" dangerouslySetInnerHTML={{ __html: t("home.about.desc_1") }}></p>
                <p className="desc-text">{t("home.about.desc_2")}</p>
                <button type="button" className="btn-primary" onClick={xemTiep}>
                  {t("home.about.btn_more")} <i className="fas fa-arrow-down" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ── ĐỊA LÍ ── */}
        <section className="tch-geo" ref={diaLiRef}>
          <div className="section-wrapper">
            <div className="container tch-geo-grid">
              <div className="fade-up">
                <p className="sub-title">{t("home.geo.subtitle")}</p>
                <h2 className="main-title">{t("home.geo.title_1")} <span className="tch-lien">{t("home.geo.title_2")}</span></h2>
                <p className="desc-text">{t("home.geo.desc_1")}</p>
                <p className="desc-text">{t("home.geo.desc_2")}</p>
                <Link to="/dia-ly" className="btn-primary">
                  {t("home.geo.btn_explore")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>

              <div className="tch-geo-photos fade-up delay-100">
                {ANH_DIA_LI.map(({ khoa, den, anh }) => (
                  <Link key={khoa} to={den} className="tch-photo">
                    <img src={`/images/${anh}`} alt="" loading="lazy" />
                    <span className="tch-bien">{t(`home.geo.tag_${khoa}`)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── LỊCH SỬ: dòng thời gian như trang Di tích ── */}
        <section className="tch-history">
          <div className="section-wrapper">
            <div className="container tch-history-grid">
              <div className="tch-history-line" aria-hidden="true"></div>

              <div className="tch-history-head fade-up">
                <p className="sub-title">{t("home.history.subtitle")}</p>
                <h2 className="main-title">{t("home.history.title")}</h2>
                <p className="desc-text">{t("home.history.desc")}</p>
              </div>

              <div className="tch-moc tch-moc-phai fade-up delay-100">
                <span className="tch-moc-cham" aria-hidden="true"><i className="fas fa-landmark"></i></span>
                <Link to="/di-tich" className="tch-moc-the">
                  <img src="/images/lich_su_2.jpg" alt="" loading="lazy" />
                  <div>
                    <h3>{boXuongDong(t("home.history.relic_title"))}</h3>
                    <p>{t("home.history.relic_desc")}</p>
                    <span className="tch-moc-xem">{t("home.history.btn_detail")} <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                  </div>
                </Link>
              </div>

              <div className="tch-moc tch-moc-trai fade-up delay-100">
                <span className="tch-moc-cham" aria-hidden="true"><i className="fas fa-user"></i></span>
                <Link to="/nhan-vat" className="tch-moc-the">
                  <img src="/images/lich_su_3.jpg" alt="" loading="lazy" />
                  <div>
                    <h3>{boXuongDong(t("home.history.figure_title"))}</h3>
                    <p>{t("home.history.figure_desc")}</p>
                    <span className="tch-moc-xem">{t("home.history.btn_detail")} <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                  </div>
                </Link>
              </div>

              <div className="tch-history-more">
                <Link to="/lich-su" className="btn-primary">
                  {t("home.history.btn_more")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── VĂN HÓA ── */}
        <section className="tch-culture">
          <div className="section-wrapper">
            <div className="container tch-culture-grid">
              <div className="tch-culture-photos fade-up delay-100">
                {ANH_VAN_HOA.map(({ khoa, den, anh }) => (
                  <Link key={khoa} to={den} className="tch-photo">
                    <img src={`/images/${anh}`} alt="" loading="lazy" />
                    <span className="tch-bien">{t(`home.culture.tag_${khoa}`)}</span>
                  </Link>
                ))}
              </div>

              <div className="tch-culture-text fade-up">
                <p className="sub-title">{t("home.culture.subtitle")}</p>
                <h2 className="main-title">{t("home.culture.title")}</h2>
                <p className="desc-text">{t("home.culture.desc_1")}</p>
                <p className="desc-text">{t("home.culture.desc_2")}</p>
                <Link to="/van-hoa" className="btn-primary">
                  {t("home.culture.btn_explore")} <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── TÀI LIỆU & ÔN TẬP: hai cuốn vở, nhãn vở như trang đăng nhập ── */}
        <section className="tch-learning">
          <div className="section-wrapper">
            <div className="container">
              <div className="tch-learning-head fade-up">
                <p className="sub-title">{t("home.learning.subtitle")}</p>
                <h2 className="main-title">{t("home.learning.title")}</h2>
                <p className="desc-text">{t("home.learning.desc")}</p>
              </div>

              <div className="tch-vo-grid fade-up delay-100">
                <Link to="/tai-lieu" className="tch-vo">
                  <img src="/images/tailieu_hoctap_1.jpg" alt="" loading="lazy" />
                  <div className="tch-vo-nhan">
                    <h3>{t("home.learning.doc_title")}</h3>
                    <p>{t("home.learning.doc_desc")}</p>
                    <span>{t("home.learning.btn_view")} <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                  </div>
                </Link>

                <Link to="/bai-tap" className="tch-vo">
                  <img src="/images/tailieu_hoctap_2.jpg" alt="" loading="lazy" />
                  <div className="tch-vo-nhan">
                    <h3>{t("home.learning.game_title")}</h3>
                    <p>{t("home.learning.game_desc")}</p>
                    <span>{t("home.learning.btn_play")} <i className="fas fa-arrow-right" aria-hidden="true"></i></span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
