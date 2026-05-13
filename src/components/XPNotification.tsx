import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface XPNotificationProps {
  amount: number;
  show: boolean;
  onClose: () => void;
}

export function XPNotification({ amount, show, onClose }: XPNotificationProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  if (!show && !visible) return null;

  return (
    <div
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
      }`}
    >
      <div className="flex items-center gap-2 px-5 py-3 rounded-full gradient-primary shadow-2xl glow-primary text-white font-bold text-sm">
        <Sparkles className="w-4 h-4 animate-float" />
        <span>+{amount} XP</span>
      </div>
    </div>
  );
}
