import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';

export default function MainLayout() {
  return (
    <>
      <Header />
      <main className="container"><Outlet /></main>
    </>
  );
}
