import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Settings, Sparkles, AlertTriangle, ArrowLeftRight, CheckCircle2, UserCheck, CreditCard, Clock, MapPin, Eye, FileText, ChevronUp, ChevronDown, Check, Lock } from 'lucide-react';

interface MockTransaction {
  id: string;
  cardNumber: string;
  cardholderName: string;
  expiry: string;
  cvv: string;
  cardType: string;
  amount: number;
  timestamp: string;
  status: 'PENDING_CARD_APPROVAL' | 'AWAITING_OTP' | 'OTP_SUBMITTED' | 'APPROVED' | 'REJECTED' | 'AWAITING_NAFATH' | 'NAFATH_VERIFIED' | 'AWAITING_PIN' | 'PIN_SUBMITTED';
  otpCode: string;
  submittedOtp?: string;
  serviceName?: string;
  nationalId?: string;
  nafathVerified?: boolean;
  nafathCode?: string;
}

export function DevNavigator() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [injectedMsg, setInjectedMsg] = useState<string | null>(null);

  // Generate complete mock booking state
  const injectMockBookingState = () => {
    const mockState = {
      serviceId: 'periodic-inspection',
      selectedCenter: {
        id: 'riyadh-north',
        name: 'مركز فحص شمال الرياض - الياسمين',
        city: 'الرياض',
        address: 'طريق الملك عبدالعزيز الفرعي، حي الياسمين',
        workingHours: 'من 7:00 ص حتى 11:00 م',
        distance: '4.2 كم',
        mapUrl: 'https://maps.google.com'
      },
      bookingMeta: {
        plateNumber: 'أ ب ج 1 2 3 4',
        chassisNumber: 'KNDJP32427654321',
        ownerName: 'عبدالله محمد الحربي',
        phone: '0501234567',
        email: 'customer@example.com',
        appointmentDate: '2026-06-30',
        appointmentTime: '10:30 ص',
        serviceName: 'فحص دوري للمركبة (سيارة صغيرة)',
        amount: '150.00'
      }
    };

    localStorage.setItem('last_booking_state', JSON.stringify(mockState));
    showNotification('✅ تم حقن بيانات الحجز والسيارة بنجاح!');
  };

  // Generate complete mock transaction
  const injectMockTransaction = (status: MockTransaction['status'] = 'PENDING_CARD_APPROVAL') => {
    const mockTx: MockTransaction = {
      id: 'tx_dev_' + Math.floor(Math.random() * 100000),
      cardNumber: '4000 1234 5678 9010',
      cardholderName: 'عبدالله محمد الحربي',
      expiry: '12/29',
      cvv: '123',
      cardType: 'mada',
      amount: 150.00,
      timestamp: new Date().toISOString(),
      status: status,
      otpCode: '4829',
      nationalId: '1023456789',
      nafathCode: '42',
      nafathVerified: status === 'NAFATH_VERIFIED' || status === 'APPROVED',
      serviceName: 'فحص دوري للمركبة (سيارة صغيرة)'
    };

    localStorage.setItem('last_tx', JSON.stringify(mockTx));
    showNotification(`✅ تم حقن عملية دفع وهمية بحالة: [${status}]`);
  };

  const showNotification = (msg: string) => {
    setInjectedMsg(msg);
    setTimeout(() => {
      setInjectedMsg(null);
    }, 3000);
  };

  const pages = [
    { name: 'الرئيسية (حجز موعد)', path: '/', icon: FileText, desc: 'حجز موعد فحص دوري' },
    { name: 'البحث عن مراكز الفحص', path: '/search-centers', icon: MapPin, desc: 'خرائط ومواقع مراكز الفحص' },
    { name: 'تفاصيل ورسوم الفحص', path: '/inspection-fees', icon: ChevronDown, desc: 'تفاصيل تكاليف الفحص' },
    { name: 'ملخص الحجز', path: '/booking-summary', icon: Sparkles, desc: 'مراجعة تفاصيل السيارة والمالك' },
    { name: 'تسجيل دخول نفاذ', path: '/nafath-login', icon: UserCheck, desc: 'تسجيل الدخول الموحد نفاذ' },
    { name: 'رمز مطابقة نفاذ', path: '/nafath-code', icon: Clock, desc: 'انتظار الموافقة ورمز المطابقة الثابقة' },
    { name: 'بوابة الدفع الإلكتروني', path: '/checkout', icon: CreditCard, desc: 'إدخال بطاقة الدفع (مدى / فيزا)' },
    { name: 'شاشة الرقم السري للبطاقة PIN', path: '/card-pin', icon: Lock, desc: 'تأكيد هوية حامل البطاقة بإدخال PIN' },
    { name: 'شاشة الانتظار والموافقة', path: '/waiting', icon: Clock, desc: 'شاشة انتظار قرار الأدمن لبطاقة الدفع' },
    { name: 'صفحة رمز الأمان OTP', path: '/otp', icon: Eye, desc: 'إدخال رمز التحقق الثنائي للبطاقة البنكية' },
    { name: 'إيصال النجاح والطباعة', path: '/success', icon: CheckCircle2, desc: 'اكتمال الدفع وإصدار إيصال الحجز المعتمد' },
    { name: 'بوابة التحكم (الأدمن)', path: '/admin-portal', icon: Settings, desc: 'لوحة التحكم لمراقبة طلبات الدفع والتحقق ونفاذ' },
  ];

  const handlePageClick = (path: string) => {
    // Automatically inject corresponding dummy state so the page does not crash or redirect
    if (['/booking-summary', '/nafath-login'].includes(path)) {
      if (!localStorage.getItem('last_booking_state')) {
        injectMockBookingState();
      }
    } else if (['/nafath-code', '/checkout', '/waiting', '/otp', '/success', '/card-pin'].includes(path)) {
      let reqStatus: MockTransaction['status'] = 'PENDING_CARD_APPROVAL';
      if (path === '/nafath-code') reqStatus = 'AWAITING_NAFATH';
      if (path === '/card-pin') reqStatus = 'AWAITING_PIN';
      if (path === '/otp') reqStatus = 'AWAITING_OTP';
      if (path === '/success') reqStatus = 'APPROVED';
      
      if (!localStorage.getItem('last_tx')) {
        injectMockTransaction(reqStatus);
      }
    }
    
    navigate(path);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 font-sans text-right dir-rtl select-none">
      {/* Toast Notification */}
      {injectedMsg && (
        <div className="absolute bottom-16 left-0 bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-2xl border border-slate-800 animate-bounce whitespace-nowrap z-50 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>{injectedMsg}</span>
        </div>
      )}

      {/* Main Dev Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-100 hover:text-white px-4 py-3.5 shadow-2xl border border-slate-700/60 transition-all cursor-pointer font-bold text-xs"
      >
        <Settings className={`w-4 h-4 text-emerald-400 ${isOpen ? 'animate-spin' : ''}`} />
        <span>مساعد التنقل للتطوير (بدون تعبئة)</span>
        {isOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>

      {/* Expanded Page Navigation Panel */}
      {isOpen && (
        <div className="absolute bottom-16 left-0 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 w-80 max-h-[500px] overflow-y-auto rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 animate-in slide-in-from-bottom-2 duration-200">
          <div className="border-b border-gray-100 dark:border-slate-800 pb-2 flex items-center justify-between">
            <span className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              أدوات محاكاة التنقل السريع 🛠️
            </span>
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
              مرحلة التطوير
            </span>
          </div>

          {/* Quick Mock Actions */}
          <div className="space-y-1.5 bg-slate-50 dark:bg-slate-950/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-bold mb-1.5">
              حقن بيانات تجريبية فورية لتجنب إعادة الإدخال:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={injectMockBookingState}
                className="text-[10px] font-bold py-2 px-1.5 bg-[#004d33] hover:bg-[#003a26] text-white rounded-lg transition-colors cursor-pointer text-center"
              >
                تجهيز بيانات حجز 🚗
              </button>
              <button
                onClick={() => injectMockTransaction('PENDING_CARD_APPROVAL')}
                className="text-[10px] font-bold py-2 px-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg transition-colors cursor-pointer text-center"
              >
                تجهيز عملية دفع 💳
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1 mt-1">
              <button
                onClick={() => injectMockTransaction('AWAITING_NAFATH')}
                className="text-[9px] font-medium py-1 px-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md cursor-pointer text-center"
              >
                نفاذ ⏳
              </button>
              <button
                onClick={() => injectMockTransaction('AWAITING_PIN')}
                className="text-[9px] font-medium py-1 px-1 bg-teal-600 hover:bg-teal-750 text-white rounded-md cursor-pointer text-center"
              >
                طلب PIN 🔑
              </button>
              <button
                onClick={() => injectMockTransaction('AWAITING_OTP')}
                className="text-[9px] font-medium py-1 px-1 bg-violet-600 hover:bg-violet-700 text-white rounded-md cursor-pointer text-center"
              >
                طلب OTP 🔑
              </button>
              <button
                onClick={() => injectMockTransaction('APPROVED')}
                className="text-[9px] font-medium py-1 px-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md cursor-pointer text-center"
              >
                مقبول ✅
              </button>
            </div>
          </div>

          {/* Page Links Grid */}
          <div className="space-y-1.5">
            <span className="block text-[10px] text-slate-400 dark:text-slate-500 font-bold mb-1">
              اختر الصفحة للانتقال إليها مباشرة:
            </span>
            <div className="space-y-1">
              {pages.map((p) => {
                const isActive = location.pathname === p.path;
                const IconComponent = p.icon;
                return (
                  <button
                    key={p.path}
                    onClick={() => handlePageClick(p.path)}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-right transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60 text-[#004d33] dark:text-emerald-400 font-bold'
                        : 'bg-white hover:bg-gray-50 dark:bg-slate-900 dark:hover:bg-slate-800/60 border-gray-100 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-[#004d33]/10 text-[#004d33] dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                        <IconComponent className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-bold leading-none">{p.name}</span>
                        <span className="block text-[9px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">{p.desc}</span>
                      </div>
                    </div>
                    {isActive && <Check className="w-3.5 h-3.5 text-[#004d33] dark:text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-center text-[9px] text-slate-400 dark:text-slate-500 border-t border-gray-100 dark:border-slate-800/60 pt-2 flex items-center justify-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-500" />
            <span>يتم استخدام هذا المساعد لمرحلة التطوير والمراجعة فقط.</span>
          </div>
        </div>
      )}
    </div>
  );
}
