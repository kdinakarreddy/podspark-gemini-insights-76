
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
      <div className="flex items-center gap-3 px-4 py-2 bg-white/60 backdrop-blur-sm rounded-full border border-gray-200/50">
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
    <div className="flex items-center gap-3 px-4 py-2 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm rounded-full border border-gray-200/50 dark:border-gray-700/50 shadow-lg transition-all duration-300 hover:shadow-xl">
      <Sun className={`h-4 w-4 transition-colors duration-300 ${
        !isDark ? 'text-amber-500' : 'text-gray-400'
      }`} />
      <Switch 
        checked={isDark}
        onCheckedChange={handleToggle}
        className="data-[state=checked]:bg-indigo-600 data-[state=unchecked]:bg-amber-400"
      />
      <Moon className={`h-4 w-4 transition-colors duration-300 ${
        isDark ? 'text-indigo-400' : 'text-gray-400'
      }`} />
    </div>
  );
};
