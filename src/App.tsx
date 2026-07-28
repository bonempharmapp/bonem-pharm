import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Sparkles, FileText, Bot, ShieldCheck, Zap, ArrowRight, Heart } from 'lucide-react';
import { useStore } from './store/useStore';
import { initTelegramWebApp, getTelegramUser, isTelegramWebApp, triggerHaptic } from './lib/telegram';
import { upsertUserProfileInDB, fetchUserOrdersFromDB } from './lib/supabase';
import { PROMO_BANNERS } from './data/mockData';

// Components
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { CategoryList } from './components/CategoryList';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { AIConsultantModal } from './components/AIConsultantModal';
import { PrescriptionScanner } from './components/PrescriptionScanner';
import { CartPage } from './components/CartPage';
import { UserProfileView } from './components/UserProfileView';
import { TelegramNotice } from './components/TelegramNotice';
import { OrderSuccessModal } from './components/OrderSuccessModal';

export default function App() {
  const {
    activeTab,
    setActiveTab,
    setUserProfile,
    userProfile,
    products,
    selectedCategory,
    searchQuery,
    setSearchQuery,
    prescriptionOnlyFilter,
    setPrescriptionOnlyFilter,
    setOrders,
    setAIConsultOpen,
    setRxScannerOpen,
  } = useStore();

  const [devBypassNotice, setDevBypassNotice] = useState(false);
  const isInsideTelegram = isTelegramWebApp();

  useEffect(() => {
    // 1. Initialize Telegram Mini App
    initTelegramWebApp();

    // 2. Extract Real Telegram User
    const telegramUser = getTelegramUser();

    if (telegramUser) {
      const profileData = {
        telegram_id: telegramUser.id,
        first_name: telegramUser.first_name,
        last_name: telegramUser.last_name,
        username: telegramUser.username,
        photo_url: telegramUser.photo_url,
        language_code: telegramUser.language_code,
        is_premium: telegramUser.is_premium,
      };

      setUserProfile(profileData);

      // Sync user profile & fetch orders from Supabase DB
      upsertUserProfileInDB(profileData);
      fetchUserOrdersFromDB(telegramUser.id).then((orders) => {
        if (orders) setOrders(orders);
      });
    }
  }, [setUserProfile, setOrders]);

  // Step 4 Requirement: Display "This application must be opened inside Telegram." if Telegram data is unavailable
  if (!isInsideTelegram && !userProfile && !devBypassNotice) {
    return <TelegramNotice onDismissPreview={() => setDevBypassNotice(true)} />;
  }

  // Filter Products
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
    const matchesSearch = searchQuery
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.active_ingredients.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesRx = prescriptionOnlyFilter ? p.requires_prescription : true;

    return matchesCategory && matchesSearch && matchesRx;
  });

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-900 flex flex-col font-sans selection:bg-[#00A651] selection:text-white">
      {/* Top Header */}
      <Header />

      {/* Main View Container */}
      <main className="flex-1 max-w-md w-full mx-auto pb-24">
        {activeTab === 'cart' && <CartPage />}

        {activeTab === 'profile' && <UserProfileView />}

        {activeTab === 'prescriptions' && (
          <div className="p-4 space-y-6">
            <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
              <FileText className="w-6 h-6 text-[#00A651]" />
              <span>Doctor Prescriptions</span>
            </h2>
            <PrescriptionScanner />
          </div>
        )}

        {(activeTab === 'home' || activeTab === 'catalog') && (
          <div className="space-y-5 p-4">
            {/* Search Input Bar */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search medicines, active ingredients, brands..."
                className="w-full bg-white text-slate-900 text-xs sm:text-sm pl-11 pr-10 py-3.5 rounded-2xl border border-slate-200/90 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#00A651] transition-all"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-700 font-bold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Promo Banner Slider (Home Only) */}
            {activeTab === 'home' && !searchQuery && (
              <div className="space-y-3">
                <div className="relative w-full overflow-hidden rounded-3xl bg-linear-to-r from-[#00A651] to-[#004723] text-white p-6 shadow-lg shadow-[#00A651]/20">
                  <div className="relative z-10 max-w-[75%] space-y-2">
                    <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white font-bold text-[10px] tracking-wider uppercase inline-block">
                      24/7 Licensed Pharmacy
                    </span>
                    <h2 className="text-xl font-black leading-tight text-white">
                      Bonem AI Pharmacist Online
                    </h2>
                    <p className="text-xs text-emerald-100 leading-relaxed font-medium">
                      Ask medical questions, check contraindications, and scan prescriptions instantly.
                    </p>
                    <button
                      onClick={() => {
                        triggerHaptic('medium');
                        setAIConsultOpen(true);
                      }}
                      className="mt-3 px-4 py-2.5 rounded-xl bg-white text-[#00A651] font-bold text-xs flex items-center gap-2 shadow-md hover:bg-emerald-50 active:scale-95 transition-all"
                    >
                      <Bot className="w-4 h-4" />
                      <span>Consult AI Pharmacist</span>
                    </button>
                  </div>
                  {/* Decorative Icon */}
                  <div className="absolute right-2 bottom-2 opacity-25 pointer-events-none">
                    <Sparkles className="w-32 h-32 text-white" />
                  </div>
                </div>
              </div>
            )}

            {/* Category Filter Pills */}
            <div>
              <div className="flex items-center justify-between px-1 mb-2">
                <h3 className="font-bold text-slate-900 text-sm">Categories</h3>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    setPrescriptionOnlyFilter(!prescriptionOnlyFilter);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all font-semibold ${
                    prescriptionOnlyFilter
                      ? 'bg-amber-500 text-white border-amber-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {prescriptionOnlyFilter ? 'Rx Required Only' : 'All Types'}
                </button>
              </div>
              <CategoryList />
            </div>

            {/* Products Grid */}
            <div>
              <div className="flex items-center justify-between px-1 mb-3">
                <h3 className="font-bold text-slate-900 text-sm">
                  {selectedCategory ? 'Category Medicines' : 'Popular Medications'} ({filteredProducts.length})
                </h3>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center text-slate-500 border border-slate-200/80 my-4 shadow-2xs">
                  <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="font-bold text-slate-700 text-sm mb-1">No medicines found</p>
                  <p className="text-xs text-slate-400">
                    Try adjusting your search keywords or category filters.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* App Modals */}
      <ProductModal />
      <AIConsultantModal />
      <OrderSuccessModal />

      {/* Bottom Sticky Navigation */}
      <Navigation />
    </div>
  );
}
