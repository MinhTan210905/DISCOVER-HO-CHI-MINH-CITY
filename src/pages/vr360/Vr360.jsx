import { useEffect, useRef, useState } from "react";
import './Vr360.css';

const CDN = "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum";

let dangTai;

/** Thư viện xem ảnh 360 độ chỉ trang này dùng, nên vào trang mới tải. `integrity` chặn file bị sửa trên CDN. */
function taiPannellum() {
  dangTai ??= new Promise((xong, loi) => {
    const css = Object.assign(document.createElement("link"), {
      rel: "stylesheet",
      href: `${CDN}.css`,
      integrity: "sha384-02yn80EH0cF+s23taAmuhEZ04p3CTbQvV0QZMr2reUxajpfvcLNKlzsPkZwx14mf",
      crossOrigin: "anonymous",
    });
    const js = Object.assign(document.createElement("script"), {
      src: `${CDN}.js`,
      integrity: "sha384-S5+w/JlcNAOymqXGNrvzn2F++XsaHTJdex6KE5VbKryfFgqJiRUJOgOkUqaiOZTf",
      crossOrigin: "anonymous",
      onload: () => xong(window.pannellum),
      onerror: () => {
        dangTai = undefined;
        loi(new Error("pannellum"));
      },
    });
    document.head.append(css, js);
  });
  return dangTai;
}

const scenes = {
  myScene: {
    type: "equirectangular",
    panorama: "/images/360_1.jpg",
    title: "Bưu Điện Trung Tâm Sài Gòn",
    hfov: 110,
    pitch: 0,
    yaw: 0,
  },
};

export default function Vr360() {
  const panoramaRef = useRef(null);
  const viewerRef = useRef(null);
  const [activeScene, setActiveScene] = useState("myScene");

  useEffect(() => {
    document.body.classList.add("vr360-body");
    return () => document.body.classList.remove("vr360-body");
  }, []);

  useEffect(() => {
    let daRoi = false;

    taiPannellum()
      .then((pannellum) => {
        if (daRoi || !panoramaRef.current) return;
        viewerRef.current = pannellum.viewer(panoramaRef.current, {
          default: {
            firstScene: "myScene",
            autoLoad: true,
            autoRotate: -1.5,
            compass: false,
            showControls: false,
          },
          scenes,
        });
      })
      .catch(() => {
        // Mất mạng thì trang vẫn hiện, chỉ thiếu ảnh xoay
      });

    return () => {
      daRoi = true;
      try {
        viewerRef.current?.destroy?.();
      } catch {
        // no-op
      }
    };
  }, []);

  const changeScene = (sceneId) => {
    setActiveScene(sceneId);
    if (viewerRef.current?.loadScene) {
      viewerRef.current.loadScene(sceneId);
    }
  };

  return (
    <>
      <div id="panorama" ref={panoramaRef}></div>

      <div className="ui-container">
        <div className="top-bar ui-element">
          <h1 className="page-title">
            <i className="fas fa-globe-asia" style={{ color: "#00c6ff" }}></i>
            Sài Gòn Toàn Cảnh
          </h1>
          <button className="menu-toggle-btn" type="button">
            <i className="fas fa-bars"></i>
          </button>
        </div>

        <div className="sidebar ui-element">
          <button className="sidebar-btn active" title="Trang chủ" type="button">
            <i className="fas fa-home"></i>
          </button>
          <button className="sidebar-btn" title="Danh sách địa điểm" type="button">
            <i className="fas fa-list-ul"></i>
          </button>
          <button className="sidebar-btn" title="Bản đồ" type="button">
            <i className="far fa-map"></i>
          </button>
          <button className="sidebar-btn" title="Thông tin" type="button">
            <i className="fas fa-info"></i>
          </button>
        </div>
      </div>

      <div className="bottom-bar-container ui-element">
        <div className="bottom-bar">
          <div
            className={`thumb-card ${activeScene === "myScene" ? "active" : ""}`}
            onClick={() => changeScene("myScene")}
          >
            <img src="/images/360_1.jpg" alt="Ảnh của bạn" />
            <span className="thumb-title">Bưu Điện Trung Tâm</span>
          </div>
        </div>
      </div>
    </>
  );
}
