import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { SUPPORTED_LOCALES, type SupportedLocale } from '@loja-fivem/shared';

export function useLocale() {
  const { locale } = useParams<{ locale: string }>();
  const { i18n } = useTranslation();
  const navigate = useNavigate();

  const isValidLocale = locale && (SUPPORTED_LOCALES as readonly string[]).includes(locale);
  const currentLocale = isValidLocale ? (locale as SupportedLocale) : 'pt-BR';

  useEffect(() => {
    if (!isValidLocale && locale) {
      navigate(`/pt-BR/store`, { replace: true });
      return;
    }
    if (i18n.language !== currentLocale) {
      i18n.changeLanguage(currentLocale);
    }
  }, [currentLocale, isValidLocale, locale, i18n, navigate]);

  const switchLocale = (newLocale: SupportedLocale) => {
    const currentPath = window.location.pathname;
    const newPath = currentPath.replace(`/${currentLocale}/`, `/${newLocale}/`);
    navigate(newPath, { replace: true });
  };

  return { locale: currentLocale, switchLocale };
}
