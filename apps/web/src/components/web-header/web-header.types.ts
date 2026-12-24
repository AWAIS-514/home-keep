import type { WebSection } from '../../routes.config';

export interface WebHeaderProps {
  activeSection: WebSection;
  isDarkTheme: boolean;
  onToggleTheme: () => void;
  isMenuOpen: boolean;
  onOpenMenu: () => void;
}
