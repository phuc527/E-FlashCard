import { useEffect } from 'react';
import { NavLink, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import Home from './pages/Home.jsx';
import DeckPage from './pages/DeckPage.jsx';
import Dictionary from './pages/Dictionary.jsx';
import Review from './pages/Review.jsx';
import TestPage from './pages/TestPage.jsx';
import Teacher from './pages/Teacher.jsx';
import { ChibiImage } from './components/Art.jsx';

const NAV = [
  ['/', 'Trang chủ'],
  ['/bo-the/tu-va-hinh', 'Từ và hình'],
  ['/bo-the/chon-tu-dat-nhat', 'Chọn từ đắt nhất'],
  ['/bo-the/mot-tu-nhieu-nghia', 'Một từ, nhiều nghĩa'],
  ['/tu-dien-cua-em', 'Từ điển của em'],
  ['/on-tap', 'Ôn tập'],
  ['/kiem-tra', 'Kiểm tra'],
  ['/giao-vien', 'Giáo viên'],
];

export default function App() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const presenting = params.has('trinh-chieu');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={presenting ? 'app presenting' : 'app'}>
      {!presenting && (
        <header className="topbar">
          <NavLink to="/" className="brand" aria-label="E-FlashCard – trang chủ">
            <ChibiImage name="khuon-mat" className="brand-img" />
            <span>
              E-FlashCard <small>Mở rộng vốn từ lớp 5</small>
            </span>
          </NavLink>
          <nav aria-label="Điều hướng chính">
            {NAV.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'}>
                {label}
              </NavLink>
            ))}
          </nav>
        </header>
      )}
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bo-the/:slug" element={<DeckPage />} />
          <Route path="/tu-dien-cua-em" element={<Dictionary />} />
          <Route path="/on-tap" element={<Review />} />
          <Route path="/kiem-tra" element={<TestPage />} />
          <Route path="/giao-vien" element={<Teacher />} />
          <Route
            path="*"
            element={
              <div className="empty">
                <ChibiImage name="mat-kinh" />
                <p>Không tìm thấy trang này.</p>
                <NavLink to="/" className="btn primary">
                  Về trang chủ
                </NavLink>
              </div>
            }
          />
        </Routes>
      </main>
      {!presenting && (
        <footer className="footer">
          E-flashcard hỗ trợ dạy học mở rộng vốn từ lớp 5 · Tiếng Việt 5 (Kết nối tri thức với cuộc sống) · Học liệu
          minh hoạ cho Chương 3 luận văn.
        </footer>
      )}
    </div>
  );
}
