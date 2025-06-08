
import React from 'react';
import { useTheme } from 'next-themes';
import { Switch } from '@/components/ui/switch';
import { Sun, Moon } from 'lucide-react';
import { useEffect, useState } from 'react';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-3 px-4 py-2 backdrop-blur-xl bg-white/60 rounded-full border border-white/30">
        <Sun className="h-4 w-4 text-gray-400" />
        <div className="w-11 h-6 bg-gray-200 rounded-full animate-pulse" />
        <Moon className="h-4 w-4 text-gray-400" />
      </div>
    );
  }

  const isDark = theme === 'dark';

  const handleToggle = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <div className="flex items-center gap-3 px-4 py-2 backdrop-blur-xl bg-white/60 dark:bg-gray-800/60 rounded-full border border-white/30 dark:border-gray-700/30 shadow-lg transition-all duration-400 ease-in-out hover:shadow-xl hover:bg-white/70 dark:hover:bg-gray-800/70">
      <Sun className={`h-4 w-4 transition-all duration-400 ease-in-out ${
        !isDark ? 'text-amber-500 scale-110' : 'text-gray-400 scale-90'
      }`} />
      <Switch 
        checked={isDark}
        onCheckedChange={handleToggle}
        className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-indigo-500 data-[state=checked]:to-purple-600 data-[state=unchecked]:bg-gradient-to-r data-[state=unchecked]:from-amber-400 data-[state=unchecked]:to-orange-500 transition-all duration-400 ease-in-out"
      />
      <Moon className={`h-4 w-4 transition-all duration-400 ease-in-out ${
        isDark ? 'text-indigo-400 scale-110' : 'text-gray-400 scale-90'
      }`} />
    </div>
  );
};
