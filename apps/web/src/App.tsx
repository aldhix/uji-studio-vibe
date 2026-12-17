import { Header } from './components/Header';
import Produk from './pages/Produk';

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <Produk />
    </div>
  );
}
