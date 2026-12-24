import React from "react";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "Unknown runtime error",
    };
  }

  componentDidCatch(error, info) {
    // Keep detailed trace in console for debugging.
    console.error("App runtime crash:", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Trang đang lỗi nên không dùng file CSS hay bản dịch nào, chữ và kiểu nằm hết ở đây
      return (
        <div style={{ minHeight: "100vh", padding: "clamp(40px, 9vw, 130px) clamp(20px, 7vw, 110px)", background: "#ffd04d", color: "#04122a", fontFamily: "Montserrat, sans-serif", lineHeight: 1.6 }}>
          <h1 style={{ margin: 0, fontSize: "clamp(2.6rem, 8vw, 6.4rem)", fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.05em" }}>Trang bị trục trặc</h1>
          <p style={{ maxWidth: "34em", margin: "22px 0 28px", fontSize: "1.2rem" }}>
            Bạn tải lại trang giúp mình nhé. Nếu vẫn bị, gửi dòng chữ bên dưới cho thầy cô hoặc người quản lí web.
            <br />
            Something went wrong. Please reload the page.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            style={{ padding: "18px 28px", border: 0, background: "#04122a", color: "#fff", font: "inherit", fontSize: "1.1rem", fontWeight: 700, cursor: "pointer" }}
          >
            Tải lại trang
          </button>
          <p style={{ marginTop: "36px", fontSize: "0.95rem", overflowWrap: "anywhere" }}>{this.state.errorMessage}</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
