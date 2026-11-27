import {
  BookOpen,
  Briefcase,
  Code2,
  Hammer,
  Heart,
  Home,
  Laptop,
  Scissors,
  Sparkles,
  Sprout,
  Store,
  Utensils,
  Wrench,
} from 'lucide-react';
import React from 'react';

export const CATEGORY_ACCENTS: Record<string, string> = {
  handicrafts: '#FF705E',
  'tailoring-embroidery': '#FFCA70',
  agriculture: '#A9DCC9',
  'home-services': '#DCD2F3',
  'beauty-personal-care': '#FF705E',
  education: '#DCD2F3',
  technology: '#A9DCC9',
  'digital-freelancing': '#FFCA70',
  'repair-maintenance': '#FF705E',
  'food-catering': '#FFCA70',
  'construction-trades': '#A9DCC9',
  'small-businesses': '#DCD2F3',
};

export function getCategoryAccent(slug: string): string {
  return CATEGORY_ACCENTS[slug] || '#FF705E';
}

export const CategoryIcon: React.FC<{ iconName?: string; className?: string }> = ({
  iconName,
  className = 'w-5 h-5',
}) => {
  switch (iconName) {
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'Sprout':
      return <Sprout className={className} aria-hidden="true" />;
    case 'Home':
      return <Home className={className} aria-hidden="true" />;
    case 'Heart':
      return <Heart className={className} aria-hidden="true" />;
    case 'BookOpen':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'Code2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'Laptop':
      return <Laptop className={className} aria-hidden="true" />;
    case 'Wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'Utensils':
      return <Utensils className={className} aria-hidden="true" />;
    case 'Hammer':
      return <Hammer className={className} aria-hidden="true" />;
    case 'Store':
      return <Store className={className} aria-hidden="true" />;
    default:
      return <Briefcase className={className} aria-hidden="true" />;
  }
};
